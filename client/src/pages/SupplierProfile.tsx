import { trpc } from "@/lib/trpc";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Store, Save, Plus, X , Zap } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function SupplierProfile() {
  const utils = trpc.useUtils();
  const profile = trpc.suppliers.myProfile.useQuery();
  const upsert = trpc.suppliers.upsertProfile.useMutation({
    onSuccess: () => { utils.suppliers.myProfile.invalidate(); toast.success("Profile saved!"); },
    onError: (e) => toast.error(e.message),
  });

  const [form, setForm] = useState({ shopName: "", location: "", description: "" });
  const [materials, setMaterials] = useState<string[]>([]);
  const [newMaterial, setNewMaterial] = useState("");

  useEffect(() => {
    if (profile.data) {
      setForm({
        shopName: profile.data.shopName || "",
        location: profile.data.location || "",
        description: profile.data.description || "",
      });
      setMaterials(Array.isArray(profile.data.materials) ? profile.data.materials : []);
    }
  }, [profile.data]);

  const addMaterial = () => {
    if (!newMaterial.trim()) return;
    setMaterials((prev) => [...prev, newMaterial.trim()]);
    setNewMaterial("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight font-[var(--font-display)]">My Supplier Profile</h1>
        <p className="text-muted-foreground mt-1">Manage your shop profile visible to customers</p>
      </div>

      {profile.isLoading ? (
        <Skeleton className="h-64" />
      ) : (
        <div className="tesla-glass rounded-xl">
          <div className="mb-4">
            <h3 className="font-semibold text-sm flex items-center gap-2"><Store className="h-5 w-5" />Shop Details</h3>
          </div>
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Shop Name *</label>
                <Input placeholder="e.g. Sri Lakshmi Cement Store" value={form.shopName} onChange={(e) => setForm({ ...form, shopName: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Location</label>
                <Input placeholder="e.g. Chennai, Tamil Nadu" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <Textarea placeholder="Describe your shop and specialties..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Materials Offered</label>
              <div className="flex gap-2">
                <Input placeholder="Add material (e.g. Cement, Steel, Sand)" value={newMaterial} onChange={(e) => setNewMaterial(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addMaterial()} />
                <Button variant="outline" size="icon" onClick={addMaterial}><Plus className="h-4 w-4" /></Button>
              </div>
              {materials.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {materials.map((m, i) => (
                    <Badge key={i} variant="secondary" className="gap-1">
                      {m}
                      <button onClick={() => setMaterials((prev) => prev.filter((_, idx) => idx !== i))}><X className="h-3 w-3" /></button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            <Button onClick={() => {
              if (!form.shopName.trim()) return toast.error("Shop name is required");
              upsert.mutate({
                shopName: form.shopName,
                materials: materials.length > 0 ? materials : undefined,
                location: form.location || undefined,
                description: form.description || undefined,
              });
            }} disabled={upsert.isPending}>
              <Save className="h-4 w-4 mr-2" />{upsert.isPending ? "Saving..." : "Save Profile"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
