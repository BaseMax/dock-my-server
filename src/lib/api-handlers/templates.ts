import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";

const fileSchema = z.object({
  path: z.string().min(1).max(256),
  content: z.string().max(500_000), // 500 KB max per file
});

const variableSchema = z.object({
  key: z.string().min(1).max(128).regex(/^[A-Z0-9_]+$/, "Variable keys must be uppercase letters, digits, or underscores"),
  description: z.string().max(512).optional(),
  defaultValue: z.string().max(1024).optional(),
  required: z.boolean().optional().default(false),
  isEnvVar: z.boolean().optional().default(true),
});

const upsertSchema = z.object({
  name: z.string().min(1).max(128),
  description: z.string().max(512).optional(),
  projectType: z.enum(["compose", "dockerfile"]).default("compose"),
  files: z.array(fileSchema).max(50),
  variables: z.array(variableSchema).max(100),
});

export async function listTemplates(): Promise<NextResponse> {
  const templates = await prisma.template.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { projects: true, files: true, variables: true } },
    },
  });
  return NextResponse.json(templates);
}

export async function createTemplate(request: NextRequest): Promise<NextResponse> {
  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = upsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const { name, description, projectType, files, variables } = parsed.data;

  const template = await prisma.template.create({
    data: {
      name: name.trim(),
      description: description?.trim() || null,
      projectType,
      files: { create: files.map((f) => ({ path: f.path, content: f.content })) },
      variables: {
        create: variables.map((v) => ({
          key: v.key,
          description: v.description?.trim() || null,
          defaultValue: v.defaultValue ?? null,
          required: v.required ?? false,
          isEnvVar: v.isEnvVar ?? true,
        })),
      },
    },
    include: { files: true, variables: true },
  });

  return NextResponse.json(template, { status: 201 });
}

type Params = { params: Promise<{ id: string }> };

export async function getTemplate(_req: NextRequest, { params }: Params): Promise<NextResponse> {
  const { id } = await params;
  const template = await prisma.template.findUnique({
    where: { id },
    include: { files: true, variables: true, _count: { select: { projects: true } } },
  });
  if (!template) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(template);
}

export async function updateTemplate(request: NextRequest, { params }: Params): Promise<NextResponse> {
  const { id } = await params;
  const existing = await prisma.template.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

  let body: unknown;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const parsed = upsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const { name, description, projectType, files, variables } = parsed.data;

  await prisma.$transaction([
    prisma.templateFile.deleteMany({ where: { templateId: id } }),
    prisma.templateVariable.deleteMany({ where: { templateId: id } }),
    prisma.template.update({
      where: { id },
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        projectType,
        files: { create: files.map((f) => ({ path: f.path, content: f.content })) },
        variables: {
          create: variables.map((v) => ({
            key: v.key,
            description: v.description?.trim() || null,
            defaultValue: v.defaultValue ?? null,
            required: v.required ?? false,
            isEnvVar: v.isEnvVar ?? true,
          })),
        },
      },
    }),
  ]);

  const updated = await prisma.template.findUnique({
    where: { id },
    include: { files: true, variables: true },
  });
  return NextResponse.json(updated);
}

export async function deleteTemplate(_req: NextRequest, { params }: Params): Promise<NextResponse> {
  const { id } = await params;
  const existing = await prisma.template.findUnique({ where: { id } });
  if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await prisma.template.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
