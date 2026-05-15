import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getProjectStatus, getComposeContainers } from "@/lib/docker";
import { z } from "zod";
import fs from "fs";

type Params = { params: Promise<{ id: string }> };

export async function getProject(_req: NextRequest, { params }: Params): Promise<NextResponse> {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const status = await getProjectStatus(project).catch(() => "unknown" as const);
  const containers =
    project.projectType === "compose"
      ? await getComposeContainers(project).catch(() => [])
      : [];

  return NextResponse.json({ ...project, status, containers });
}

export async function updateProject(request: NextRequest, { params }: Params): Promise<NextResponse> {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const schema = z.object({
    name: z.string().min(1).max(128).optional(),
    description: z.string().max(512).nullable().optional(),
    composeFile: z.string().max(256).optional(),
    dockerfilePath: z.string().max(256).optional(),
    projectType: z.enum(["compose", "dockerfile"]).optional(),
  });

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const updated = await prisma.project.update({ where: { id }, data: parsed.data });
  return NextResponse.json(updated);
}

export async function deleteProject(_req: NextRequest, { params }: Params): Promise<NextResponse> {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.project.delete({ where: { id } });

  if (
    (project.sourceType === "zip" || project.sourceType === "git") &&
    project.path !== "pending" &&
    fs.existsSync(project.path)
  ) {
    fs.rmSync(project.path, { recursive: true, force: true });
  }

  return NextResponse.json({ ok: true });
}
