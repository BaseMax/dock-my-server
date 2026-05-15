"use client";
import Link from "next/link";
import { ArrowLeft, FileArchive, GitBranch, HardDrive, LayoutTemplate } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ZipTab } from "@/components/new-project/ZipTab";
import { GitTab } from "@/components/new-project/GitTab";
import { LocalTab } from "@/components/new-project/LocalTab";
import { TemplateTab } from "@/components/new-project/TemplateTab";
import { useCreateProject } from "@/hooks/use-create-project";

export default function NewProjectPage() {
  const ctx = useCreateProject();

  return (
    <div className="max-w-2xl mx-auto">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="h-4 w-4" />
        Back to Projects
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>New Project</CardTitle>
          <CardDescription>Add a Docker project by uploading a file, cloning from Git, using a local path, or creating from a template.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="zip">
            <TabsList className="w-full grid grid-cols-4 mb-6">
              <TabsTrigger value="zip" className="gap-1.5">
                <FileArchive className="h-3.5 w-3.5" />Upload
              </TabsTrigger>
              <TabsTrigger value="git" className="gap-1.5">
                <GitBranch className="h-3.5 w-3.5" />Git
              </TabsTrigger>
              <TabsTrigger value="local" className="gap-1.5">
                <HardDrive className="h-3.5 w-3.5" />Local
              </TabsTrigger>
              <TabsTrigger value="template" className="gap-1.5">
                <LayoutTemplate className="h-3.5 w-3.5" />Template
              </TabsTrigger>
            </TabsList>

            <TabsContent value="zip">
              <ZipTab
                form={ctx.form}
                loading={ctx.loading}
                dragOver={ctx.dragOver}
                selectedFile={ctx.selectedFile}
                fileRef={ctx.fileRef}
                setField={ctx.setField}
                setDragOver={ctx.setDragOver}
                setSelectedFile={ctx.setSelectedFile}
                handleFileDrop={ctx.handleFileDrop}
                onSubmit={(e) => { e.preventDefault(); ctx.submit("zip"); }}
              />
            </TabsContent>

            <TabsContent value="git">
              <GitTab
                form={ctx.form}
                loading={ctx.loading}
                gitUrl={ctx.gitUrl}
                setGitUrl={ctx.setGitUrl}
                setField={ctx.setField}
                onSubmit={(e) => { e.preventDefault(); ctx.submit("git"); }}
              />
            </TabsContent>

            <TabsContent value="local">
              <LocalTab
                form={ctx.form}
                loading={ctx.loading}
                localPath={ctx.localPath}
                setLocalPath={ctx.setLocalPath}
                setField={ctx.setField}
                onSubmit={(e) => { e.preventDefault(); ctx.submit("local"); }}
              />
            </TabsContent>

            <TabsContent value="template">
              <TemplateTab loading={ctx.loading} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}