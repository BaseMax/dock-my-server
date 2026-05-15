import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getProjectStatus, getComposeContainers } from "@/lib/docker";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const status = await getProjectStatus(project).catch(() => "unknown" as const);
  const containers = project.projectType === "compose"
    ? await getComposeContainers(project).catch(() => [])
    : [];

  return NextResponse.json({ status, containers });
}
