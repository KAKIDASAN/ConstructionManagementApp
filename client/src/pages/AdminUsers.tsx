import { trpc } from "@/lib/trpc";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Users , Zap } from "lucide-react";

const roleColors: Record<string, string> = {
  admin: "bg-red-500/10 text-red-400",
  owner: "bg-blue-500/10 text-blue-400",
  engineer: "bg-purple-500/10 text-purple-400",
  worker: "bg-yellow-500/10 text-yellow-400",
  supplier: "bg-green-500/10 text-green-400",
  user: "bg-gray-500/10 text-gray-400",
};

export default function AdminUsers() {
  const users = trpc.dashboard.allUsers.useQuery();
  const stats = trpc.dashboard.adminStats.useQuery();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight font-[var(--font-display)]">User Management</h1>
        <p className="text-muted-foreground mt-1">Admin panel for managing all platform users</p>
      </div>

      {stats.data && (
        <div className="grid gap-4 md:grid-cols-4">
          <div className="tesla-glass rounded-xl"><div className="p-4 text-center"><p className="text-2xl font-bold">{stats.data.users ?? 0}</p><p className="text-sm text-muted-foreground">Total Users</p></div></div>
          <div className="tesla-glass rounded-xl"><div className="p-4 text-center"><p className="text-2xl font-bold">{stats.data.projects ?? 0}</p><p className="text-sm text-muted-foreground">Total Projects</p></div></div>
          <div className="tesla-glass rounded-xl"><div className="p-4 text-center"><p className="text-2xl font-bold">{stats.data.jobs ?? 0}</p><p className="text-sm text-muted-foreground">Total Jobs</p></div></div>
          <div className="tesla-glass rounded-xl"><div className="p-4 text-center"><p className="text-2xl font-bold">{stats.data.orders ?? 0}</p><p className="text-sm text-muted-foreground">Total Orders</p></div></div>
        </div>
      )}

      {users.isLoading ? (
        <Skeleton className="h-64" />
      ) : !users.data?.length ? (
        <div className="tesla-glass rounded-xl"><div className="flex flex-col items-center justify-center py-12"><Users className="h-12 w-12 text-muted-foreground/50 mb-4" /><h3 className="font-semibold">No users yet</h3></div></div>
      ) : (
        <div className="tesla-glass rounded-xl">
          <div className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Last Active</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.data.map((u: any) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-mono text-xs">{u.id}</TableCell>
                    <TableCell className="font-medium">{u.name || "—"}</TableCell>
                    <TableCell className="text-sm">{u.email || "—"}</TableCell>
                    <TableCell><Badge variant="outline" className={`capitalize ${roleColors[u.role] ?? ""}`}>{u.role}</Badge></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{u.lastSignedIn ? new Date(u.lastSignedIn).toLocaleDateString() : "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}
