"use client";
import Link from "next/link";
import { Plus, Server } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProjectCard } from "@/components/project-card";
import type { ProjectListItem } from "@/services/projects";

interface ProjectsGridProps {
  projects: ProjectListItem[];
  search: string;
  onRefresh: () => void;
}

export function ProjectsGrid({ projects, search, onRefresh }: ProjectsGridProps) {
  const filtered = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.description ?? "").toLowerCase().includes(search.toLowerCase()) ||
      p.path.toLowerCase().includes(search.toLowerCase())
  );

  if (projects.length === 0) {
    return (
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
    );
  }

  if (filtered.length === 0) {
    return <p className="text-center text-muted-foreground py-12">No projects match your search</p>;
  }

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {filtered.map((project) => (
        <ProjectCard key={project.id} project={project} onRefresh={onRefresh} />
      ))}
    </div>
  );
}
