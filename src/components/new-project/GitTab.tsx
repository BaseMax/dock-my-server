"use client";
import { GitBranch, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { CommonFields } from "./CommonFields";
import type { ProjectFormState } from "@/hooks/use-create-project";

interface GitTabProps {
  form: ProjectFormState;
  loading: boolean;
  gitUrl: string;
  setGitUrl: (v: string) => void;
  setField: (field: keyof ProjectFormState, value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function GitTab({ form, loading, gitUrl, setGitUrl, setField, onSubmit }: GitTabProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <CommonFields form={form} loading={loading} setField={setField} />
      <Separator />
      <div className="space-y-1.5">
        <Label htmlFor="gitUrl">Git Repository URL <span className="text-destructive">*</span></Label>
        <Input
          id="gitUrl"
          type="url"
          value={gitUrl}
          onChange={(e) => setGitUrl(e.target.value)}
          placeholder="https://github.com/user/repo.git"
          required
          disabled={loading}
        />
        <p className="text-xs text-muted-foreground">
          HTTPS URLs only. Private repos require SSH keys configured on the server.
        </p>
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <GitBranch className="h-4 w-4" />}
        {loading ? "Cloning repository…" : "Clone & Create"}
      </Button>
    </form>
  );
}
