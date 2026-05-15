import { NextRequest } from "next/server";
import { getProject, updateProject, deleteProject } from "@/lib/api-handlers/project";

type Params = { params: Promise<{ id: string }> };

export const dynamic = "force-dynamic";

export function GET(req: NextRequest, ctx: Params) { return getProject(req, ctx); }
export function PUT(req: NextRequest, ctx: Params) { return updateProject(req, ctx); }
export function DELETE(req: NextRequest, ctx: Params) { return deleteProject(req, ctx); }
