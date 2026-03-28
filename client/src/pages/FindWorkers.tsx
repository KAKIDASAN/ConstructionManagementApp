import { trpc } from "@/lib/trpc";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { HardHat, Star, MapPin, MessageSquare, Zap, Search } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";

export default function FindWorkers() {
  const [search, setSearch] = useState("");
  const workers = trpc.workers.listAll.useQuery();
  const [, setLocation] = useLocation();

  const filtered = workers.data?.filter((w: any) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (w.userName?.toLowerCase().includes(s) || w.skill?.toLowerCase().includes(s) || w.location?.toLowerCase().includes(s));
  });

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Zap className="h-4 w-4 text-primary" />
          <span className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-medium">Workforce</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight font-[var(--font-display)]">Find Workers</h1>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
        <Input placeholder="Search by skill, name, or location..." value={search} onChange={(e) => setSearch(e.target.value)} className="tesla-input pl-10" />
      </div>

      {workers.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="tesla-glass rounded-xl p-6"><Skeleton className="h-32" /></div>)}
        </div>
      ) : !filtered?.length ? (
        <div className="tesla-glass rounded-2xl">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-16 w-16 rounded-2xl bg-chart-4/10 border border-chart-4/20 flex items-center justify-center mb-5">
              <HardHat className="h-8 w-8 text-chart-4" />
            </div>
            <h3 className="font-semibold text-lg font-[var(--font-display)]">No workers found</h3>
            <p className="text-muted-foreground mt-2">Try adjusting your search criteria.</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((w: any) => (
            <div key={w.id} className="tesla-card group">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">{w.userName ?? "Worker"}</h3>
                  <span className="tesla-badge text-[0.6rem] mt-1 inline-block">{w.skill}</span>
                </div>
                <div className="flex items-center gap-1 text-yellow-400">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <span className="text-xs font-medium">{w.rating ?? "N/A"}</span>
                </div>
              </div>
              <div className="text-xs text-muted-foreground space-y-1.5 mb-3">
                <p>{w.experience ?? 0} years experience</p>
                <p className="text-primary font-semibold text-sm">₹{w.dailyWage ?? 0}/day</p>
                {w.location && <p className="flex items-center gap-1"><MapPin className="h-3 w-3" />{w.location}</p>}
              </div>
              <div className="flex items-center gap-2 mb-3">
                <Badge variant={w.availability === "available" ? "default" : "outline"} className={w.availability === "available" ? "bg-chart-2/15 text-chart-2 border-chart-2/20 hover:bg-chart-2/20" : ""}>{w.availability ?? "unknown"}</Badge>
              </div>
              <Button variant="outline" size="sm" className="w-full rounded-lg border-white/10 hover:border-primary/30 hover:bg-primary/5 transition-all" onClick={() => setLocation("/messages")}>
                <MessageSquare className="h-3.5 w-3.5 mr-2" />Contact
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
