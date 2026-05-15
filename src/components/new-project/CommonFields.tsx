"use client";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ProjectFormState } from "@/hooks/use-create-project";

interface CommonFieldsProps {
  form: ProjectFormState;
  loading: boolean;
  setField: (field: keyof ProjectFormState, value: string) => void;
}

export function CommonFields({ form, loading, setField }: CommonFieldsProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="name">Project Name <span className="text-destructive">*</span></Label>
        <Input
          id="name"
          value={form.name}
          onChange={(e) => setField("name", e.target.value)}
          placeholder="My Awesome App"
          required
          disabled={loading}
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={form.description}
          onChange={(e) => setField("description", e.target.value)}
          placeholder="Optional description…"
          rows={2}
          disabled={loading}
        />
      </div>
      <Separator />
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label>Project Type</Label>
          <Select value={form.projectType} onValueChange={(v) => setField("projectType", v)} disabled={loading}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="compose">🐙 Docker Compose</SelectItem>
              <SelectItem value="dockerfile">🐳 Dockerfile</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cf">
            {form.projectType === "compose" ? "Compose file" : "Dockerfile path"}
          </Label>
          <Input
            id="cf"
            value={form.projectType === "compose" ? form.composeFile : form.dockerfilePath}
            onChange={(e) =>
              form.projectType === "compose"
                ? setField("composeFile", e.target.value)
                : setField("dockerfilePath", e.target.value)
            }
            placeholder={form.projectType === "compose" ? "docker-compose.yml" : "Dockerfile"}
            disabled={loading}
          />
        </div>
      </div>
    </div>
  );
}
