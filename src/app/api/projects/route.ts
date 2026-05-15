import { NextRequest } from "next/server";
import { listProjects, createProject } from "@/lib/api-handlers/projects";

export const dynamic = "force-dynamic";

export { listProjects as GET };
export function POST(request: NextRequest) { return createProject(request); }
