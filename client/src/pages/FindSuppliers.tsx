import { trpc } from "@/lib/trpc";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Store, Star, MapPin, ShoppingCart, Zap, Search } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function FindSuppliers() {
  const [search, setSearch] = useState("");
  const suppliers = trpc.suppliers.listAll.useQuery();
  const [, setLocation] = useLocation();

  const filtered = suppliers.data?.filter((s: any) =>
    !search || s.shopName?.toLowerCase().includes(search.toLowerCase()) || s.location?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Zap className="h-4 w-4 text-primary" />
          <span className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-medium">Marketplace</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight font-[var(--font-display)]">Find Suppliers</h1>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
        <Input placeholder="Search by shop name or location..." value={search} onChange={(e) => setSearch(e.target.value)} className="tesla-input pl-10" />
      </div>

      {suppliers.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="tesla-glass rounded-xl p-6"><Skeleton className="h-32" /></div>)}
        </div>
      ) : !filtered?.length ? (
        <div className="tesla-glass rounded-2xl">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="h-16 w-16 rounded-2xl bg-chart-3/10 border border-chart-3/20 flex items-center justify-center mb-5">
              <Store className="h-8 w-8 text-chart-3" />
            </div>
            <h3 className="font-semibold text-lg font-[var(--font-display)]">No suppliers found</h3>
            <p className="text-muted-foreground mt-2">Try adjusting your search criteria.</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s: any) => (
            <div key={s.id} className="tesla-card group">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">{s.shopName}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">{s.userName}</p>
                </div>
                <div className="flex items-center gap-1 text-yellow-400">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <span className="text-xs font-medium">{s.rating ?? "N/A"}</span>
                </div>
              </div>
              {s.description && <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{s.description}</p>}
              {s.location && <p className="text-xs text-muted-foreground flex items-center gap-1 mb-3"><MapPin className="h-3 w-3" />{s.location}</p>}
              {s.materials && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {(Array.isArray(s.materials) ? s.materials : []).slice(0, 4).map((m: string, i: number) => (
                    <span key={i} className="text-[0.6rem] px-2 py-0.5 rounded-full bg-white/5 text-muted-foreground border border-white/10">{m}</span>
                  ))}
                </div>
              )}
              <Button variant="outline" size="sm" className="w-full rounded-lg border-white/10 hover:border-primary/30 hover:bg-primary/5 transition-all" onClick={() => setLocation("/orders")}>
                <ShoppingCart className="h-3.5 w-3.5 mr-2" />Order Materials
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
