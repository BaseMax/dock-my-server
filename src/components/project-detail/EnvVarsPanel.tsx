"use client";
import { useState, useEffect, useCallback } from "react";
import { Plus, Trash2, Eye, EyeOff, Key, ShieldCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { envVarsApi } from "@/services/env-vars";
import type { EnvVarItem } from "@/types";

interface EnvVarsPanelProps {
  projectId: string;
}

export function EnvVarsPanel({ projectId }: EnvVarsPanelProps) {
  const [vars, setVars] = useState<EnvVarItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");
  const [showValue, setShowValue] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadVars = useCallback(async () => {
    setLoading(true);
    try {
      const data = await envVarsApi.list(projectId);
      setVars(data);
    } catch {
      toast.error("Failed to load environment variables");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => { loadVars(); }, [loadVars]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const key = newKey.trim().toUpperCase();
    if (!key || !newValue) { toast.error("Key and value are required"); return; }
    if (!/^[A-Z0-9_]+$/.test(key)) { toast.error("Key must be uppercase letters, digits, or underscores"); return; }
    setSaving(true);
    try {
      await envVarsApi.upsert(projectId, key, newValue);
      toast.success(`${vars.some((v) => v.key === key) ? "Updated" : "Added"} ${key}`);
      setNewKey("");
      setNewValue("");
      await loadVars();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await envVarsApi.delete(projectId, deleteTarget);
      toast.success(`Deleted ${deleteTarget}`);
      await loadVars();
    } catch {
      toast.error("Failed to delete variable");
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  return (
    <>
      <div className="space-y-4">
        {/* Info */}
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="pt-4 pb-3">
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-foreground">Encrypted at rest (AES-256-GCM)</p>
                <p className="text-muted-foreground text-xs mt-0.5">
                  Values are never exposed via API. They are injected directly into Docker Compose processes at runtime.
                  Use <code className="bg-muted px-1 rounded">{"${VAR_NAME}"}</code> in your compose files to reference them.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Add form */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Key className="h-4 w-4" /> Add / Update Variable
            </CardTitle>
            <CardDescription className="text-xs">
              Existing keys will be overwritten. Values are encrypted before storage.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAdd} className="flex items-end gap-2 flex-wrap">
              <div className="space-y-1.5 flex-1 min-w-[140px]">
                <Label className="text-xs">Key</Label>
                <Input
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, "_"))}
                  placeholder="MY_SECRET_KEY"
                  className="font-mono text-sm"
                  disabled={saving}
                />
              </div>
              <div className="space-y-1.5 flex-[2] min-w-[200px]">
                <Label className="text-xs">Value</Label>
                <div className="relative">
                  <Input
                    type={showValue ? "text" : "password"}
                    value={newValue}
                    onChange={(e) => setNewValue(e.target.value)}
                    placeholder="secret-value"
                    className="pr-9 font-mono text-sm"
                    disabled={saving}
                  />
                  <button
                    type="button"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    onClick={() => setShowValue((v) => !v)}
                  >
                    {showValue ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <Button type="submit" disabled={saving || !newKey || !newValue} className="gap-1.5">
                {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                {vars.some((v) => v.key === newKey.trim().toUpperCase()) ? "Update" : "Add"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Current vars list */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Stored Variables ({vars.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {loading && (
              <div className="flex items-center justify-center py-8 text-muted-foreground gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />Loading…
              </div>
            )}
            {!loading && vars.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-8">No environment variables stored yet.</p>
            )}
            {!loading && vars.length > 0 && (
              <div className="divide-y divide-border">
                {vars.map((v) => (
                  <div key={v.id} className="flex items-center justify-between gap-4 py-2.5">
                    <code className="text-sm font-bold font-mono">{v.key}</code>
                    <div className="flex items-center gap-3">
                      <code className="text-xs text-muted-foreground font-mono tracking-widest">{v.masked}</code>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10 h-7 w-7"
                        onClick={() => setDeleteTarget(v.key)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => { if (!o) setDeleteTarget(null); }}
        title={`Delete ${deleteTarget}?`}
        description="This environment variable will be permanently removed and will no longer be injected at runtime."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={handleDelete}
        loading={deleting}
      />
    </>
  );
}
