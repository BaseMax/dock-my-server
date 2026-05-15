"use client";
import { StatusBadge } from "@/components/status-badge";
import type { ContainerInfo, ContainerStatus } from "@/types";

interface ContainerCardProps {
  container: ContainerInfo;
}

export function ContainerCard({ container: c }: ContainerCardProps) {
  return (
    <div className="rounded-[var(--radius-md)] border border-border p-3 space-y-2">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="font-medium text-sm">{c.name}</span>
        <StatusBadge status={c.state as ContainerStatus} />
      </div>
      <div className="text-xs text-muted-foreground space-y-1">
        <p className="font-mono">Image: {c.image}</p>
        <p className="font-mono">ID: {c.id}</p>
        {c.ports.length > 0 && <p>Ports: {c.ports.join(", ")}</p>}
        <p>Status: {c.status}</p>
      </div>
    </div>
  );
}
