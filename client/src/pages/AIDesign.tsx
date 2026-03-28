import { trpc } from "@/lib/trpc";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sparkles, Trash2, Loader2, Zap, Wand2, Image } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AIDesign() {
  const utils = trpc.useUtils();
  const designs = trpc.aiDesign.list.useQuery();
  const generate = trpc.aiDesign.generate.useMutation({
    onSuccess: (data) => { setResult(data); utils.aiDesign.list.invalidate(); toast.success("Design generated!"); },
    onError: (e) => toast.error(e.message),
  });
  const deleteDesign = trpc.aiDesign.delete.useMutation({
    onSuccess: () => { utils.aiDesign.list.invalidate(); toast.success("Deleted"); },
  });

  const [prompt, setPrompt] = useState("");
  const [designType, setDesignType] = useState<"layout" | "elevation" | "interior" | "3d_model">("layout");
  const [result, setResult] = useState<any>(null);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Zap className="h-4 w-4 text-primary" />
          <span className="text-xs uppercase tracking-[0.15em] text-muted-foreground font-medium">Design Studio</span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight font-[var(--font-display)]">AI Design Engine</h1>
      </div>

      {/* Generator */}
      <div className="tesla-glass rounded-xl p-6 space-y-5">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-10 w-10 rounded-xl bg-primary/15 border border-primary/20 flex items-center justify-center tesla-glow">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold text-sm">Generate Design</h2>
            <p className="text-xs text-muted-foreground">Describe your vision and let AI create it</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Design Type</label>
            <Select value={designType} onValueChange={(v: any) => setDesignType(v)}>
              <SelectTrigger className="tesla-input"><SelectValue /></SelectTrigger>
              <SelectContent className="tesla-glass border-white/10">
                <SelectItem value="layout">Floor Layout</SelectItem>
                <SelectItem value="elevation">Elevation</SelectItem>
                <SelectItem value="interior">Interior Design</SelectItem>
                <SelectItem value="3d_model">3D Model Concept</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Description</label>
            <Textarea
              placeholder="Describe your dream design... e.g. 'Modern 3BHK house with open kitchen, large balcony, minimalist style, 1500 sqft'"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
              className="tesla-input min-h-[100px]"
            />
          </div>
          <Button onClick={() => {
            if (!prompt.trim()) return toast.error("Enter a design description");
            generate.mutate({ prompt, designType });
          }} disabled={generate.isPending} className="w-full tesla-btn rounded-xl h-11">
            {generate.isPending ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Generating (may take 15-30s)...</> : <><Wand2 className="h-4 w-4 mr-2" />Generate Design</>}
          </Button>
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className="tesla-glass rounded-xl overflow-hidden">
          {result.imageUrl && (
            <div className="relative">
              <img src={result.imageUrl} alt="AI Generated Design" className="w-full object-cover max-h-96" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-4 left-4">
                <Badge className="tesla-badge">AI Generated</Badge>
              </div>
            </div>
          )}
          {result.designData && (
            <div className="p-6 space-y-4">
              <h3 className="font-semibold text-lg font-[var(--font-display)]">{result.designData.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{result.designData.description}</p>
              {result.designData.features && (
                <div>
                  <h4 className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Features</h4>
                  <div className="flex flex-wrap gap-2">
                    {result.designData.features.map((f: string, i: number) => (
                      <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20">{f}</span>
                    ))}
                  </div>
                </div>
              )}
              {result.designData.materials && (
                <div>
                  <h4 className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2">Recommended Materials</h4>
                  <div className="flex flex-wrap gap-2">
                    {result.designData.materials.map((m: string, i: number) => (
                      <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-white/5 text-muted-foreground border border-white/10">{m}</span>
                    ))}
                  </div>
                </div>
              )}
              <div className="tesla-divider" />
              <div className="flex gap-6 text-sm">
                <span className="text-muted-foreground">Style: <span className="text-foreground font-medium">{result.designData.style}</span></span>
                <span className="text-muted-foreground">Est. Cost: <span className="text-primary font-semibold tesla-text-glow">{result.designData.estimatedCost}</span></span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Previous Designs */}
      {designs.data && designs.data.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Previous Designs</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {designs.data.map((d: any) => (
              <div key={d.id} className="tesla-card overflow-hidden group">
                {d.imageUrl && (
                  <div className="relative -mx-4 -mt-4 mb-3">
                    <img src={d.imageUrl} alt="" className="w-full h-40 object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  </div>
                )}
                <div className="flex items-start justify-between">
                  <div>
                    <span className="tesla-badge text-[0.6rem] capitalize">{d.designType?.replace("_", " ")}</span>
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{d.prompt}</p>
                  </div>
                  <button
                    className="h-7 w-7 rounded-lg flex items-center justify-center text-destructive/50 hover:text-destructive hover:bg-destructive/10 transition-all shrink-0"
                    onClick={() => deleteDesign.mutate({ id: d.id })}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
