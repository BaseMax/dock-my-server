import { NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { streamComposeLogs, streamDockerfileLogs } from "@/lib/docker";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Params = { params: Promise<{ id: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) {
    return new Response("Not found", { status: 404 });
  }

  const encoder = new TextEncoder();
  let cleanup: (() => void) | null = null;

  const stream = new ReadableStream({
    start(controller) {
      const send = (data: string) => {
        try {
          const lines = data.split(/\r?\n/).filter((l) => l.length > 0);
          for (const line of lines) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(line)}\n\n`));
          }
        } catch {}
      };

      const close = () => {
        try { controller.close(); } catch { /* already closed */ }
      };

      if (project.projectType === "compose") {
        cleanup = streamComposeLogs(project, send, close);
      } else {
        cleanup = streamDockerfileLogs(project, send, close);
      }
    },
    cancel() {
      cleanup?.();
    },
  });

  request.signal.addEventListener("abort", () => {
    cleanup?.();
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
