"use client";
import { useState, useCallback, useEffect } from "react";
import { projectsApi, type ProjectListItem } from "@/services/projects";

export function useProjects(pollingInterval = 15_000) {
  const [projects, setProjects] = useState<ProjectListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const data = await projectsApi.list();
      setProjects(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load projects");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
    const timer = setInterval(() => fetchProjects(true), pollingInterval);
    return () => clearInterval(timer);
  }, [fetchProjects, pollingInterval]);

  return {
    projects,
    loading,
    refreshing,
    error,
    refresh: fetchProjects,
  };
}
