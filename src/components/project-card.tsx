"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import {
  Play, Square, RotateCw, Hammer, GitBranch, Archive, HardDrive,
  MoreVertical, Trash2, Settings, ExternalLink
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import type { Project, ContainerStatus } from "@/types";

interface ProjectCardProps {
  project: Project & { status: ContainerStatus };
  onRefresh?: () => void;
}

const sourceIcon = { zip: Archive, git: GitBranch, local: HardDrive };

export function ProjectCard({ project, onRefresh }: ProjectCardProps) {
  const router = useRouter();
  const isRunning = project.status === "running";

  async function runAction(action: string) {
    const tid = toast.loading(`${action.charAt(0).toUpperCase() + action.slice(1)}ing ${project.name}…`);
    try {
      const res = await fetch(`/api/projects/${project.id}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Action failed");
      }
      toast.success(`${project.name} ${action}ed successfully`, { id: tid });
      onRefresh?.();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed", { id: tid });
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete project "${project.name}"? This cannot be undone.`)) return;
    const tid = toast.loading(`Deleting ${project.name}…`);
    try {
      const res = await fetch(`/api/projects/${project.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      toast.success(`${project.name} deleted`, { id: tid });
      onRefresh?.();
    } catch {
      toast.error("Failed to delete project", { id: tid });
    }
  }

  const SourceIcon = sourceIcon[project.sourceType] ?? HardDrive;

  return (
    <Card className="group relative flex flex-col hover:border-primary/40 transition-colors duration-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <Link
              href={`/projects/${project.id}`}
              className="font-semibold text-foreground hover:text-primary transition-colors truncate block"
            >
              {project.name}
            </Link>
            {project.description && (
              <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{project.description}</p>
            )}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => router.push(`/projects/${project.id}`)}>
                <ExternalLink className="h-4 w-4" />
                Open
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => router.push(`/projects/${project.id}?tab=settings`)}>
                <Settings className="h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem destructive onClick={handleDelete}>
                <Trash2 className="h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <StatusBadge status={project.status} className="self-start mt-1" />
      </CardHeader>

      <CardContent className="flex-1 space-y-3 pt-0">
        {/* Meta */}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <SourceIcon className="h-3 w-3" />
            {project.sourceType}
          </span>
          <span className="flex items-center gap-1">
            {project.projectType === "compose" ? "🐙 compose" : "🐳 dockerfile"}
          </span>
        </div>

        {/* Path */}
        <p className="text-xs text-muted-foreground truncate font-mono bg-muted/40 rounded px-2 py-1">
          {project.path}
        </p>

        {/* Actions */}
        <div className="flex gap-1.5 pt-1">
          {isRunning ? (
            <Button variant="outline" size="sm" className="flex-1" onClick={() => runAction("stop")}>
              <Square className="h-3.5 w-3.5" />
              Stop
            </Button>
          ) : (
            <Button variant="success" size="sm" className="flex-1" onClick={() => runAction("start")}>
              <Play className="h-3.5 w-3.5" />
              Start
            </Button>
          )}
          <Button variant="outline" size="icon-sm" onClick={() => runAction("restart")} title="Restart">
            <RotateCw className="h-3.5 w-3.5" />
          </Button>
          <Button variant="outline" size="icon-sm" onClick={() => runAction("rebuild")} title="Rebuild">
            <Hammer className="h-3.5 w-3.5" />
          </Button>
        </div>

        <p className="text-[11px] text-muted-foreground">
          Added {formatDistanceToNow(new Date(project.createdAt), { addSuffix: true })}
        </p>
      </CardContent>
    </Card>
  );
}
