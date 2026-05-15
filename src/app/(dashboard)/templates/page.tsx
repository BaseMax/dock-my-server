"use client";
import Link from "next/link";
import { LayoutTemplate, Plus, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TemplateCard } from "@/components/templates/TemplateCard";
import { useTemplates } from "@/hooks/use-templates";

export default function TemplatesPage() {
  const { templates, loading, refresh } = useTemplates();
  const [search, setSearch] = useState("");

  const filtered = templates.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      (t.description ?? "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Templates</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Reusable docker-compose / Dockerfile templates with variable substitution
          </p>
        </div>
        <Link href="/templates/new">
          <Button className="gap-1.5">
            <Plus className="h-4 w-4" />
            New Template
          </Button>
        </Link>
      </div>

      {/* Search */}
      {templates.length > 0 && (
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search templates…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-[var(--radius-lg)] bg-muted" />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && templates.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 mb-4">
            <LayoutTemplate className="h-8 w-8 text-primary" />
          </div>
          <h3 className="text-lg font-semibold mb-1">No templates yet</h3>
          <p className="text-muted-foreground text-sm max-w-sm mb-6">
            Create your first template to quickly spin up projects with pre-configured files and variables.
          </p>
          <Link href="/templates/new">
            <Button><Plus className="h-4 w-4 mr-1.5" />Create Template</Button>
          </Link>
        </div>
      )}

      {/* Grid */}
      {!loading && filtered.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((t) => (
            <TemplateCard key={t.id} template={t} onDeleted={refresh} />
          ))}
        </div>
      )}

      {!loading && filtered.length === 0 && templates.length > 0 && (
        <p className="text-center text-muted-foreground py-12">No templates match your search.</p>
      )}
    </div>
  );
}
