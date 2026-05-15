import type { ContainerStatus } from "@/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface StatusBadgeProps {
  status: ContainerStatus | string;
  animated?: boolean;
  className?: string;
}

const statusConfig: Record<string, { label: string; variant: "success" | "destructive" | "warning" | "muted" | "default"; dot: string }> = {
  running: { label: "Running", variant: "success", dot: "bg-green-400" },
  stopped: { label: "Stopped", variant: "muted", dot: "bg-slate-500" },
  partial: { label: "Partial", variant: "warning", dot: "bg-yellow-400" },
  error: { label: "Error", variant: "destructive", dot: "bg-red-500" },
  unknown: { label: "Unknown", variant: "muted", dot: "bg-slate-600" },
  building: { label: "Building", variant: "default", dot: "bg-violet-400" },
};

export function StatusBadge({ status, animated = true, className }: StatusBadgeProps) {
  const config = statusConfig[status] ?? statusConfig.unknown;

  return (
    <Badge variant={config.variant} className={cn("gap-1.5", className)}>
      <span
        className={cn(
          "inline-block h-1.5 w-1.5 rounded-full",
          config.dot,
          animated && status === "running" && "animate-pulse"
        )}
      />
      {config.label}
    </Badge>
  );
}
