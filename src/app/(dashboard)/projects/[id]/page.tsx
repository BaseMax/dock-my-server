"use client";
import { use, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Activity, Terminal, Settings, KeyRound } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProjectHeader } from "@/components/project-detail/ProjectHeader";
import { ProjectOverview } from "@/components/project-detail/ProjectOverview";
import { ProjectSettings } from "@/components/project-detail/ProjectSettings";
import { EnvVarsPanel } from "@/components/project-detail/EnvVarsPanel";
import { ContainerLogs } from "@/components/container-logs";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { useProject } from "@/hooks/use-project";
import { useProjectAction } from "@/hooks/use-project-action";
import { projectsApi } from "@/services/projects";
import { toast } from "sonner";

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultTab = searchParams.get("tab") ?? "overview";

  const { project, loading, refresh } = useProject(id);
  const { loading: actionLoading, runAction } = useProjectAction(refresh);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function handleDelete() {
    setDeleteLoading(true);
    try {
      await projectsApi.delete(id);
      toast.success("Project deleted");
      router.push("/");
    } catch {
      toast.error("Failed to delete project");
    } finally {
      setDeleteLoading(false);
      setDeleteOpen(false);
    }
  }

  if (loading || !project) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-64 animate-pulse rounded bg-muted" />
        <div className="h-48 animate-pulse rounded-[var(--radius-lg)] bg-muted" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ProjectHeader
        project={project}
        actionLoading={actionLoading}
        onAction={(action) => runAction(id, action as "start" | "stop" | "restart" | "rebuild" | "pull")}
        onDeleteClick={() => setDeleteOpen(true)}
      />

      <Tabs defaultValue={defaultTab}>
        <TabsList>
          <TabsTrigger value="overview" className="gap-1.5">
            <Activity className="h-3.5 w-3.5" />Overview
          </TabsTrigger>
          <TabsTrigger value="logs" className="gap-1.5">
            <Terminal className="h-3.5 w-3.5" />Logs
          </TabsTrigger>
          <TabsTrigger value="env" className="gap-1.5">
            <KeyRound className="h-3.5 w-3.5" />Env Vars
          </TabsTrigger>
          <TabsTrigger value="settings" className="gap-1.5">
            <Settings className="h-3.5 w-3.5" />Settings
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <ProjectOverview project={project} />
        </TabsContent>

        <TabsContent value="logs">
          <ContainerLogs projectId={id} />
        </TabsContent>

        <TabsContent value="env" className="space-y-4">
          <EnvVarsPanel projectId={id} />
        </TabsContent>

        <TabsContent value="settings">
          <ProjectSettings
            project={project}
            onSaved={refresh}
            onDeleteClick={() => setDeleteOpen(true)}
          />
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete "${project.name}"?`}
        description="This action cannot be undone. Project files (for ZIP/Git sources) will also be deleted from the server."
        confirmLabel="Yes, Delete"
        variant="destructive"
        onConfirm={handleDelete}
        loading={deleteLoading}
      />
    </div>
  );
}
