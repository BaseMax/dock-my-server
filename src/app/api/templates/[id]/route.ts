import { NextRequest } from "next/server";
import { getTemplate, updateTemplate, deleteTemplate } from "@/lib/api-handlers/templates";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };
export function GET(req: NextRequest, ctx: Params) { return getTemplate(req, ctx); }
export function PUT(req: NextRequest, ctx: Params) { return updateTemplate(req, ctx); }
export function DELETE(req: NextRequest, ctx: Params) { return deleteTemplate(req, ctx); }
