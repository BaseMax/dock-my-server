"use client";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { LayoutTemplate, Files, Variable, Server, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { templatesApi } from "@/services/templates";
import { toast } from "sonner";
import { useState } from "react";
import type { TemplateListItem } from "@/types";

interface TemplateCardProps {
  template: TemplateListItem;
  onDeleted: () => void;
}

export function TemplateCard({ template, onDeleted }: TemplateCardProps) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    setDeleting(true);
    try {
      await templatesApi.delete(template.id);
      toast.success(`Template "${template.name}" deleted`);
      onDeleted();
    } catch {
      toast.error("Failed to delete template");
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  }

  return (
    <>
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="shrink-0 flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                <LayoutTemplate className="h-4 w-4 text-primary" />
              </div>
              <CardTitle className="text-base truncate">{template.name}</CardTitle>
            </div>
            <Badge variant="secondary" className="shrink-0 text-xs capitalize">
              {template.projectType === "compose" ? "🐙 Compose" : "🐳 Dockerfile"}
            </Badge>
          </div>
          {template.description && (
            <CardDescription className="line-clamp-2 mt-1">{template.description}</CardDescription>
          )}
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
            <span className="flex items-center gap-1">
              <Files className="h-3 w-3" />{template._count.files} file{template._count.files !== 1 ? "s" : ""}
            </span>
            <span className="flex items-center gap-1">
              <Variable className="h-3 w-3" />{template._count.variables} variable{template._count.variables !== 1 ? "s" : ""}
            </span>
            <span className="flex items-center gap-1">
              <Server className="h-3 w-3" />{template._count.projects} project{template._count.projects !== 1 ? "s" : ""}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(template.updatedAt), { addSuffix: true })}
            </span>
            <div className="flex items-center gap-1">
              <Link href={`/templates/${template.id}`}>
                <Button variant="secondary" size="sm">Edit</Button>
              </Link>
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete "${template.name}"?`}
        description="This template will be removed. Existing projects created from it will not be affected."
        confirmLabel="Yes, Delete"
        variant="destructive"
        onConfirm={handleDelete}
        loading={deleting}
      />
    </>
  );
}
