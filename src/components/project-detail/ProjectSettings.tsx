"use client";
import { useState, useEffect } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { projectsApi } from "@/services/projects";
import type { ProjectDetail } from "@/types";

interface ProjectSettingsProps {
  project: ProjectDetail;
  onSaved: () => void;
  onDeleteClick: () => void;
}

export function ProjectSettings({ project, onSaved, onDeleteClick }: ProjectSettingsProps) {
  const [name, setName] = useState(project.name);
  const [description, setDescription] = useState(project.description ?? "");
  const [composeFile, setComposeFile] = useState(project.composeFile);
  const [dockerfilePath, setDockerfilePath] = useState(project.dockerfilePath);
  const [projectType, setProjectType] = useState<string>(project.projectType);
  const [saving, setSaving] = useState(false);

  // Sync if project identity changes (e.g. navigated to different project)
  useEffect(() => {
    setName(project.name);
    setDescription(project.description ?? "");
    setComposeFile(project.composeFile);
    setDockerfilePath(project.dockerfilePath);
    setProjectType(project.projectType);
  }, [project.id]); // eslint-disable-line react-hooks/exhaustive-deps

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await projectsApi.update(project.id, {
        name: name.trim(),
        description: description.trim() || undefined,
        composeFile,
        dockerfilePath,
        projectType: projectType as "compose" | "dockerfile",
      });
      toast.success("Settings saved");
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Project Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSave} className="space-y-4 max-w-lg">
          <div className="space-y-1.5">
            <Label>Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} required disabled={saving} />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} disabled={saving} />
          </div>
          <Separator />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Project Type</Label>
              <Select value={projectType} onValueChange={setProjectType} disabled={saving}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="compose">🐙 Docker Compose</SelectItem>
                  <SelectItem value="dockerfile">🐳 Dockerfile</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>{projectType === "compose" ? "Compose file" : "Dockerfile path"}</Label>
              <Input
                value={projectType === "compose" ? composeFile : dockerfilePath}
                onChange={(e) =>
                  projectType === "compose" ? setComposeFile(e.target.value) : setDockerfilePath(e.target.value)
                }
                disabled={saving}
              />
            </div>
          </div>
          <Button type="submit" disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {saving ? "Saving…" : "Save Changes"}
          </Button>
        </form>

        <Separator className="my-6" />

        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-destructive">Danger Zone</h3>
          <p className="text-xs text-muted-foreground">
            Deleting this project will remove it from the dashboard. For ZIP/Git sources, the project files will also be deleted.
          </p>
          <Button variant="destructive" size="sm" onClick={onDeleteClick}>
            <Trash2 className="h-4 w-4" />
            Delete Project
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
