"use client";
import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { projectsApi } from "@/services/projects";
import type { ProjectDetail } from "@/types";

export function useProject(id: string, pollingInterval = 10_000) {
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchProject = useCallback(async () => {
    try {
      const data = await projectsApi.get(id);
      setProject(data);
    } catch {
      router.push("/");
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    fetchProject();
    const timer = setInterval(fetchProject, pollingInterval);
    return () => clearInterval(timer);
  }, [fetchProject, pollingInterval]);

  return { project, loading, refresh: fetchProject };
}
