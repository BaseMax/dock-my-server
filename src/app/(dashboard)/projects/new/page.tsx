"use client";
import Link from "next/link";
import { ArrowLeft, FileArchive, GitBranch, HardDrive } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ZipTab } from "@/components/new-project/ZipTab";
import { GitTab } from "@/components/new-project/GitTab";
import { LocalTab } from "@/components/new-project/LocalTab";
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
          <CardDescription>Add a Docker project by uploading an archive, cloning from Git, or pointing to a local path.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="zip">
            <TabsList className="w-full grid grid-cols-3 mb-6">
              <TabsTrigger value="zip" className="gap-1.5">
                <FileArchive className="h-3.5 w-3.5" />ZIP Upload
              </TabsTrigger>
              <TabsTrigger value="git" className="gap-1.5">
                <GitBranch className="h-3.5 w-3.5" />Git Clone
              </TabsTrigger>
              <TabsTrigger value="local" className="gap-1.5">
                <HardDrive className="h-3.5 w-3.5" />Local Path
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
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}