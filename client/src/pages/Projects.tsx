import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Building2, MapPin, Trash2, ChevronRight, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";

const statusConfig: Record<string, { label: string; class: string }> = {
  planning: { label: "Planning", class: "tesla-badge" },
  in_progress: { label: "In Progress", class: "bg-chart-4/15 text-chart-4 border border-chart-4/20" },
  on_hold: { label: "On Hold", class: "bg-chart-3/15 text-chart-3 border border-chart-3/20" },
  completed: { label: "Completed", class: "bg-chart-2/15 text-chart-2 border border-chart-2/20" },
  cancelled: { label: "Cancelled", class: "bg-destructive/15 text-destructive border border-destructive/20" },
};

export default function Projects() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();
  const isAdmin = user?.role === "admin";
  const projects = isAdmin ? trpc.projects.listAll.useQuery() : trpc.projects.list.useQuery();
  const createProject = trpc.projects.create.useMutation({
    onSuccess: () => { utils.projects.list.invalidate(); utils.projects.listAll.invalidate(); toast.success("Project created!"); setOpen(false); resetForm(); },
    onError: (e) => toast.error(e.message),
  });
  const deleteProject = trpc.projects.delete.useMutation({
    onSuccess: () => { utils.projects.list.invalidate(); utils.projects.listAll.invalidate(); toast.success("Project deleted"); },
    onError: (e) => toast.error(e.message),
  });

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", budget: "", landArea: "", location: "" });
  const resetForm = () => setForm({ name: "", description: "", budget: "", landArea: "", location: "" });

  const handleCreate = () => {
    if (!form.name.trim()) return toast.error("Project name is required");
    createProject.mutate(form);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Zap className="h-4 w-4 text-primary" />
            <span className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-medium">
              {isAdmin ? "Administration" : "Construction"}
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight font-[var(--font-display)]">
            {isAdmin ? "All Projects" : "My Projects"}
          </h1>
        </div>
        {!isAdmin && (
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="tesla-btn rounded-xl gap-2">
                <Plus className="h-4 w-4" />New Project
              </Button>
            </DialogTrigger>
            <DialogContent className="tesla-glass border-white/10">
              <DialogHeader>
                <DialogTitle className="font-[var(--font-display)]">Create New Project</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <Input placeholder="Project name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="tesla-input" />
                <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="tesla-input min-h-[80px]" />
                <div className="grid grid-cols-2 gap-4">
                  <Input placeholder="Budget (INR)" type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className="tesla-input" />
                  <Input placeholder="Land area (sq ft)" type="number" value={form.landArea} onChange={(e) => setForm({ ...form, landArea: e.target.value })} className="tesla-input" />
                </div>
                <Input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="tesla-input" />
                <Button onClick={handleCreate} className="w-full tesla-btn rounded-xl h-11" disabled={createProject.isPending}>
                  {createProject.isPending ? "Creating..." : "Create Project"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {projects.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="tesla-glass rounded-xl p-6"><Skeleton className="h-32" /></div>
          ))}
        </div>
      ) : !projects.data?.length ? (
        <div className="tesla-glass rounded-2xl">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-5">
              <Building2 className="h-8 w-8 text-primary" />
            </div>
            <h3 className="font-semibold text-lg font-[var(--font-display)]">No projects yet</h3>
            <p className="text-muted-foreground mt-2 max-w-sm">Create your first construction project to get started building your dream home.</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.data.map((project: any) => (
            <div
              key={project.id}
              className="tesla-card group cursor-pointer"
              onClick={() => setLocation(`/projects/${project.id}`)}
            >
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-semibold text-sm truncate group-hover:text-primary transition-colors duration-300 pr-2">
                  {project.name}
                </h3>
                <span className={`inline-flex items-center text-[0.65rem] font-semibold px-2 py-0.5 rounded-full shrink-0 ${statusConfig[project.status]?.class ?? "tesla-badge"}`}>
                  {statusConfig[project.status]?.label ?? project.status}
                </span>
              </div>
              {project.description && (
                <p className="text-xs text-muted-foreground line-clamp-2 mb-4">{project.description}</p>
              )}
              <div className="tesla-divider mb-3" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-xs text-muted-foreground/70">
                  {project.location && (
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{project.location}</span>
                  )}
                  {project.budget && <span>₹{Number(project.budget).toLocaleString()}</span>}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    className="h-7 w-7 rounded-lg flex items-center justify-center text-destructive/50 hover:text-destructive hover:bg-destructive/10 transition-all opacity-0 group-hover:opacity-100"
                    onClick={(e) => { e.stopPropagation(); deleteProject.mutate({ id: project.id }); }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-primary group-hover:translate-x-0.5 transition-all duration-300" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
