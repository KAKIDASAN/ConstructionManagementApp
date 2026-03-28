import { trpc } from "@/lib/trpc";

import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Users, Building2, Briefcase, ShoppingCart, TrendingUp, Activity,
  UserCheck, Truck, BarChart3, Zap } from "lucide-react";

const statCards = [
  { key: "users", label: "Total Users", icon: Users, color: "text-blue-400" },
  { key: "projects", label: "Total Projects", icon: Building2, color: "text-emerald-400" },
  { key: "jobs", label: "Total Jobs", icon: Briefcase, color: "text-amber-400" },
  { key: "orders", label: "Total Orders", icon: ShoppingCart, color: "text-purple-400" },
  { key: "workers", label: "Workers", icon: UserCheck, color: "text-cyan-400" },
  { key: "suppliers", label: "Suppliers", icon: Truck, color: "text-rose-400" },
] as const;

export default function Analytics() {
  const stats = trpc.dashboard.adminStats.useQuery();
  const users = trpc.dashboard.allUsers.useQuery();

  const roleCounts = (users.data ?? []).reduce<Record<string, number>>((acc, u) => {
    const role = u.role ?? "user";
    acc[role] = (acc[role] || 0) + 1;
    return acc;
  }, {});

  const roleLabels: Record<string, string> = {
    admin: "Admins",
    house_owner: "House Owners",
    engineer: "Engineers",
    worker: "Workers",
    supplier: "Suppliers",
    user: "New Users",
  };

  const roleColors: Record<string, string> = {
    admin: "bg-red-500/20 text-red-400 border-red-500/30",
    house_owner: "bg-blue-500/20 text-blue-400 border-blue-500/30",
    engineer: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
    worker: "bg-amber-500/20 text-amber-400 border-amber-500/30",
    supplier: "bg-purple-500/20 text-purple-400 border-purple-500/30",
    user: "bg-gray-500/20 text-gray-400 border-gray-500/30",
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <BarChart3 className="h-6 w-6 text-primary" />
          Platform Analytics
        </h1>
        <p className="text-muted-foreground mt-1">
          Overview of platform activity and user statistics.
        </p>
      </div>

      {/* Stats Grid */}
      {stats.isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {statCards.map(({ key, label, icon: Icon, color }) => (
            <div key={key} className="tesla-glass rounded-xl border-border/50">
              <div className="pt-5 pb-4 px-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                    {label}
                  </span>
                  <Icon className={`h-4 w-4 ${color}`} />
                </div>
                <p className="text-3xl font-bold tabular-nums">
                  {(stats.data as Record<string, number>)?.[key] ?? 0}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Role Distribution */}
      <div className="tesla-glass rounded-xl border-border/50 bg-card/50 backdrop-blur">
        <div className="mb-4">
          <h3 className="font-semibold text-sm flex items-center gap-2 text-lg">
            <Activity className="h-5 w-5 text-primary" />
            User Distribution by Role
          </h3>
        </div>
        <div>
          {users.isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 rounded-lg" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {Object.entries(roleLabels).map(([role, label]) => {
                const count = roleCounts[role] ?? 0;
                const total = users.data?.length ?? 1;
                const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={role} className="flex items-center gap-4">
                    <Badge variant="outline" className={`w-28 justify-center ${roleColors[role] ?? ""}`}>
                      {label}
                    </Badge>
                    <div className="flex-1">
                      <div className="h-8 bg-muted/30 rounded-lg overflow-hidden relative">
                        <div
                          className="h-full bg-primary/20 rounded-lg transition-all duration-700"
                          style={{ width: `${Math.max(pct, 2)}%` }}
                        />
                        <span className="absolute inset-0 flex items-center px-3 text-sm font-medium">
                          {count} user{count !== 1 ? "s" : ""}
                        </span>
                      </div>
                    </div>
                    <span className="text-sm text-muted-foreground w-12 text-right tabular-nums">
                      {pct}%
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Recent Users */}
      <div className="tesla-glass rounded-xl border-border/50 bg-card/50 backdrop-blur">
        <div className="mb-4">
          <h3 className="font-semibold text-sm flex items-center gap-2 text-lg">
            <TrendingUp className="h-5 w-5 text-primary" />
            Recent Users
          </h3>
        </div>
        <div>
          {users.isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 rounded-lg" />
              ))}
            </div>
          ) : !users.data?.length ? (
            <p className="text-muted-foreground text-center py-8">No users yet.</p>
          ) : (
            <div className="space-y-2">
              {(users.data ?? [])
                .slice()
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .slice(0, 10)
                .map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                        {(u.name ?? "U")[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{u.name ?? "Unnamed"}</p>
                        <p className="text-xs text-muted-foreground">{u.email ?? "No email"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className={`text-xs ${roleColors[u.role] ?? ""}`}>
                        {roleLabels[u.role] ?? u.role}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
