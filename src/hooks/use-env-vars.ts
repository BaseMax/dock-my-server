"use client";
import { useState, useCallback } from "react";
import { envVarsApi } from "@/services/env-vars";
import type { EnvVarItem } from "@/types";

export function useEnvVars(projectId: string) {
  const [vars, setVars] = useState<EnvVarItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await envVarsApi.list(projectId);
      setVars(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load env vars");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useState(() => { refresh(); });

  return { vars, loading, error, refresh };
}
