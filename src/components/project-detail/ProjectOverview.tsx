"use client";
import { Box, Clock, FolderOpen } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ContainerCard } from "./ContainerCard";
import type { ProjectDetail } from "@/types";

interface ProjectOverviewProps {
  project: ProjectDetail;
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={`text-sm break-all mt-0.5 ${mono ? "font-mono text-xs" : ""}`}>{value}</p>
    </div>
  );
}

export function ProjectOverview({ project }: ProjectOverviewProps) {
  return (
    <div className="space-y-4">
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
              <ContainerCard key={c.id} container={c} />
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
    </div>
  );
}
