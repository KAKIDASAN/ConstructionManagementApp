import { trpc } from "@/lib/trpc";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Briefcase, MessageSquare , Zap } from "lucide-react";
import { useLocation } from "wouter";

export default function AvailableJobs() {
  const jobs = trpc.jobs.listOpen.useQuery();
  const [, setLocation] = useLocation();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight font-[var(--font-display)]">Available Jobs</h1>
        <p className="text-muted-foreground mt-1">Browse open construction jobs near you</p>
      </div>
      {jobs.isLoading ? (
        <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}</div>
      ) : !jobs.data?.length ? (
        <div className="tesla-glass rounded-xl"><div className="flex flex-col items-center justify-center py-12"><Briefcase className="h-12 w-12 text-muted-foreground/50 mb-4" /><h3 className="font-semibold">No open jobs right now</h3><p className="text-muted-foreground mt-1">Check back later for new opportunities.</p></div></div>
      ) : (
        <div className="space-y-3">
          {jobs.data.map((job: any) => (
            <div key={job.id} className="tesla-glass rounded-xl tesla-card-hover">
              <div className="p-4 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{job.title}</h3>
                    <Badge variant="outline" className="bg-green-500/10 text-green-400 mt-1">Open</Badge>
                  </div>
                  {job.wage && <span className="text-sm font-semibold text-primary">₹{job.wage}/day</span>}
                </div>
                {job.description && <p className="text-sm text-muted-foreground">{job.description}</p>}
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  {job.skillRequired && <span>Skill: {job.skillRequired}</span>}
                </div>
                <Button variant="outline" size="sm" onClick={() => setLocation("/messages")}>
                  <MessageSquare className="h-4 w-4 mr-2" />Contact Poster
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
