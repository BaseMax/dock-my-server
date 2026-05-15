import { NextRequest } from "next/server";
import { listTemplates, createTemplate } from "@/lib/api-handlers/templates";

export const dynamic = "force-dynamic";

export function GET() { return listTemplates(); }
export function POST(request: NextRequest) { return createTemplate(request); }
