import { trpc } from "@/lib/trpc";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Briefcase, Trash2 , Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const statusColors: Record<string, string> = {
  open: "bg-green-500/10 text-green-400",
  assigned: "bg-blue-500/10 text-blue-400",
  in_progress: "bg-yellow-500/10 text-yellow-400",
  completed: "bg-emerald-500/10 text-emerald-400",
  cancelled: "bg-red-500/10 text-red-400",
};

export default function Jobs() {
  const utils = trpc.useUtils();
  const jobs = trpc.jobs.listPosted.useQuery();
  const projects = trpc.projects.list.useQuery();
  const createJob = trpc.jobs.create.useMutation({
    onSuccess: () => { utils.jobs.listPosted.invalidate(); toast.success("Job posted!"); setOpen(false); },
    onError: (e) => toast.error(e.message),
  });
  const deleteJob = trpc.jobs.delete.useMutation({
    onSuccess: () => { utils.jobs.listPosted.invalidate(); toast.success("Job deleted"); },
    onError: (e) => toast.error(e.message),
  });

  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ projectId: "", title: "", description: "", skillRequired: "", wage: "" });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight font-[var(--font-display)]">Jobs</h1>
          <p className="text-muted-foreground mt-1">Post and manage construction jobs</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />Post Job</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Post New Job</DialogTitle></DialogHeader>
            <div className="space-y-4 mt-2">
              <Select value={form.projectId} onValueChange={(v) => setForm({ ...form, projectId: v })}>
                <SelectTrigger><SelectValue placeholder="Select project" /></SelectTrigger>
                <SelectContent>
                  {projects.data?.map((p: any) => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}
                </SelectContent>
              </Select>
              <Input placeholder="Job title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              <Textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <div className="grid grid-cols-2 gap-4">
                <Input placeholder="Skill required" value={form.skillRequired} onChange={(e) => setForm({ ...form, skillRequired: e.target.value })} />
                <Input placeholder="Daily wage (INR)" type="number" value={form.wage} onChange={(e) => setForm({ ...form, wage: e.target.value })} />
              </div>
              <Button className="w-full" disabled={createJob.isPending} onClick={() => {
                if (!form.projectId || !form.title) return toast.error("Project and title are required");
                createJob.mutate({ projectId: Number(form.projectId), title: form.title, description: form.description, skillRequired: form.skillRequired, wage: form.wage });
              }}>
                {createJob.isPending ? "Posting..." : "Post Job"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {jobs.isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : !jobs.data?.length ? (
        <div className="tesla-glass rounded-xl"><div className="flex flex-col items-center justify-center py-12"><Briefcase className="h-12 w-12 text-muted-foreground/50 mb-4" /><h3 className="font-semibold">No jobs posted yet</h3><p className="text-muted-foreground mt-1">Post your first job to hire workers.</p></div></div>
      ) : (
        <div className="space-y-3">
          {jobs.data.map((job: any) => (
            <div key={job.id} className="tesla-glass rounded-xl tesla-card-hover">
              <div className="p-4 flex items-center justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{job.title}</h3>
                    <Badge variant="outline" className={statusColors[job.status] ?? ""}>{job.status?.replace("_", " ")}</Badge>
                  </div>
                  {job.description && <p className="text-sm text-muted-foreground line-clamp-1">{job.description}</p>}
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    {job.skillRequired && <span>Skill: {job.skillRequired}</span>}
                    {job.wage && <span>₹{job.wage}/day</span>}
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => deleteJob.mutate({ id: job.id })}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
