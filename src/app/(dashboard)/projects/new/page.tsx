"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, Upload, GitBranch, HardDrive, Loader2,
  FolderOpen, FileArchive, Info
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function NewProjectPage() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [projectType, setProjectType] = useState("compose");
  const [composeFile, setComposeFile] = useState("docker-compose.yml");
  const [dockerfilePath, setDockerfilePath] = useState("Dockerfile");

  const [gitUrl, setGitUrl] = useState("");
  const [localPath, setLocalPath] = useState("");

  function handleFileDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file?.name.endsWith(".zip")) setSelectedFile(file);
    else toast.error("Only .zip files are supported");
  }

  async function submitZip() {
    if (!selectedFile) { toast.error("Please select a ZIP file"); return; }
    if (!name.trim()) { toast.error("Project name is required"); return; }
    const form = new FormData();
    form.append("name", name.trim());
    form.append("description", description.trim());
    form.append("projectType", projectType);
    form.append("composeFile", composeFile);
    form.append("dockerfilePath", dockerfilePath);
    form.append("file", selectedFile);
    const res = await fetch("/api/projects", { method: "POST", body: form });
    return res;
  }

  async function submitJson(sourceType: "git" | "local") {
    if (!name.trim()) { toast.error("Project name is required"); return null; }
    if (sourceType === "git" && !gitUrl.trim()) { toast.error("Git URL is required"); return null; }
    if (sourceType === "local" && !localPath.trim()) { toast.error("Local path is required"); return null; }
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: name.trim(),
        description: description.trim() || undefined,
        sourceType,
        gitUrl: sourceType === "git" ? gitUrl.trim() : undefined,
        path: sourceType === "local" ? localPath.trim() : undefined,
        projectType,
        composeFile,
        dockerfilePath,
      }),
    });
    return res;
  }

  async function handleSubmit(e: React.FormEvent, sourceType: string) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = sourceType === "zip"
        ? await submitZip()
        : await submitJson(sourceType as "git" | "local");

      if (!res) return;

      const data = await res.json();
      if (res.ok) {
        toast.success(`"${data.name}" created successfully!`);
        router.push(`/projects/${data.id}`);
      } else {
        toast.error(data.error ?? "Failed to create project");
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const CommonFields = () => (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="name">Project Name <span className="text-destructive">*</span></Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="My Awesome App"
          required
          disabled={loading}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional description…"
          rows={2}
          disabled={loading}
        />
      </div>
      <Separator />
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Project Type</Label>
          <Select value={projectType} onValueChange={setProjectType} disabled={loading}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="compose">🐙 Docker Compose</SelectItem>
              <SelectItem value="dockerfile">🐳 Dockerfile</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cf">{projectType === "compose" ? "Compose file" : "Dockerfile path"}</Label>
          <Input
            id="cf"
            value={projectType === "compose" ? composeFile : dockerfilePath}
            onChange={(e) => projectType === "compose" ? setComposeFile(e.target.value) : setDockerfilePath(e.target.value)}
            placeholder={projectType === "compose" ? "docker-compose.yml" : "Dockerfile"}
            disabled={loading}
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto">
      {/* Back link */}
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="h-4 w-4" />
        Back to Projects
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>New Project</CardTitle>
          <CardDescription>Add a Docker project by uploading an archive, cloning from Git, or pointing to a local path.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="zip">
            <TabsList className="w-full grid grid-cols-3 mb-6">
              <TabsTrigger value="zip" className="gap-1.5">
                <FileArchive className="h-3.5 w-3.5" />
                ZIP Upload
              </TabsTrigger>
              <TabsTrigger value="git" className="gap-1.5">
                <GitBranch className="h-3.5 w-3.5" />
                Git Clone
              </TabsTrigger>
              <TabsTrigger value="local" className="gap-1.5">
                <HardDrive className="h-3.5 w-3.5" />
                Local Path
              </TabsTrigger>
            </TabsList>

            {/* ── ZIP ── */}
            <TabsContent value="zip">
              <form onSubmit={(e) => handleSubmit(e, "zip")} className="space-y-5">
                <CommonFields />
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
                    Your zip can contain a Dockerfile, docker-compose.yml and any supporting files (php.ini, etc.)
                  </p>
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  {loading ? "Creating project…" : "Create from ZIP"}
                </Button>
              </form>
            </TabsContent>

            {/* ── Git ── */}
            <TabsContent value="git">
              <form onSubmit={(e) => handleSubmit(e, "git")} className="space-y-5">
                <CommonFields />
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
            </TabsContent>

            {/* ── Local ── */}
            <TabsContent value="local">
              <form onSubmit={(e) => handleSubmit(e, "local")} className="space-y-5">
                <CommonFields />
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
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
