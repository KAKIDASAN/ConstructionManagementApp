import { trpc } from "@/lib/trpc";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, MapPin, Save , Zap } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { useLocation, useParams } from "wouter";

export default function ProjectDetail() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const id = Number(params.id);
  const project = trpc.projects.get.useQuery({ id }, { enabled: !!id });
  const utils = trpc.useUtils();
  const updateProject = trpc.projects.update.useMutation({
    onSuccess: () => { utils.projects.get.invalidate({ id }); toast.success("Project updated!"); },
    onError: (e) => toast.error(e.message),
  });

  const [form, setForm] = useState({ name: "", description: "", status: "planning" as string, budget: "", landArea: "", location: "" });

  useEffect(() => {
    if (project.data) {
      setForm({
        name: project.data.name ?? "",
        description: project.data.description ?? "",
        status: project.data.status ?? "planning",
        budget: project.data.budget ?? "",
        landArea: project.data.landArea ?? "",
        location: project.data.location ?? "",
      });
    }
  }, [project.data]);

  if (project.isLoading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-64" /></div>;
  if (!project.data) return <div className="text-center py-12 text-muted-foreground">Project not found</div>;

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/projects")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-[var(--font-display)]">{project.data.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline">{project.data.status?.replace("_", " ")}</Badge>
            {project.data.location && <span className="text-sm text-muted-foreground flex items-center gap-1"><MapPin className="h-3 w-3" />{project.data.location}</span>}
          </div>
        </div>
      </div>

      <div className="tesla-glass rounded-xl">
        <div className="mb-4"><h3 className="font-semibold text-sm">Edit Project</h3></div>
        <div className="space-y-4">
          <Input placeholder="Project name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} />
          <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="planning">Planning</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="on_hold">On Hold</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
          <div className="grid grid-cols-2 gap-4">
            <Input placeholder="Budget (INR)" type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} />
            <Input placeholder="Land area (sq ft)" type="number" value={form.landArea} onChange={(e) => setForm({ ...form, landArea: e.target.value })} />
          </div>
          <Input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <Button onClick={() => updateProject.mutate({ id, ...form, status: form.status as any })} disabled={updateProject.isPending}>
            <Save className="h-4 w-4 mr-2" />{updateProject.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}
