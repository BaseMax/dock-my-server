"use client";
import Link from "next/link";
import { ArrowLeft, Play, Square, RotateCw, Hammer, GitPullRequest, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import type { ProjectDetail } from "@/types";

interface ProjectHeaderProps {
  project: ProjectDetail;
  actionLoading: string | null;
  onAction: (action: string) => void;
  onDeleteClick: () => void;
}

interface ActionBtnProps {
  label: string;
  icon: React.ElementType;
  action: string;
  variant?: "default" | "outline" | "destructive" | "success";
  loading?: boolean;
  onAction: (action: string) => void;
}

function ActionBtn({ label, icon: Icon, action, variant = "outline", loading, onAction }: ActionBtnProps) {
  return (
    <Button variant={variant} size="sm" onClick={() => onAction(action)} disabled={!!loading} className="gap-1.5">
      {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Icon className="h-3.5 w-3.5" />}
      {label}
    </Button>
  );
}

export function ProjectHeader({ project, actionLoading, onAction, onDeleteClick }: ProjectHeaderProps) {
  const isRunning = project.status === "running";

  return (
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

      <div className="flex flex-wrap gap-2">
        {isRunning ? (
          <ActionBtn label="Stop" icon={Square} action="stop" onAction={onAction} loading={actionLoading === "stop"} />
        ) : (
          <ActionBtn label="Start" icon={Play} action="start" variant="success" onAction={onAction} loading={actionLoading === "start"} />
        )}
        <ActionBtn label="Restart" icon={RotateCw} action="restart" onAction={onAction} loading={actionLoading === "restart"} />
        <ActionBtn label="Rebuild" icon={Hammer} action="rebuild" onAction={onAction} loading={actionLoading === "rebuild"} />
        {project.sourceType === "git" && (
          <ActionBtn label="Pull & Rebuild" icon={GitPullRequest} action="pull" onAction={onAction} loading={actionLoading === "pull"} />
        )}
        <Button variant="outline" size="sm" className="gap-1.5 text-destructive hover:text-destructive" onClick={onDeleteClick}>
          <Trash2 className="h-3.5 w-3.5" />
          Delete
        </Button>
      </div>
    </div>
  );
}
