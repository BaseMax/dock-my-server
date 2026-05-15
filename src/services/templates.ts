import { apiClient } from "./api-client";
import type { Template, TemplateListItem, UpsertTemplateInput } from "@/types";

export const templatesApi = {
  /** GET /api/templates */
  list(): Promise<TemplateListItem[]> {
    return apiClient.get("/api/templates");
  },

  /** GET /api/templates/[id] */
  get(id: string): Promise<Template> {
    return apiClient.get(`/api/templates/${id}`);
  },

  /** POST /api/templates */
  create(input: UpsertTemplateInput): Promise<Template> {
    return apiClient.post("/api/templates", input);
  },

  /** PUT /api/templates/[id] */
  update(id: string, input: UpsertTemplateInput): Promise<Template> {
    return apiClient.put(`/api/templates/${id}`, input);
  },

  /** DELETE /api/templates/[id] */
  delete(id: string): Promise<{ ok: boolean }> {
    return apiClient.delete(`/api/templates/${id}`);
  },
};
