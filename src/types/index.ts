export type ProjectType = "compose" | "dockerfile";
export type SourceType = "zip" | "git" | "local" | "template";

export const PROJECT_STATUS = {
  /** All containers up and healthy. */
  RUNNING: "running",
  /** Some containers running, some stopped/errored. */
  PARTIAL: "partial",
  /** Cleanly stopped (exit 0) or never started. */
  STOPPED: "stopped",
  /** Crashed, exited with non-zero code, OOM-killed, or dead. */
  ERROR: "error",
  /** Image building or container starting / restarting. */
  BUILDING: "building",
  /** Docker daemon unreachable or state indeterminate. */
  UNKNOWN: "unknown",
} as const;

export type ContainerStatus = typeof PROJECT_STATUS[keyof typeof PROJECT_STATUS];

export interface Project {
  id: string;
  name: string;
  description?: string | null;
  path: string;
  gitUrl?: string | null;
  sourceType: SourceType;
  projectType: ProjectType;
  composeFile: string;
  dockerfilePath: string;
  status: ContainerStatus;
  templateId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ContainerInfo {
  id: string;
  name: string;
  image: string;
  status: string;
  state: string;
  ports: string[];
  created: number;
}

export interface ContainerStats {
  cpuPercent: number;
  memUsage: number;
  memLimit: number;
  memPercent: number;
  netRx: number;
  netTx: number;
}

export interface CreateProjectInput {
  name: string;
  description?: string;
  sourceType: SourceType;
  projectType?: ProjectType;
  path?: string;
  gitUrl?: string;
  composeFile?: string;
  dockerfilePath?: string;
  templateId?: string;
  variableValues?: Record<string, string>;
}

export interface ProjectDetail extends Omit<Project, "createdAt" | "updatedAt"> {
  status: ContainerStatus;
  containers: ContainerInfo[];
  createdAt: string;
  updatedAt: string;
}

export interface ApiError {
  error: string;
}

export interface TemplateVariable {
  id: string;
  templateId: string;
  key: string;
  description?: string | null;
  defaultValue?: string | null;
  required: boolean;
  isEnvVar: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TemplateFile {
  id: string;
  templateId: string;
  path: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface Template {
  id: string;
  name: string;
  description?: string | null;
  projectType: ProjectType;
  files: TemplateFile[];
  variables: TemplateVariable[];
  createdAt: string;
  updatedAt: string;
  _count?: { projects: number };
}

export interface TemplateListItem {
  id: string;
  name: string;
  description?: string | null;
  projectType: ProjectType;
  createdAt: string;
  updatedAt: string;
  _count: { projects: number; files: number; variables: number };
}

export interface UpsertTemplateInput {
  name: string;
  description?: string;
  projectType: ProjectType;
  files: Array<{ path: string; content: string }>;
  variables: Array<{
    key: string;
    description?: string;
    defaultValue?: string;
    required?: boolean;
    isEnvVar?: boolean;
  }>;
}

export interface EnvVarItem {
  id: string;
  key: string;
  masked: string; // "••••••••" – raw value is never sent to client
  createdAt: string;
  updatedAt: string;
}

