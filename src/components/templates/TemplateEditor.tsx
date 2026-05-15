"use client";
import { useState } from "react";
import { Plus, Trash2, File, Variable, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import type { UpsertTemplateInput } from "@/types";

export interface TemplateEditorState {
  name: string;
  description: string;
  projectType: "compose" | "dockerfile";
  files: Array<{ path: string; content: string }>;
  variables: Array<{
    key: string;
    description: string;
    defaultValue: string;
    required: boolean;
    isEnvVar: boolean;
  }>;
}

interface TemplateEditorProps {
  initial?: TemplateEditorState;
  loading: boolean;
  onSubmit: (data: UpsertTemplateInput) => void;
}

const defaultState: TemplateEditorState = {
  name: "",
  description: "",
  projectType: "compose",
  files: [{ path: "docker-compose.yml", content: "version: '3.8'\nservices:\n  app:\n    image: {{IMAGE}}\n    ports:\n      - '{{PORT}}:{{PORT}}'\n" }],
  variables: [
    { key: "IMAGE", description: "Docker image name", defaultValue: "nginx:latest", required: true, isEnvVar: false },
    { key: "PORT", description: "Published port", defaultValue: "80", required: true, isEnvVar: false },
  ],
};

export function TemplateEditor({ initial, loading, onSubmit }: TemplateEditorProps) {
  const [state, setState] = useState<TemplateEditorState>(initial ?? defaultState);
  const [activeFile, setActiveFile] = useState(0);

  function setField<K extends keyof TemplateEditorState>(k: K, v: TemplateEditorState[K]) {
    setState((s) => ({ ...s, [k]: v }));
  }

  // ─── Files ──────────────────────────────────────────────────────────────────
  function addFile() {
    setState((s) => ({ ...s, files: [...s.files, { path: "new-file.txt", content: "" }] }));
    setActiveFile(state.files.length);
  }
  function removeFile(i: number) {
    setState((s) => ({ ...s, files: s.files.filter((_, idx) => idx !== i) }));
    setActiveFile((prev) => Math.max(0, prev > i ? prev - 1 : prev));
  }
  function updateFile(i: number, k: "path" | "content", v: string) {
    setState((s) => ({ ...s, files: s.files.map((f, idx) => idx === i ? { ...f, [k]: v } : f) }));
  }

  // ─── Variables ──────────────────────────────────────────────────────────────
  function addVar() {
    setState((s) => ({
      ...s,
      variables: [...s.variables, { key: "NEW_VAR", description: "", defaultValue: "", required: false, isEnvVar: true }],
    }));
  }
  function removeVar(i: number) {
    setState((s) => ({ ...s, variables: s.variables.filter((_, idx) => idx !== i) }));
  }
  function updateVar<K extends keyof TemplateEditorState["variables"][number]>(
    i: number, k: K, v: TemplateEditorState["variables"][number][K]
  ) {
    setState((s) => ({ ...s, variables: s.variables.map((va, idx) => idx === i ? { ...va, [k]: v } : va) }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onSubmit({
      name: state.name.trim(),
      description: state.description.trim() || undefined,
      projectType: state.projectType,
      files: state.files,
      variables: state.variables.map((v) => ({
        ...v,
        description: v.description || undefined,
        defaultValue: v.defaultValue || undefined,
      })),
    });
  }

  // ─── Render ─────────────────────────────────────────────────────────────────
  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic info */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Template Info</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <Label>Name <span className="text-destructive">*</span></Label>
              <Input
                value={state.name} onChange={(e) => setField("name", e.target.value)}
                placeholder="My App Template" required disabled={loading}
              />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Description</Label>
              <Textarea
                value={state.description} onChange={(e) => setField("description", e.target.value)}
                rows={2} placeholder="What this template is for…" disabled={loading}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Project Type</Label>
              <Select
                value={state.projectType}
                onValueChange={(v) => setField("projectType", v as "compose" | "dockerfile")}
                disabled={loading}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="compose">🐙 Docker Compose</SelectItem>
                  <SelectItem value="dockerfile">🐳 Dockerfile</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Files editor */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <File className="h-4 w-4" /> Files
              <span className="text-xs font-normal text-muted-foreground">
                Use <code className="bg-muted px-1 rounded">{"{{VAR_NAME}}"}</code> for substitution
              </span>
            </CardTitle>
            <Button type="button" variant="secondary" size="sm" onClick={addFile} disabled={loading}>
              <Plus className="h-3.5 w-3.5 mr-1" /> Add File
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs
            value={String(activeFile)}
            onValueChange={(v) => setActiveFile(Number(v))}
            className="space-y-3"
          >
            <div className="flex items-center gap-1 flex-wrap">
              <TabsList className="h-auto flex-wrap">
                {state.files.map((f, i) => (
                  <TabsTrigger key={i} value={String(i)} className="text-xs gap-1 group">
                    {f.path || "unnamed"}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
            {state.files.map((f, i) => (
              <TabsContent key={i} value={String(i)} className="space-y-2">
                <div className="flex items-center gap-2">
                  <Input
                    value={f.path}
                    onChange={(e) => updateFile(i, "path", e.target.value)}
                    placeholder="docker-compose.yml"
                    className="font-mono text-sm"
                    disabled={loading}
                  />
                  {state.files.length > 1 && (
                    <Button
                      type="button" variant="ghost" size="icon-sm"
                      className="text-destructive hover:text-destructive shrink-0"
                      onClick={() => removeFile(i)} disabled={loading}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
                <Textarea
                  value={f.content}
                  onChange={(e) => updateFile(i, "content", e.target.value)}
                  className="font-mono text-xs min-h-[280px]"
                  placeholder={`# File content with {{VARIABLE}} placeholders`}
                  disabled={loading}
                />
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {/* Variables */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Variable className="h-4 w-4" /> Variables
            </CardTitle>
            <Button type="button" variant="secondary" size="sm" onClick={addVar} disabled={loading}>
              <Plus className="h-3.5 w-3.5 mr-1" /> Add Variable
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {state.variables.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No variables yet. Add one to use <code className="bg-muted px-1 rounded">{"{{VAR}}"}</code> in files.
            </p>
          )}
          {state.variables.map((v, i) => (
            <div key={i} className="border border-border rounded-[var(--radius-md)] p-3 space-y-3">
              <div className="flex items-center gap-2">
                <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />
                <Input
                  value={v.key}
                  onChange={(e) => updateVar(i, "key", e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, "_"))}
                  placeholder="VAR_NAME"
                  className="font-mono text-sm font-bold"
                  disabled={loading}
                />
                <Button
                  type="button" variant="ghost" size="icon-sm"
                  className="text-destructive hover:text-destructive shrink-0"
                  onClick={() => removeVar(i)} disabled={loading}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2 pl-6">
                <div className="space-y-1">
                  <Label className="text-xs">Description</Label>
                  <Input
                    value={v.description}
                    onChange={(e) => updateVar(i, "description", e.target.value)}
                    placeholder="What this variable does"
                    className="text-sm" disabled={loading}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Default value</Label>
                  <Input
                    value={v.defaultValue}
                    onChange={(e) => updateVar(i, "defaultValue", e.target.value)}
                    placeholder="(leave empty if none)"
                    className="text-sm" disabled={loading}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={v.required}
                    onCheckedChange={(c) => updateVar(i, "required", c)}
                    disabled={loading}
                    id={`req-${i}`}
                  />
                  <Label htmlFor={`req-${i}`} className="text-xs cursor-pointer">Required</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={v.isEnvVar}
                    onCheckedChange={(c) => updateVar(i, "isEnvVar", c)}
                    disabled={loading}
                    id={`env-${i}`}
                  />
                  <Label htmlFor={`env-${i}`} className="text-xs cursor-pointer">
                    Store as project env var
                  </Label>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Separator />
      <div className="flex justify-end">
        <Button type="submit" disabled={loading || !state.name.trim() || state.files.length === 0}>
          {loading ? "Saving…" : "Save Template"}
        </Button>
      </div>
    </form>
  );
}
