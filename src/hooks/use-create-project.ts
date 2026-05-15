"use client";
import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { projectsApi } from "@/services/projects";

export interface ProjectFormState {
  name: string;
  description: string;
  projectType: "compose" | "dockerfile";
  composeFile: string;
  dockerfilePath: string;
}

const defaultForm: ProjectFormState = {
  name: "",
  description: "",
  projectType: "compose",
  composeFile: "docker-compose.yml",
  dockerfilePath: "Dockerfile",
};

export function useCreateProject() {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [form, setFormState] = useState<ProjectFormState>(defaultForm);
  const [gitUrl, setGitUrl] = useState("");
  const [localPath, setLocalPath] = useState("");

  function setField(field: keyof ProjectFormState, value: string) {
    setFormState((prev) => ({ ...prev, [field]: value }));
  }

  function handleFileDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (!file) return;
    const name = file.name.toLowerCase();
    const isAllowed = name.endsWith(".zip") || name.endsWith(".yml") || name.endsWith(".yaml") || name.includes("dockerfile");
    if (isAllowed) setSelectedFile(file);
    else toast.error("Supported: .zip, docker-compose.yml/.yaml, Dockerfile");
  }

  async function submit(sourceType: "zip" | "git" | "local") {
    if (!form.name.trim()) { toast.error("Project name is required"); return; }

    setLoading(true);
    try {
      let project;

      if (sourceType === "zip") {
        if (!selectedFile) { toast.error("Please select a ZIP file"); return; }
        const formData = new FormData();
        formData.append("name", form.name.trim());
        formData.append("description", form.description.trim());
        formData.append("projectType", form.projectType);
        formData.append("composeFile", form.composeFile);
        formData.append("dockerfilePath", form.dockerfilePath);
        formData.append("file", selectedFile);
        project = await projectsApi.create(formData);
      } else {
        if (sourceType === "git" && !gitUrl.trim()) { toast.error("Git URL is required"); return; }
        if (sourceType === "local" && !localPath.trim()) { toast.error("Local path is required"); return; }
        project = await projectsApi.create({
          name: form.name.trim(),
          description: form.description.trim() || undefined,
          sourceType,
          gitUrl: sourceType === "git" ? gitUrl.trim() : undefined,
          path: sourceType === "local" ? localPath.trim() : undefined,
          projectType: form.projectType,
          composeFile: form.composeFile,
          dockerfilePath: form.dockerfilePath,
        });
      }

      toast.success(`"${project.name}" created!`);
      router.push(`/projects/${project.id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return {
    loading,
    dragOver, setDragOver,
    selectedFile, setSelectedFile,
    fileRef,
    form,
    setField,
    gitUrl, setGitUrl,
    localPath, setLocalPath,
    handleFileDrop,
    submit,
  };
}
