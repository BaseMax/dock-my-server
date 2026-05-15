import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { startProject, stopProject, restartProject, rebuildProject } from "@/lib/docker";
import { pullRepo } from "@/lib/git";
import { z } from "zod";

type Params = { params: Promise<{ id: string }> };

const schema = z.object({
  action: z.enum(["start", "stop", "restart", "rebuild", "pull"]),
});

export async function POST(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const { action } = parsed.data;

  try {
    switch (action) {
      case "start":
        await startProject(project);
        break;
      case "stop":
        await stopProject(project);
        break;
      case "restart":
        await restartProject(project);
        break;
      case "rebuild":
        await rebuildProject(project);
        break;
      case "pull":
        if (project.sourceType !== "git") {
          return NextResponse.json({ error: "Pull only supported for git projects" }, { status: 400 });
        }
        await pullRepo(project.path);
        await rebuildProject(project);
        break;
    }
    return NextResponse.json({ ok: true, action });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Action failed";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
