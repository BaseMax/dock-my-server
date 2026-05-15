"use client";
import { useState } from "react";
import { toast } from "sonner";
import { projectsApi } from "@/services/projects";

type Action = "start" | "stop" | "restart" | "rebuild" | "pull";

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function useProjectAction(onSuccess?: () => void) {
  const [loading, setLoading] = useState<Action | null>(null);

  async function runAction(projectId: string, action: Action) {
    setLoading(action);
    const tid = toast.loading(`${capitalize(action)}ing…`);
    try {
      await projectsApi.action(projectId, action);
      toast.success(`${capitalize(action)} completed`, { id: tid });
      onSuccess?.();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Action failed", { id: tid });
    } finally {
      setLoading(null);
    }
  }

  return { loading, runAction };
}
