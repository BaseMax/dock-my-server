"use client";
import { FolderOpen, HardDrive, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { CommonFields } from "./CommonFields";
import type { ProjectFormState } from "@/hooks/use-create-project";

interface LocalTabProps {
  form: ProjectFormState;
  loading: boolean;
  localPath: string;
  setLocalPath: (v: string) => void;
  setField: (field: keyof ProjectFormState, value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function LocalTab({ form, loading, localPath, setLocalPath, setField, onSubmit }: LocalTabProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <CommonFields form={form} loading={loading} setField={setField} />
      <Separator />
      <div className="space-y-1.5">
        <Label htmlFor="localPath">Server Path <span className="text-destructive">*</span></Label>
        <div className="relative">
          <FolderOpen className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            id="localPath"
            value={localPath}
            onChange={(e) => setLocalPath(e.target.value)}
            placeholder="/var/projects/my-app"
            required
            disabled={loading}
            className="pl-9 font-mono text-sm"
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Absolute path to an existing directory on this server containing your Docker files.
        </p>
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <HardDrive className="h-4 w-4" />}
        {loading ? "Creating project…" : "Link Local Project"}
      </Button>
    </form>
  );
}
