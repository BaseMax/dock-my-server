import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getProjectStatus } from "@/lib/docker";
import { cloneRepo } from "@/lib/git";
import { getProjectDir, detectProjectType, validateDockerCompose, validateDockerfile } from "@/lib/server-utils";
import { encrypt } from "@/lib/crypto";
import AdmZip from "adm-zip";
import { z } from "zod";
import fs from "fs";

export async function listProjects(): Promise<NextResponse> {
  const projects = await prisma.project.findMany({ orderBy: { createdAt: "desc" } });

  const settled = await Promise.allSettled(
    projects.map(async (p) => ({
      ...p,
      status: await getProjectStatus(p).catch(() => "unknown" as const),
    }))
  );

  const result = settled.map((r, i) =>
    r.status === "fulfilled" ? r.value : { ...projects[i], status: "unknown" as const }
  );

  return NextResponse.json(result);
}

function renderTemplate(content: string, vars: Record<string, string>): string {
  return content.replace(/\{\{([A-Z0-9_]+)\}\}/g, (match, key: string) => vars[key] ?? match);
}

export async function createProject(request: NextRequest): Promise<NextResponse> {
  const contentType = request.headers.get("content-type") || "";

  let name: string, description: string | undefined;
  let sourceType: string, gitUrl: string | undefined, localPath: string | undefined;
  let projectType: string, composeFile: string, dockerfilePath: string;
  let uploadedFileBuffer: Buffer | undefined;
  let uploadedFileName: string | undefined;
  let templateId: string | undefined;
  let variableValues: Record<string, string> | undefined;

  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    name = (form.get("name") as string | null) ?? "";
    description = (form.get("description") as string | null) ?? undefined;
    sourceType = "zip";
    projectType = (form.get("projectType") as string | null) ?? "compose";
    composeFile = (form.get("composeFile") as string | null) ?? "docker-compose.yml";
    dockerfilePath = (form.get("dockerfilePath") as string | null) ?? "Dockerfile";

    const file = form.get("file") as File | null;
    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });
    if (file.size > 150 * 1024 * 1024) {
      return NextResponse.json({ error: "File too large (max 150 MB)" }, { status: 400 });
    }
    uploadedFileBuffer = Buffer.from(await file.arrayBuffer());
    uploadedFileName = file.name;
  } else {
    let body: unknown;
    try { body = await request.json(); } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const schema = z.object({
      name: z.string().min(1).max(128),
      description: z.string().max(512).optional(),
      sourceType: z.enum(["git", "local", "template"]),
      gitUrl: z.string().url().optional(),
      path: z.string().optional(),
      projectType: z.enum(["compose", "dockerfile"]).default("compose"),
      composeFile: z.string().default("docker-compose.yml"),
      dockerfilePath: z.string().default("Dockerfile"),
      templateId: z.string().optional(),
      variableValues: z.record(z.string()).optional(),
    });

    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0]?.message ?? "Invalid input" }, { status: 400 });
    }

    ({ name, description, sourceType, gitUrl, projectType, composeFile, dockerfilePath } = parsed.data);
    localPath = parsed.data.path;
    templateId = parsed.data.templateId;
    variableValues = parsed.data.variableValues;

    if (sourceType === "git" && !gitUrl) {
      return NextResponse.json({ error: "gitUrl required for git source" }, { status: 400 });
    }
    if (sourceType === "local" && !localPath) {
      return NextResponse.json({ error: "path required for local source" }, { status: 400 });
    }
    if (sourceType === "template" && !templateId) {
      return NextResponse.json({ error: "templateId required for template source" }, { status: 400 });
    }
  }

  if (!name?.trim()) return NextResponse.json({ error: "Project name is required" }, { status: 400 });

  type TemplateWithRelations = {
    id: string;
    name: string;
    projectType: string;
    files: Array<{ path: string; content: string }>;
    variables: Array<{ key: string; required: boolean; isEnvVar: boolean; defaultValue: string | null }>;
  };

  let template: TemplateWithRelations | null = null;

  if (sourceType === "template" && templateId) {
    template = await prisma.template.findUnique({
      where: { id: templateId },
      include: { files: true, variables: true },
    }) as TemplateWithRelations | null;
    if (!template) return NextResponse.json({ error: "Template not found" }, { status: 404 });
    projectType = template.projectType;
  }

  const project = await prisma.project.create({
    data: {
      name: name.trim(),
      description: description?.trim() || null,
      path: "pending",
      sourceType,
      projectType: projectType ?? "compose",
      composeFile: composeFile ?? "docker-compose.yml",
      dockerfilePath: dockerfilePath ?? "Dockerfile",
      gitUrl: gitUrl || null,
      templateId: templateId || null,
      status: "unknown",
    },
  });

  try {
    let finalPath: string;
    let finalProjectType = projectType;
    let finalComposeFile = composeFile;

    if (sourceType === "zip" && uploadedFileBuffer && uploadedFileName) {
      finalPath = getProjectDir(project.id);
      const fileName = uploadedFileName.toLowerCase();

      if (fileName.endsWith(".zip")) {
        const zip = new AdmZip(uploadedFileBuffer);
        zip.extractAllTo(finalPath, true);
        const entries = fs.readdirSync(finalPath);
        if (entries.length === 1) {
          const sub = `${finalPath}/${entries[0]}`;
          if (fs.statSync(sub).isDirectory()) {
            for (const e of fs.readdirSync(sub)) {
              fs.renameSync(`${sub}/${e}`, `${finalPath}/${e}`);
            }
            fs.rmdirSync(sub);
          }
        }
      } else if (fileName.endsWith(".yml") || fileName.endsWith(".yaml")) {
        const yamlContent = uploadedFileBuffer.toString("utf8");
        const validation = validateDockerCompose(yamlContent);
        if (!validation.valid) {
          await prisma.project.delete({ where: { id: project.id } });
          return NextResponse.json({ error: validation.error }, { status: 422 });
        }
        fs.mkdirSync(finalPath, { recursive: true });
        const targetName = "docker-compose.yml";
        fs.writeFileSync(`${finalPath}/${targetName}`, uploadedFileBuffer);
        finalProjectType = "compose";
        finalComposeFile = targetName;
      } else if (fileName.includes("dockerfile") || fileName === "dockerfile") {
        const dfContent = uploadedFileBuffer.toString("utf8");
        const validation = validateDockerfile(dfContent);
        if (!validation.valid) {
          await prisma.project.delete({ where: { id: project.id } });
          return NextResponse.json({ error: validation.error }, { status: 422 });
        }
        fs.mkdirSync(finalPath, { recursive: true });
        fs.writeFileSync(`${finalPath}/Dockerfile`, uploadedFileBuffer);
        finalProjectType = "dockerfile";
      } else {
        fs.mkdirSync(finalPath, { recursive: true });
        fs.writeFileSync(`${finalPath}/${uploadedFileName}`, uploadedFileBuffer);
      }
    } else if (sourceType === "git" && gitUrl) {
      finalPath = getProjectDir(project.id);
      await cloneRepo(gitUrl, finalPath);
    } else if (sourceType === "local" && localPath) {
      if (!fs.existsSync(localPath)) {
        await prisma.project.delete({ where: { id: project.id } });
        return NextResponse.json({ error: "Local path does not exist" }, { status: 400 });
      }
      finalPath = localPath.replace(/\\/g, "/");
    } else if (sourceType === "template" && template) {
      finalPath = getProjectDir(project.id);
      const resolvedVars: Record<string, string> = {};
      for (const v of template.variables) {
        resolvedVars[v.key] = variableValues?.[v.key]?.trim() || v.defaultValue || "";
      }
      for (const f of template.files) {
        const rendered = renderTemplate(f.content, resolvedVars);
        const filePath = `${finalPath}/${f.path.replace(/\\/g, "/")}`;
        const dirPath = filePath.substring(0, filePath.lastIndexOf("/"));
        fs.mkdirSync(dirPath, { recursive: true });
        fs.writeFileSync(filePath, rendered, "utf8");
      }
      const envVarEntries = template.variables.filter((v) => v.isEnvVar && resolvedVars[v.key]);
      for (const v of envVarEntries) {
        await prisma.projectEnvVar.upsert({
          where: { projectId_key: { projectId: project.id, key: v.key } },
          create: { projectId: project.id, key: v.key, value: encrypt(resolvedVars[v.key]) },
          update: { value: encrypt(resolvedVars[v.key]) },
        });
      }
      finalProjectType = template.projectType;
    } else {
      finalPath = getProjectDir(project.id);
    }

    if (sourceType !== "template") {
      const detected = detectProjectType(finalPath);
      finalProjectType = (finalProjectType === "compose" || finalProjectType === "dockerfile")
        ? finalProjectType : detected.projectType;
      finalComposeFile = finalComposeFile !== "docker-compose.yml"
        ? finalComposeFile : detected.composeFile;
    }

    const updated = await prisma.project.update({
      where: { id: project.id },
      data: { path: finalPath, projectType: finalProjectType, composeFile: finalComposeFile, status: "stopped" },
    });

    return NextResponse.json(updated, { status: 201 });
  } catch (err) {
    await prisma.project.delete({ where: { id: project.id } }).catch(() => {});
    const msg = err instanceof Error ? err.message : "Failed to set up project";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
