"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { TemplateEditor } from "@/components/templates/TemplateEditor";
import { templatesApi } from "@/services/templates";
import type { UpsertTemplateInput } from "@/types";

export default function NewTemplatePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(data: UpsertTemplateInput) {
    setLoading(true);
    try {
      const t = await templatesApi.create(data);
      toast.success(`Template "${t.name}" created`);
      router.push(`/templates/${t.id}`);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to create template");
      setLoading(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto">
      <Link href="/templates" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors">
        <ArrowLeft className="h-4 w-4" />
        Back to Templates
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>New Template</CardTitle>
          <CardDescription>
            Define reusable files (with <code className="bg-muted px-1 rounded text-xs">{"{{VAR}}"}</code> placeholders) and variables. 
            Projects created from this template will have their variables stored securely and substituted automatically.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TemplateEditor loading={loading} onSubmit={handleSubmit} />
        </CardContent>
      </Card>
    </div>
  );
}
