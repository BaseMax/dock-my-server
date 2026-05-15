import { NextRequest } from "next/server";
import { listEnvVars, upsertEnvVar } from "@/lib/api-handlers/env-vars";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };
export function GET(req: NextRequest, ctx: Params) { return listEnvVars(req, ctx); }
export function POST(req: NextRequest, ctx: Params) { return upsertEnvVar(req, ctx); }
