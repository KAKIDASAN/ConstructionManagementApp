import { trpc } from "@/lib/trpc";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { User, Save , Zap } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function WorkerProfile() {
  const utils = trpc.useUtils();
  const profile = trpc.workers.myProfile.useQuery();
  const upsert = trpc.workers.upsertProfile.useMutation({
    onSuccess: () => { utils.workers.myProfile.invalidate(); toast.success("Profile saved!"); },
    onError: (e) => toast.error(e.message),
  });

  const [form, setForm] = useState({ skill: "", experience: "", dailyWage: "", availability: "available", bio: "", location: "" });

  useEffect(() => {
    if (profile.data) {
      setForm({
        skill: profile.data.skill || "",
        experience: String(profile.data.experience ?? ""),
        dailyWage: profile.data.dailyWage || "",
        availability: profile.data.availability || "available",
        bio: profile.data.bio || "",
        location: profile.data.location || "",
      });
    }
  }, [profile.data]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight font-[var(--font-display)]">My Worker Profile</h1>
        <p className="text-muted-foreground mt-1">Manage your worker profile visible to house owners</p>
      </div>

      {profile.isLoading ? (
        <Skeleton className="h-64" />
      ) : (
        <div className="tesla-glass rounded-xl">
          <div className="mb-4">
            <h3 className="font-semibold text-sm flex items-center gap-2"><User className="h-5 w-5" />Profile Details</h3>
          </div>
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-sm font-medium">Primary Skill *</label>
                <Input placeholder="e.g. Mason, Electrician, Plumber" value={form.skill} onChange={(e) => setForm({ ...form, skill: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Experience (years)</label>
                <Input type="number" placeholder="e.g. 5" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Daily Wage (INR)</label>
                <Input type="number" placeholder="e.g. 800" value={form.dailyWage} onChange={(e) => setForm({ ...form, dailyWage: e.target.value })} />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Availability</label>
                <Select value={form.availability} onValueChange={(v) => setForm({ ...form, availability: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="busy">Busy</SelectItem>
                    <SelectItem value="unavailable">Unavailable</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Location</label>
                <Input placeholder="e.g. Mumbai, Maharashtra" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Bio</label>
              <Textarea placeholder="Describe your skills and experience..." value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3} />
            </div>
            <Button onClick={() => {
              if (!form.skill.trim()) return toast.error("Skill is required");
              upsert.mutate({
                skill: form.skill,
                experience: form.experience ? Number(form.experience) : undefined,
                dailyWage: form.dailyWage || undefined,
                availability: form.availability as any,
                bio: form.bio || undefined,
                location: form.location || undefined,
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
