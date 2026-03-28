import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Calculator, Trash2, Zap, TrendingUp, ChevronRight } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function CostEstimation() {
  const utils = trpc.useUtils();
  const history = trpc.cost.history.useQuery();
  const estimate = trpc.cost.estimate.useMutation({
    onSuccess: (data) => { setResult(data); utils.cost.history.invalidate(); toast.success("Estimate calculated!"); },
    onError: (e) => toast.error(e.message),
  });
  const deleteCost = trpc.cost.delete.useMutation({
    onSuccess: () => { utils.cost.history.invalidate(); toast.success("Deleted"); },
  });

  const [area, setArea] = useState("1200");
  const [floors, setFloors] = useState("1");
  const [quality, setQuality] = useState<"basic" | "standard" | "premium" | "luxury">("standard");
  const [result, setResult] = useState<any>(null);

  const handleEstimate = () => {
    const a = Number(area);
    const f = Number(floors);
    if (!a || a < 1) return toast.error("Enter a valid area");
    if (!f || f < 1 || f > 10) return toast.error("Floors must be 1-10");
    estimate.mutate({ area: a, floors: f, quality });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Zap className="h-4 w-4 text-primary" />
          <span className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-medium">Design Studio</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight font-[var(--font-display)]">Cost Estimation</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Calculator */}
        <div className="tesla-glass rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-10 w-10 rounded-xl bg-primary/15 border border-primary/20 flex items-center justify-center">
              <Calculator className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="font-semibold text-sm">Calculator</h2>
              <p className="text-xs text-muted-foreground">Enter your project details</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Area (sq ft)</label>
              <Input type="number" value={area} onChange={(e) => setArea(e.target.value)} placeholder="e.g. 1200" className="tesla-input" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Number of Floors</label>
              <Input type="number" value={floors} onChange={(e) => setFloors(e.target.value)} min={1} max={10} className="tesla-input" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Quality</label>
              <Select value={quality} onValueChange={(v: any) => setQuality(v)}>
                <SelectTrigger className="tesla-input"><SelectValue /></SelectTrigger>
                <SelectContent className="tesla-glass border-white/10">
                  <SelectItem value="basic">Basic (₹1,400/sqft)</SelectItem>
                  <SelectItem value="standard">Standard (₹1,800/sqft)</SelectItem>
                  <SelectItem value="premium">Premium (₹2,400/sqft)</SelectItem>
                  <SelectItem value="luxury">Luxury (₹3,200/sqft)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleEstimate} className="w-full tesla-btn rounded-xl h-11" disabled={estimate.isPending}>
              {estimate.isPending ? "Calculating..." : "Calculate Cost"}
            </Button>
          </div>
        </div>

        {/* Result */}
        {result && (
          <div className="tesla-glass rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-10 w-10 rounded-xl bg-chart-2/15 border border-chart-2/20 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-chart-2" />
              </div>
              <div>
                <h2 className="font-semibold text-sm">Estimate Result</h2>
                <p className="text-xs text-muted-foreground">{result.area} sqft &middot; {result.floors} floor(s) &middot; {result.quality}</p>
              </div>
            </div>

            <div className="space-y-2">
              {result.breakdown && Object.entries(result.breakdown).map(([key, val]) => (
                <div key={key} className="flex justify-between items-center py-1.5 px-3 rounded-lg hover:bg-white/[0.02] transition-colors">
                  <span className="text-xs text-muted-foreground capitalize">{key.replace("_", " ")}</span>
                  <span className="text-sm font-medium">₹{Number(val).toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div className="tesla-divider" />

            <div className="flex justify-between items-center px-3 py-3 rounded-xl bg-primary/5 border border-primary/10">
              <span className="font-semibold text-sm">Total Cost</span>
              <span className="text-xl font-bold text-primary tesla-text-glow font-[var(--font-display)]">
                ₹{Number(result.totalCost).toLocaleString()}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* History */}
      {history.data && history.data.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">History</h2>
          <div className="space-y-2">
            {history.data.map((h: any) => (
              <div key={h.id} className="tesla-card flex items-center justify-between">
                <div className="text-sm space-y-1">
                  <p className="text-xs text-muted-foreground">{h.area} sqft &middot; {h.floors} floor(s) &middot; <span className="capitalize">{h.quality}</span></p>
                  <p className="font-semibold text-primary font-[var(--font-display)]">₹{Number(h.totalCost).toLocaleString()}</p>
                </div>
                <button
                  className="h-8 w-8 rounded-lg flex items-center justify-center text-destructive/50 hover:text-destructive hover:bg-destructive/10 transition-all"
                  onClick={() => deleteCost.mutate({ id: h.id })}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
