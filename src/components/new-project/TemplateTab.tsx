"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LayoutTemplate, Variable, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTemplates } from "@/hooks/use-templates";
import { projectsApi } from "@/services/projects";
import { toast } from "sonner";
import type { TemplateListItem, TemplateVariable } from "@/types";
import { templatesApi } from "@/services/templates";

interface TemplateTabProps {
  loading: boolean;
  onCreated?: () => void;
}

export function TemplateTab({ loading: externalLoading, onCreated }: TemplateTabProps) {
  const router = useRouter();
  const { templates, loading: templatesLoading } = useTemplates();
  const [selectedId, setSelectedId] = useState<string>("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [vars, setVars] = useState<Record<string, string>>({});
  const [templateVars, setTemplateVars] = useState<TemplateVariable[]>([]);
  const [templateType, setTemplateType] = useState<"compose" | "dockerfile">("compose");
  const [submitting, setSubmitting] = useState(false);

  async function handleSelectTemplate(id: string) {
    setSelectedId(id);
    if (!id) { setTemplateVars([]); return; }
    try {
      const t = await templatesApi.get(id);
      setTemplateVars(t.variables);
      setTemplateType(t.projectType);
      const defaults: Record<string, string> = {};
      for (const v of t.variables) {
        defaults[v.key] = v.defaultValue ?? "";
      }
      setVars(defaults);
    } catch {
      toast.error("Failed to load template details");
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId) { toast.error("Select a template"); return; }
    if (!name.trim()) { toast.error("Project name is required"); return; }
    const required = templateVars.filter((v) => v.required && !vars[v.key]?.trim());
    if (required.length) {
      toast.error(`Required variables missing: ${required.map((v) => v.key).join(", ")}`);
      return;
    }
    setSubmitting(true);
    try {
      const project = await projectsApi.create({
        name: name.trim(),
        description: description.trim() || undefined,
        sourceType: "template",
        projectType: templateType,
        templateId: selectedId,
        variableValues: vars,
      });
      toast.success(`Project "${project.name}" created from template`);
      if (onCreated) onCreated();
      else router.push(`/projects/${project.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to create project");
    } finally {
      setSubmitting(false);
    }
  }

  const loading = externalLoading || submitting;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Template selector */}
      <div className="space-y-1.5">
        <Label>Template <span className="text-destructive">*</span></Label>
        {templatesLoading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />Loading templates…
          </div>
        ) : templates.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-6 text-center text-sm text-muted-foreground">
              <LayoutTemplate className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
              No templates available.{" "}
              <button
                type="button"
                onClick={() => router.push("/templates/new")}
                className="text-primary hover:underline underline-offset-2"
              >
                Create one first.
              </button>
            </CardContent>
          </Card>
        ) : (
          <Select value={selectedId} onValueChange={handleSelectTemplate} disabled={loading}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a template…" />
            </SelectTrigger>
            <SelectContent>
              {templates.map((t: TemplateListItem) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.projectType === "compose" ? "🐙" : "🐳"} {t.name}
                  {t.description ? ` — ${t.description}` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {selectedId && (
        <>
          <Separator />
          {/* Project info */}
          <div className="space-y-1.5">
            <Label>Project Name <span className="text-destructive">*</span></Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} required disabled={loading} placeholder="My App" />
          </div>
          <div className="space-y-1.5">
            <Label>Description</Label>
            <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} disabled={loading} />
          </div>

          {/* Variables */}
          {templateVars.length > 0 && (
            <>
              <Separator />
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Variable className="h-4 w-4 text-muted-foreground" />
                  <Label className="text-sm font-semibold">Template Variables</Label>
                  <span className="text-xs text-muted-foreground">Values are encrypted and stored securely</span>
                </div>
                {templateVars.map((v) => (
                  <Card key={v.key} className="border-border/60">
                    <CardHeader className="py-2 px-3">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-sm font-mono">{v.key}</CardTitle>
                        {v.required && <span className="text-xs text-destructive">required</span>}
                        {v.isEnvVar && <span className="text-xs bg-primary/10 text-primary px-1.5 rounded">env var</span>}
                      </div>
                      {v.description && <CardDescription className="text-xs">{v.description}</CardDescription>}
                    </CardHeader>
                    <CardContent className="py-2 px-3">
                      <Input
                        value={vars[v.key] ?? ""}
                        onChange={(e) => setVars((prev) => ({ ...prev, [v.key]: e.target.value }))}
                        placeholder={v.defaultValue ? `Default: ${v.defaultValue}` : "Enter value…"}
                        className="font-mono text-sm"
                        disabled={loading}
                      />
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}

          <Separator />
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? <><Loader2 className="h-3.5 w-3.5 mr-2 animate-spin" />Creating…</> : "Create from Template"}
          </Button>
        </>
      )}
    </form>
  );
}
