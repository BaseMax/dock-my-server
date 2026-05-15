"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus, RefreshCw, Activity, Server, CheckCircle2, XCircle, AlertCircle, Search
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProjectCard } from "@/components/project-card";
import { Card, CardContent } from "@/components/ui/card";
import type { Project, ContainerStatus } from "@/types";
import { cn } from "@/lib/utils";

type ProjectWithStatus = Project & { status: ContainerStatus };

function StatCard({ icon: Icon, label, value, color }: {
  icon: React.ElementType; label: string; value: number; color: string;
}) {
  return (
    <Card className={cn("border-l-2", color)}>
      <CardContent className="p-4 flex items-center gap-3">
        <Icon className="h-8 w-8 opacity-70" />
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const [projects, setProjects] = useState<ProjectWithStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");

  const fetchProjects = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await fetch("/api/projects");
      if (res.ok) setProjects(await res.json());
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
    const id = setInterval(() => fetchProjects(true), 15_000);
    return () => clearInterval(id);
  }, [fetchProjects]);

  const filtered = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase()) ||
      p.path.toLowerCase().includes(search.toLowerCase())
  );

  const running = projects.filter((p) => p.status === "running").length;
  const stopped = projects.filter((p) => p.status === "stopped").length;
  const errors = projects.filter((p) => p.status === "error" || p.status === "partial").length;

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-20 animate-pulse rounded-[var(--radius-lg)] bg-muted" />)}
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="h-56 animate-pulse rounded-[var(--radius-lg)] bg-muted" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Projects</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{projects.length} project{projects.length !== 1 ? "s" : ""} total</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => fetchProjects(true)} disabled={refreshing}>
            <RefreshCw className={cn("h-3.5 w-3.5", refreshing && "animate-spin")} />
            Refresh
          </Button>
          <Link href="/projects/new">
            <Button size="sm">
              <Plus className="h-3.5 w-3.5" />
              New Project
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard icon={Server} label="Total" value={projects.length} color="border-l-muted-foreground" />
        <StatCard icon={Activity} label="Running" value={running} color="border-l-success" />
        <StatCard icon={CheckCircle2} label="Stopped" value={stopped} color="border-l-muted-foreground" />
        <StatCard icon={errors > 0 ? XCircle : AlertCircle} label="Issues" value={errors} color={errors > 0 ? "border-l-destructive" : "border-l-muted-foreground"} />
      </div>

      {/* Search */}
      {projects.length > 0 && (
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search projects…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      )}

      {/* Grid */}
      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
            <Server className="h-8 w-8 text-muted-foreground" />
          </div>
          <div>
            <p className="text-lg font-semibold">No projects yet</p>
            <p className="text-sm text-muted-foreground mt-1">Add your first Docker project to get started</p>
          </div>
          <Link href="/projects/new">
            <Button>
              <Plus className="h-4 w-4" />
              Create First Project
            </Button>
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <p className="text-center text-muted-foreground py-12">No projects match your search</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} onRefresh={() => fetchProjects(true)} />
          ))}
        </div>
      )}
    </div>
  );
}
