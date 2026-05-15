"use client";
import { Activity, AlertCircle, CheckCircle2, Server, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ProjectListItem } from "@/services/projects";

interface StatsBarProps {
  projects: ProjectListItem[];
}

function StatCard({ icon: Icon, label, value, color }: {
  icon: React.ElementType;
  label: string;
  value: number;
  color: string;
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

export function StatsBar({ projects }: StatsBarProps) {
  const running = projects.filter((p) => p.status === "running").length;
  const stopped = projects.filter((p) => p.status === "stopped").length;
  const errors = projects.filter((p) => p.status === "error" || p.status === "partial").length;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <StatCard icon={Server} label="Total" value={projects.length} color="border-l-muted-foreground" />
      <StatCard icon={Activity} label="Running" value={running} color="border-l-success" />
      <StatCard icon={CheckCircle2} label="Stopped" value={stopped} color="border-l-muted-foreground" />
      <StatCard
        icon={errors > 0 ? XCircle : AlertCircle}
        label="Issues"
        value={errors}
        color={errors > 0 ? "border-l-destructive" : "border-l-muted-foreground"}
      />
    </div>
  );
}
