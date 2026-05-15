export type ProjectType = "compose" | "dockerfile";
export type SourceType = "zip" | "git" | "local";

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
