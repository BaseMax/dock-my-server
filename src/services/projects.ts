import { apiClient } from "./api-client";
import type { Project, ProjectDetail, ContainerStatus, ContainerInfo, CreateProjectInput } from "@/types";

export type ProjectListItem = Project & { status: ContainerStatus };

export type ProjectStatusResponse = {
  status: ContainerStatus;
  containers: ContainerInfo[];
};

export const projectsApi = {
  /** GET /api/projects – list all projects with live status */
  list(): Promise<ProjectListItem[]> {
    return apiClient.get("/api/projects");
  },

  /** GET /api/projects/[id] – single project with containers */
  get(id: string): Promise<ProjectDetail> {
    return apiClient.get(`/api/projects/${id}`);
  },

  /** GET /api/projects/[id]/status – lightweight status poll */
  status(id: string): Promise<ProjectStatusResponse> {
    return apiClient.get(`/api/projects/${id}/status`);
  },

  /** POST /api/projects – create from JSON body or FormData (ZIP upload) */
  create(input: CreateProjectInput | FormData): Promise<Project> {
    if (input instanceof FormData) {
      return apiClient.postForm("/api/projects", input);
    }
    return apiClient.post("/api/projects", input);
  },

  /** PUT /api/projects/[id] – update project settings */
  update(id: string, data: Partial<Pick<Project, "name" | "description" | "projectType" | "composeFile" | "dockerfilePath">>): Promise<Project> {
    return apiClient.put(`/api/projects/${id}`, data);
  },

  /** DELETE /api/projects/[id] */
  delete(id: string): Promise<{ ok: boolean }> {
    return apiClient.delete(`/api/projects/${id}`);
  },

  /** POST /api/projects/[id]/action */
  action(id: string, action: "start" | "stop" | "restart" | "rebuild" | "pull"): Promise<{ ok: boolean; action: string }> {
    return apiClient.post(`/api/projects/${id}/action`, { action });
  },
};
