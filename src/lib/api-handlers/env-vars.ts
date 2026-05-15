import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { encrypt, decrypt } from "@/lib/crypto";
import { z } from "zod";

const MASK = "••••••••";

type Params = { params: Promise<{ id: string }> };
type KeyParams = { params: Promise<{ id: string; key: string }> };

export async function listEnvVars(_req: NextRequest, { params }: Params): Promise<NextResponse> {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id }, select: { id: true } });
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  const vars = await prisma.projectEnvVar.findMany({
    where: { projectId: id },
    orderBy: { key: "asc" },
    select: { id: true, key: true, createdAt: true, updatedAt: true },
  });

  return NextResponse.json(
    vars.map((v) => ({ ...v, masked: MASK, createdAt: v.createdAt.toISOString(), updatedAt: v.updatedAt.toISOString() }))
  );
}

export async function upsertEnvVar(request: NextRequest, { params }: Params): Promise<NextResponse> {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id }, select: { id: true } });
  if (!project) return NextResponse.json({ error: "Project not found" }, { status: 404 });

  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const schema = z.object({
    key: z.string().min(1).max(128).regex(/^[A-Z0-9_]+$/, "Keys must be uppercase letters, digits, or underscores"),
    value: z.string().max(65536),
  });
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const encrypted = encrypt(parsed.data.value);
  const saved = await prisma.projectEnvVar.upsert({
    where: { projectId_key: { projectId: id, key: parsed.data.key } },
    update: { value: encrypted },
    create: { projectId: id, key: parsed.data.key, value: encrypted },
  });

  return NextResponse.json({
    id: saved.id,
    key: saved.key,
    masked: MASK,
    createdAt: saved.createdAt.toISOString(),
    updatedAt: saved.updatedAt.toISOString(),
  });
}

export async function deleteEnvVar(_req: NextRequest, { params }: KeyParams): Promise<NextResponse> {
  const { id, key } = await params;
  const decodedKey = decodeURIComponent(key);
  const existing = await prisma.projectEnvVar.findUnique({
    where: { projectId_key: { projectId: id, key: decodedKey } },
  });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.projectEnvVar.delete({ where: { projectId_key: { projectId: id, key: decodedKey } } });
  return NextResponse.json({ ok: true });
}

/** Used internally by docker.ts to get decrypted env vars for execution. */
export async function getDecryptedEnvVars(projectId: string): Promise<Record<string, string>> {
  const vars = await prisma.projectEnvVar.findMany({ where: { projectId } });
  const result: Record<string, string> = {};
  for (const v of vars) {
    try { result[v.key] = decrypt(v.value); } catch { /* skip corrupted */ }
  }
  return result;
}
