import path from "path";
import fs from "fs";

export function getProjectsDir(): string {
  const dir = process.env.PROJECTS_DIR || path.join(process.cwd(), "data", "projects");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function getProjectDir(projectId: string): string {
  const dir = path.join(getProjectsDir(), projectId);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function detectProjectType(projectPath: string): { projectType: string; composeFile: string } {
  const composeFiles = ["docker-compose.yml", "docker-compose.yaml", "compose.yml", "compose.yaml"];
  for (const f of composeFiles) {
    if (fs.existsSync(path.join(projectPath, f))) {
      return { projectType: "compose", composeFile: f };
    }
  }
  if (fs.existsSync(path.join(projectPath, "Dockerfile"))) {
    return { projectType: "dockerfile", composeFile: "docker-compose.yml" };
  }
  return { projectType: "compose", composeFile: "docker-compose.yml" };
}
