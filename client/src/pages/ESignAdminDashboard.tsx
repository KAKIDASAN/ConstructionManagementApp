import { useState } from "react";
import {
  Shield,
  Users,
  Plus,
  Trash2,
  ArrowLeft,
  FileSignature,
  Building2,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { toast } from "sonner";

export default function ESignAdminDashboard() {
  const [, setLocation] = useLocation();
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUser, setNewUser] = useState({
    username: "",
    password: "",
    role: "staff" as "admin" | "staff",
    displayName: "",
    department: "",
  });

  const { data: users, refetch } = trpc.esign.listUsers.useQuery();
  const createUser = trpc.esign.createUser.useMutation({
    onSuccess: () => {
      toast.success("User created successfully");
      setShowAddUser(false);
      setNewUser({ username: "", password: "", role: "staff", displayName: "", department: "" });
      refetch();
    },
    onError: (err: any) => toast.error(err.message || "Failed to create user"),
  });
  const deleteUser = trpc.esign.deleteUser.useMutation({
    onSuccess: () => {
      toast.success("User deleted");
      refetch();
    },
    onError: (err: any) => toast.error(err.message || "Failed to delete user"),
  });

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.username || !newUser.password) {
      toast.error("Username and password are required");
      return;
    }
    createUser.mutate(newUser);
  };

  const adminUsers = users?.filter((u: any) => u.role === "admin") ?? [];
  const staffUsers = users?.filter((u: any) => u.role === "staff") ?? [];

  return (
    <div className="min-h-[calc(100vh-3.5rem)] p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button
            onClick={() => setLocation("/esign")}
            className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <Shield className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">E-Sign Admin Dashboard</h1>
              <p className="text-xs text-gray-400">Manage users and signature workflows</p>
            </div>
          </div>
        </div>
        <Button
          onClick={() => setShowAddUser(!showAddUser)}
          className="bg-blue-600 hover:bg-blue-500 text-white gap-2"
        >
          <UserPlus className="w-4 h-4" />
          Add User
        </Button>
      </div>

      {/* Add User Form */}
      {showAddUser && (
        <div className="rounded-2xl border border-white/[0.08] bg-[#0f1729]/80 p-6 mb-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-blue-400" />
            Create New E-Sign User
          </h3>
          <form onSubmit={handleCreateUser} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Username *</label>
              <input
                type="text"
                value={newUser.username}
                onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                placeholder="Enter username"
                className="w-full px-3 py-2.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-gray-500 focus:outline-none focus:border-blue-500/50"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Password *</label>
              <input
                type="text"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                placeholder="Enter password"
                className="w-full px-3 py-2.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-gray-500 focus:outline-none focus:border-blue-500/50"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Role *</label>
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value as "admin" | "staff" })}
                className="w-full px-3 py-2.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-sm focus:outline-none focus:border-blue-500/50"
              >
                <option value="staff" className="bg-[#0a0f1e]">Staff</option>
                <option value="admin" className="bg-[#0a0f1e]">Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Display Name</label>
              <input
                type="text"
                value={newUser.displayName}
                onChange={(e) => setNewUser({ ...newUser, displayName: e.target.value })}
                placeholder="Full name"
                className="w-full px-3 py-2.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-gray-500 focus:outline-none focus:border-blue-500/50"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">Department</label>
              <input
                type="text"
                value={newUser.department}
                onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                placeholder="e.g. Engineering"
                className="w-full px-3 py-2.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white text-sm placeholder-gray-500 focus:outline-none focus:border-blue-500/50"
              />
            </div>
            <div className="flex items-end gap-2">
              <Button type="submit" disabled={createUser.isPending} className="bg-blue-600 hover:bg-blue-500 text-white">
                {createUser.isPending ? "Creating..." : "Create User"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setShowAddUser(false)} className="text-gray-400">
                Cancel
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="rounded-xl border border-white/[0.08] bg-[#0f1729]/80 p-5">
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-5 h-5 text-blue-400" />
            <span className="text-sm text-gray-400">Total Users</span>
          </div>
          <p className="text-2xl font-bold text-white">{users?.length ?? 0}</p>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#0f1729]/80 p-5">
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-5 h-5 text-blue-400" />
            <span className="text-sm text-gray-400">Admins</span>
          </div>
          <p className="text-2xl font-bold text-white">{adminUsers.length}</p>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#0f1729]/80 p-5">
          <div className="flex items-center gap-3 mb-2">
            <Building2 className="w-5 h-5 text-emerald-400" />
            <span className="text-sm text-gray-400">Staff</span>
          </div>
          <p className="text-2xl font-bold text-white">{staffUsers.length}</p>
        </div>
      </div>

      {/* Users Table */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#0f1729]/80 overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.06] flex items-center gap-2">
          <FileSignature className="w-5 h-5 text-blue-400" />
          <h2 className="text-lg font-semibold text-white">E-Sign Users</h2>
        </div>
        {!users || users.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-400">No E-Sign users yet</p>
            <p className="text-sm text-gray-500 mt-1">Click "Add User" to create the first user</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Username</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Display Name</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Role</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Department</th>
                  <th className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Created</th>
                  <th className="text-right px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user: any) => (
                  <tr key={user.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4 text-sm text-white font-medium">{user.username}</td>
                    <td className="px-6 py-4 text-sm text-gray-300">{user.displayName || "—"}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          user.role === "admin"
                            ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                            : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        }`}
                      >
                        {user.role === "admin" ? "Admin" : "Staff"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-300">{user.department || "—"}</td>
                    <td className="px-6 py-4 text-sm text-gray-400">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => {
                          if (confirm("Delete this user?")) {
                            deleteUser.mutate({ id: user.id });
                          }
                        }}
                        className="text-red-400 hover:text-red-300 transition-colors p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
