import { trpc } from "@/lib/trpc";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Hammer , Zap } from "lucide-react";

const statusColors: Record<string, string> = {
  open: "bg-green-500/10 text-green-400",
  assigned: "bg-blue-500/10 text-blue-400",
  in_progress: "bg-yellow-500/10 text-yellow-400",
  completed: "bg-emerald-500/10 text-emerald-400",
  cancelled: "bg-red-500/10 text-red-400",
};

export default function MyJobs() {
  const jobs = trpc.jobs.listMyJobs.useQuery();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight font-[var(--font-display)]">My Jobs</h1>
        <p className="text-muted-foreground mt-1">Jobs assigned to you</p>
      </div>
      {jobs.isLoading ? (
        <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : !jobs.data?.length ? (
        <div className="tesla-glass rounded-xl"><div className="flex flex-col items-center justify-center py-12"><Hammer className="h-12 w-12 text-muted-foreground/50 mb-4" /><h3 className="font-semibold">No jobs assigned yet</h3><p className="text-muted-foreground mt-1">Browse available jobs to find work.</p></div></div>
      ) : (
        <div className="space-y-3">
          {jobs.data.map((job: any) => (
            <div key={job.id} className="tesla-glass rounded-xl tesla-card-hover">
              <div className="p-4 space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{job.title}</h3>
                  <Badge variant="outline" className={statusColors[job.status] ?? ""}>{job.status?.replace("_", " ")}</Badge>
                </div>
                {job.description && <p className="text-sm text-muted-foreground">{job.description}</p>}
                {job.wage && <p className="text-sm font-medium text-primary">₹{job.wage}/day</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
