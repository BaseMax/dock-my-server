import { apiClient } from "./api-client";
import type { EnvVarItem } from "@/types";

export const envVarsApi = {
  /** GET /api/projects/[id]/env – list keys (values always masked) */
  list(projectId: string): Promise<EnvVarItem[]> {
    return apiClient.get(`/api/projects/${projectId}/env`);
  },

  /** POST /api/projects/[id]/env – upsert a single env var */
  upsert(projectId: string, key: string, value: string): Promise<EnvVarItem> {
    return apiClient.post(`/api/projects/${projectId}/env`, { key, value });
  },

  /** DELETE /api/projects/[id]/env/[key] */
  delete(projectId: string, key: string): Promise<{ ok: boolean }> {
    return apiClient.delete(`/api/projects/${projectId}/env/${encodeURIComponent(key)}`);
  },
};
