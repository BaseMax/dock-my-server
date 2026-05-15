"use client";
import { use, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft, Play, Square, RotateCw, Hammer, GitPullRequest,
  Trash2, FolderOpen, Clock, Terminal, Settings, Activity, Box, Loader2
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/status-badge";
import { ContainerLogs } from "@/components/container-logs";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { toast } from "sonner";
import { formatBytes } from "@/lib/utils";
import type { ContainerInfo, ContainerStatus } from "@/types";

interface ProjectDetail {
  id: string;
  name: string;
  description?: string | null;
  path: string;
  gitUrl?: string | null;
  sourceType: string;
  projectType: string;
  composeFile: string;
  dockerfilePath: string;
  status: ContainerStatus;
  containers: ContainerInfo[];
  createdAt: string;
  updatedAt: string;
}

interface ActionButtonProps {
  label: string;
  icon: React.ElementType;
  action: string;
  variant?: "default" | "outline" | "destructive" | "success";
  loading?: boolean;
  onAction: (action: string) => void;
}

function ActionButton({ label, icon: Icon, action, variant = "outline", loading, onAction }: ActionButtonProps) {
  return (
    <Button variant={variant} size="sm" onClick={() => onAction(action)} disabled={loading} className="gap-1.5">
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Icon className="h-3.5 w-3.5" />}
      {label}
    </Button>
  );
}

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultTab = searchParams.get("tab") ?? "overview";

  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editCompose, setEditCompose] = useState("");
  const [editDockerfile, setEditDockerfile] = useState("");
  const [editType, setEditType] = useState("compose");
  const [saving, setSaving] = useState(false);

  const fetchProject = useCallback(async () => {
    const res = await fetch(`/api/projects/${id}`);
    if (!res.ok) { router.push("/"); return; }
    const data = await res.json();
    setProject(data);
    setEditName(data.name);
    setEditDesc(data.description ?? "");
    setEditCompose(data.composeFile);
    setEditDockerfile(data.dockerfilePath);
    setEditType(data.projectType);
    setLoading(false);
  }, [id, router]);

  useEffect(() => {
    fetchProject();
    const interval = setInterval(fetchProject, 10_000);
    return () => clearInterval(interval);
  }, [fetchProject]);

  async function runAction(action: string) {
    setActionLoading(action);
    const tid = toast.loading(`${action.charAt(0).toUpperCase() + action.slice(1)}ing…`);
    try {
      const res = await fetch(`/api/projects/${id}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Action failed");
      toast.success(`${action.charAt(0).toUpperCase() + action.slice(1)} completed`, { id: tid });
      setTimeout(fetchProject, 1500);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed", { id: tid });
    } finally {
      setActionLoading(null);
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName.trim(),
          description: editDesc.trim() || null,
          composeFile: editCompose,
          dockerfilePath: editDockerfile,
          projectType: editType,
        }),
      });
      if (!res.ok) throw new Error((await res.json()).error ?? "Save failed");
      toast.success("Settings saved");
      fetchProject();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      toast.success("Project deleted");
      router.push("/");
    } catch {
      toast.error("Failed to delete project");
    } finally {
      setDeleteLoading(false);
      setDeleteOpen(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-64 animate-pulse rounded bg-muted" />
        <div className="h-48 animate-pulse rounded-[var(--radius-lg)] bg-muted" />
      </div>
    );
  }

  if (!project) return null;

  const isRunning = project.status === "running";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2">
              {project.name}
              <StatusBadge status={project.status} />
            </h1>
            {project.description && (
              <p className="text-sm text-muted-foreground mt-0.5">{project.description}</p>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2">
          {isRunning ? (
            <ActionButton label="Stop" icon={Square} action="stop" onAction={runAction} loading={actionLoading === "stop"} />
          ) : (
            <ActionButton label="Start" icon={Play} action="start" variant="success" onAction={runAction} loading={actionLoading === "start"} />
          )}
          <ActionButton label="Restart" icon={RotateCw} action="restart" onAction={runAction} loading={actionLoading === "restart"} />
          <ActionButton label="Rebuild" icon={Hammer} action="rebuild" onAction={runAction} loading={actionLoading === "rebuild"} />
          {project.sourceType === "git" && (
            <ActionButton label="Pull & Rebuild" icon={GitPullRequest} action="pull" onAction={runAction} loading={actionLoading === "pull"} />
          )}
          <Button variant="outline" size="sm" className="gap-1.5 text-destructive hover:text-destructive" onClick={() => setDeleteOpen(true)}>
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue={defaultTab}>
        <TabsList>
          <TabsTrigger value="overview" className="gap-1.5"><Activity className="h-3.5 w-3.5" />Overview</TabsTrigger>
          <TabsTrigger value="logs" className="gap-1.5"><Terminal className="h-3.5 w-3.5" />Logs</TabsTrigger>
          <TabsTrigger value="settings" className="gap-1.5"><Settings className="h-3.5 w-3.5" />Settings</TabsTrigger>
        </TabsList>

        {/* Overview tab */}
        <TabsContent value="overview" className="space-y-4">
          {/* Project info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <FolderOpen className="h-4 w-4 text-primary" />
                Project Info
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <InfoRow label="Path" value={project.path} mono />
              <InfoRow label="Type" value={project.projectType === "compose" ? "Docker Compose" : "Dockerfile"} />
              <InfoRow label="Source" value={project.sourceType} />
              {project.projectType === "compose" && <InfoRow label="Compose file" value={project.composeFile} mono />}
              {project.projectType === "dockerfile" && <InfoRow label="Dockerfile" value={project.dockerfilePath} mono />}
              {project.gitUrl && <InfoRow label="Git URL" value={project.gitUrl} mono />}
              <InfoRow label="Created" value={new Date(project.createdAt).toLocaleString()} />
              <InfoRow label="Updated" value={new Date(project.updatedAt).toLocaleString()} />
            </CardContent>
          </Card>

          {/* Containers */}
          {project.containers.length > 0 ? (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Box className="h-4 w-4 text-primary" />
                  Containers ({project.containers.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {project.containers.map((c) => (
                  <div key={c.id} className="rounded-[var(--radius-md)] border border-border p-3 space-y-2">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="font-medium text-sm">{c.name}</span>
                      <StatusBadge status={c.state as ContainerStatus} />
                    </div>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p className="font-mono">Image: {c.image}</p>
                      <p className="font-mono">ID: {c.id}</p>
                      {c.ports.length > 0 && (
                        <p>Ports: {c.ports.join(", ")}</p>
                      )}
                      <p>Status: {c.status}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="py-10 text-center text-muted-foreground text-sm">
                <Clock className="h-8 w-8 mx-auto mb-2 opacity-40" />
                {project.status === "stopped" || project.status === "unknown"
                  ? "No containers running. Start the project to see containers."
                  : "Loading container info…"}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Logs tab */}
        <TabsContent value="logs">
          <ContainerLogs projectId={id} />
        </TabsContent>

        {/* Settings tab */}
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Project Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveSettings} className="space-y-4 max-w-lg">
                <div className="space-y-1.5">
                  <Label>Name</Label>
                  <Input value={editName} onChange={(e) => setEditName(e.target.value)} required disabled={saving} />
                </div>
                <div className="space-y-1.5">
                  <Label>Description</Label>
                  <Textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} rows={2} disabled={saving} />
                </div>
                <Separator />
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Project Type</Label>
                    <Select value={editType} onValueChange={setEditType} disabled={saving}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="compose">🐙 Docker Compose</SelectItem>
                        <SelectItem value="dockerfile">🐳 Dockerfile</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>{editType === "compose" ? "Compose file" : "Dockerfile path"}</Label>
                    <Input
                      value={editType === "compose" ? editCompose : editDockerfile}
                      onChange={(e) => editType === "compose" ? setEditCompose(e.target.value) : setEditDockerfile(e.target.value)}
                      disabled={saving}
                    />
                  </div>
                </div>
                <Button type="submit" disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {saving ? "Saving…" : "Save Changes"}
                </Button>
              </form>

              <Separator className="my-6" />

              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-destructive">Danger Zone</h3>
                <p className="text-xs text-muted-foreground">Deleting this project will remove it from the dashboard. For ZIP/Git sources, the project files will also be deleted.</p>
                <Button variant="destructive" size="sm" onClick={() => setDeleteOpen(true)}>
                  <Trash2 className="h-4 w-4" />
                  Delete Project
                </Button>
              </div>
            </CardContent>
          </Card>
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

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`text-sm break-all mt-0.5 ${mono ? "font-mono text-xs" : ""}`}>{value}</p>
    </div>
  );
}
