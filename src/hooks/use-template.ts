"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { templatesApi } from "@/services/templates";
import type { Template } from "@/types";

export function useTemplate(id: string) {
  const router = useRouter();
  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      const data = await templatesApi.get(id);
      setTemplate(data);
      setError(null);
    } catch (e: unknown) {
      const status = (e as { status?: number }).status;
      if (status === 404) { router.push("/templates"); return; }
      setError(e instanceof Error ? e.message : "Failed to load template");
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => { fetch(); }, [fetch]);

  return { template, loading, error, refresh: fetch };
}
