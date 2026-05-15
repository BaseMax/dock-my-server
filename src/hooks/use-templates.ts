"use client";
import { useState, useEffect, useCallback } from "react";
import { templatesApi } from "@/services/templates";
import type { TemplateListItem } from "@/types";

export function useTemplates() {
  const [templates, setTemplates] = useState<TemplateListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      const data = await templatesApi.list();
      setTemplates(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load templates");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  return { templates, loading, error, refresh: fetch };
}
