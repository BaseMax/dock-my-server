export type ProjectType = "compose" | "dockerfile";
export type SourceType = "zip" | "git" | "local";
export type ContainerStatus = "running" | "stopped" | "partial" | "error" | "unknown" | "building";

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

export interface ApiError {
  error: string;
}
