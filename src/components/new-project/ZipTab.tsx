"use client";
import { Upload, FileArchive, Info, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { CommonFields } from "./CommonFields";
import { cn } from "@/lib/utils";
import type { ProjectFormState } from "@/hooks/use-create-project";

interface ZipTabProps {
  form: ProjectFormState;
  loading: boolean;
  dragOver: boolean;
  selectedFile: File | null;
  fileRef: React.RefObject<HTMLInputElement | null>;
  setField: (field: keyof ProjectFormState, value: string) => void;
  setDragOver: (v: boolean) => void;
  setSelectedFile: (f: File | null) => void;
  handleFileDrop: (e: React.DragEvent) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function ZipTab({
  form, loading, dragOver, selectedFile, fileRef,
  setField, setDragOver, setSelectedFile, handleFileDrop, onSubmit,
}: ZipTabProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <CommonFields form={form} loading={loading} setField={setField} />
      <Separator />
      <div className="space-y-1.5">
        <Label>Archive File <span className="text-destructive">*</span></Label>
        <div
          className={cn(
            "border-2 border-dashed rounded-[var(--radius-md)] p-8 text-center cursor-pointer transition-colors",
            dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50",
            selectedFile && "border-success bg-success/5"
          )}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleFileDrop}
          onClick={() => fileRef.current?.click()}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".zip"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) setSelectedFile(f);
            }}
          />
          {selectedFile ? (
            <div className="space-y-1">
              <FileArchive className="h-8 w-8 mx-auto text-success" />
              <p className="text-sm font-medium text-success">{selectedFile.name}</p>
              <p className="text-xs text-muted-foreground">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB · Click to change
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Drop your <strong>.zip</strong> file here, or click to browse
              </p>
              <p className="text-xs text-muted-foreground">Max 150 MB</p>
            </div>
          )}
        </div>
        <p className="text-xs text-muted-foreground flex items-center gap-1">
          <Info className="h-3 w-3" />
          Your zip can contain a Dockerfile, docker-compose.yml and any supporting files.
        </p>
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
        {loading ? "Creating project…" : "Create from ZIP"}
      </Button>
    </form>
  );
}
