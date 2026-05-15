import path from "path";
import fs from "fs";
import { parse as parseYaml } from "yaml";

function normalizePath(p: string): string {
  return p.replace(/\\/g, "/");
}

export function getProjectsDir(): string {
  const dir = process.env.PROJECTS_DIR || path.join(process.cwd(), "data", "projects");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return normalizePath(dir);
}

export function getProjectDir(projectId: string): string {
  const projectsDir = getProjectsDir();
  const dir = `${projectsDir}/${projectId}`;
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

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateDockerCompose(content: string): ValidationResult {
  let parsed: unknown;
  try {
    parsed = parseYaml(content);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "parse error";
    return { valid: false, error: `Invalid YAML syntax: ${msg}` };
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    return { valid: false, error: "Not a valid docker-compose file: content must be a YAML mapping" };
  }

  const obj = parsed as Record<string, unknown>;
  if (!("services" in obj)) {
    return { valid: false, error: 'Not a valid docker-compose file: missing required "services" key' };
  }
  if (typeof obj.services !== "object" || obj.services === null || Array.isArray(obj.services)) {
    return { valid: false, error: 'Not a valid docker-compose file: "services" must be a mapping of service definitions' };
  }

  return { valid: true };
}

const DOCKERFILE_INSTRUCTIONS = new Set([
  "FROM", "RUN", "CMD", "LABEL", "EXPOSE", "ENV", "ADD", "COPY",
  "ENTRYPOINT", "VOLUME", "USER", "WORKDIR", "ARG", "ONBUILD",
  "STOPSIGNAL", "HEALTHCHECK", "SHELL",
]);

export function validateDockerfile(content: string): ValidationResult {
  const lines = content
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith("#") && !l.startsWith("//"));

  if (lines.length === 0) {
    return { valid: false, error: "Dockerfile is empty" };
  }

  const firstKeyword = lines[0].split(/\s+/)[0].toUpperCase();
  if (firstKeyword !== "FROM") {
    return { valid: false, error: "Not a valid Dockerfile: first instruction must be FROM" };
  }

  const unknownLines = lines.filter((l) => {
    const kw = l.split(/\s+/)[0].toUpperCase();
    return !DOCKERFILE_INSTRUCTIONS.has(kw);
  });

  if (unknownLines.length === lines.length) {
    return { valid: false, error: "File does not contain any recognized Dockerfile instructions" };
  }

  return { valid: true };
}
