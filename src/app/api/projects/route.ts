import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getProjectStatus } from "@/lib/docker";
import { cloneRepo } from "@/lib/git";
import { getProjectDir, detectProjectType } from "@/lib/server-utils";
import AdmZip from "adm-zip";
import { z } from "zod";
import path from "path";
import fs from "fs";

export const dynamic = "force-dynamic";

export async function GET() {
  const projects = await prisma.project.findMany({ orderBy: { createdAt: "desc" } });

  const withStatus = await Promise.allSettled(
    projects.map(async (p) => ({
      ...p,
      status: await getProjectStatus(p).catch(() => "unknown" as const),
    }))
  );

  const result = withStatus.map((r, i) =>
    r.status === "fulfilled" ? r.value : { ...projects[i], status: "unknown" as const }
  );

  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") || "";

  let name: string, description: string | undefined;
  let sourceType: string, gitUrl: string | undefined, localPath: string | undefined;
  let projectType: string, composeFile: string, dockerfilePath: string;
  let zipBuffer: Buffer | undefined;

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

    const allowedTypes = ["application/zip", "application/x-zip-compressed", "application/octet-stream"];
    if (!allowedTypes.includes(file.type) && !file.name.endsWith(".zip")) {
      return NextResponse.json({ error: "Only ZIP archives are supported" }, { status: 400 });
    }

    if (file.size > 150 * 1024 * 1024) {
      return NextResponse.json({ error: "File too large (max 150 MB)" }, { status: 400 });
    }

    zipBuffer = Buffer.from(await file.arrayBuffer());
  } else {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const schema = z.object({
      name: z.string().min(1).max(128),
      description: z.string().max(512).optional(),
      sourceType: z.enum(["git", "local"]),
      gitUrl: z.string().url().optional(),
      path: z.string().optional(),
      projectType: z.enum(["compose", "dockerfile"]).default("compose"),
      composeFile: z.string().default("docker-compose.yml"),
      dockerfilePath: z.string().default("Dockerfile"),
    });

    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0]?.message ?? "Invalid input" }, { status: 400 });
    }

    ({ name, description, sourceType, gitUrl, projectType, composeFile, dockerfilePath } = parsed.data);
    localPath = parsed.data.path;

    if (sourceType === "git" && !gitUrl) {
      return NextResponse.json({ error: "gitUrl required for git source" }, { status: 400 });
    }
    if (sourceType === "local" && !localPath) {
      return NextResponse.json({ error: "path required for local source" }, { status: 400 });
    }
  }

  if (!name?.trim()) return NextResponse.json({ error: "Project name is required" }, { status: 400 });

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
      status: "unknown",
    },
  });

  try {
    let finalPath: string;

    if (sourceType === "zip" && zipBuffer) {
      finalPath = getProjectDir(project.id);
      const zip = new AdmZip(zipBuffer);
      zip.extractAllTo(finalPath, true);
      const entries = fs.readdirSync(finalPath);
      if (entries.length === 1) {
        const sub = path.join(finalPath, entries[0]);
        if (fs.statSync(sub).isDirectory()) {
          const subEntries = fs.readdirSync(sub);
          for (const e of subEntries) {
            fs.renameSync(path.join(sub, e), path.join(finalPath, e));
          }
          fs.rmdirSync(sub);
        }
      }
    } else if (sourceType === "git" && gitUrl) {
      finalPath = getProjectDir(project.id);
      await cloneRepo(gitUrl, finalPath);
    } else if (sourceType === "local" && localPath) {
      if (!fs.existsSync(localPath)) {
        await prisma.project.delete({ where: { id: project.id } });
        return NextResponse.json({ error: "Local path does not exist" }, { status: 400 });
      }
      finalPath = path.resolve(localPath);
    } else {
      finalPath = getProjectDir(project.id);
    }

    const detected = detectProjectType(finalPath);
    const finalProjectType = projectType === "compose" || projectType === "dockerfile"
      ? projectType
      : detected.projectType;
    const finalComposeFile = composeFile !== "docker-compose.yml" ? composeFile : detected.composeFile;

    const updated = await prisma.project.update({
      where: { id: project.id },
      data: {
        path: finalPath,
        projectType: finalProjectType,
        composeFile: finalComposeFile,
        status: "stopped",
      },
    });

    return NextResponse.json(updated, { status: 201 });
  } catch (err) {
    await prisma.project.delete({ where: { id: project.id } }).catch(() => {});
    const msg = err instanceof Error ? err.message : "Failed to set up project";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
