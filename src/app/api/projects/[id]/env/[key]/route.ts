import { NextRequest } from "next/server";
import { deleteEnvVar } from "@/lib/api-handlers/env-vars";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string; key: string }> };
export function DELETE(req: NextRequest, ctx: Params) { return deleteEnvVar(req, ctx); }
