"use client";
import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, RefreshCw, Server, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TemplateEditor } from "@/components/templates/TemplateEditor";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { useTemplate } from "@/hooks/use-template";
import { templatesApi } from "@/services/templates";
import type { UpsertTemplateInput } from "@/types";

export default function TemplateDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { template, loading, refresh } = useTemplate(id);
  const [saving, setSaving] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleSave(data: UpsertTemplateInput) {
    setSaving(true);
    try {
      await templatesApi.update(id, data);
      toast.success("Template saved");
      refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to save template");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await templatesApi.delete(id);
      toast.success("Template deleted");
      router.push("/templates");
    } catch {
      toast.error("Failed to delete template");
      setDeleting(false);
      setDeleteOpen(false);
    }
  }

  if (loading || !template) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="h-8 w-64 animate-pulse rounded bg-muted" />
        <div className="h-96 animate-pulse rounded-[var(--radius-lg)] bg-muted" />
      </div>
    );
  }

  const initialState = {
    name: template.name,
    description: template.description ?? "",
    projectType: template.projectType,
    files: template.files.map((f) => ({ path: f.path, content: f.content })),
    variables: template.variables.map((v) => ({
      key: v.key,
      description: v.description ?? "",
      defaultValue: v.defaultValue ?? "",
      required: v.required,
      isEnvVar: v.isEnvVar,
    })),
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link href="/templates" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" />
          Back to Templates
        </Link>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={refresh} className="gap-1.5">
            <RefreshCw className="h-3.5 w-3.5" />Refresh
          </Button>
          <Button variant="destructive" size="sm" onClick={() => setDeleteOpen(true)} className="gap-1.5">
            <Trash2 className="h-3.5 w-3.5" />Delete
          </Button>
        </div>
      </div>

      {/* Projects using this template */}
      {template._count && template._count.projects > 0 && (
        <Card className="border-warning/40 bg-warning/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Server className="h-4 w-4 text-warning" />
              {template._count.projects} project{template._count.projects !== 1 ? "s" : ""} use this template
            </CardTitle>
            <CardDescription className="text-xs">
              Changes to variables or file content here won&apos;t automatically propagate to existing projects.
              Use the &quot;Sync from Template&quot; button on each project&apos;s settings to re-apply.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Edit Template</CardTitle>
          <CardDescription>
            Update files and variables. Use <code className="bg-muted px-1 rounded text-xs">{"{{VAR_NAME}}"}</code> placeholders in file contents.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TemplateEditor initial={initialState} loading={saving} onSubmit={handleSave} />
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete "${template.name}"?`}
        description="Existing projects created from this template will not be affected, but this template will be removed."
        confirmLabel="Yes, Delete"
        variant="destructive"
        onConfirm={handleDelete}
        loading={deleting}
      />
    </div>
  );
}
