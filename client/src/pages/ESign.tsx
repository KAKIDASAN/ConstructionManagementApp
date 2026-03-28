import { useState } from "react";
import {
  Shield,
  Users,
  ArrowLeft,
  Eye,
  EyeOff,
  FileSignature,
  Lock,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { toast } from "sonner";

type ESignRole = null | "admin" | "staff";

export default function ESign() {
  const [selectedRole, setSelectedRole] = useState<ESignRole>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [, setLocation] = useLocation();

  const loginMutation = trpc.esign.login.useMutation({
    onSuccess: (data) => {
      toast.success(`Logged in as ${selectedRole === "admin" ? "Admin" : "Staff"}`);
      if (selectedRole === "admin") {
        setLocation("/esign/admin-dashboard");
      } else {
        setLocation("/esign/staff-dashboard");
      }
    },
    onError: (err) => {
      toast.error(err.message || "Invalid credentials");
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      toast.error("Please enter both username and password");
      return;
    }
    setIsLoading(true);
    loginMutation.mutate(
      { username: username.trim(), password: password.trim(), role: selectedRole! },
      { onSettled: () => setIsLoading(false) }
    );
  };

  const handleBack = () => {
    setSelectedRole(null);
    setUsername("");
    setPassword("");
    setShowPassword(false);
  };

  // ── Role Selection Screen ──
  if (!selectedRole) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-4">
        <div className="w-full max-w-2xl">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 mb-4">
              <FileSignature className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">E-Sign Portal</h1>
            <p className="text-gray-400 text-sm">
              Select your role to access the electronic signature system
            </p>
          </div>

          {/* Role Selection Boxes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Admin Panel Box */}
            <button
              onClick={() => setSelectedRole("admin")}
              className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0f1729]/80 p-8 text-left transition-all duration-300 hover:border-blue-500/40 hover:bg-[#111d35]/80 hover:shadow-[0_0_30px_rgba(59,130,246,0.1)]"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative">
                <div className="w-14 h-14 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-5 group-hover:bg-blue-500/20 transition-colors">
                  <Shield className="w-7 h-7 text-blue-400" />
                </div>
                <h2 className="text-xl font-semibold text-white mb-2">Admin Panel</h2>
                <p className="text-sm text-gray-400 leading-relaxed">
                  Manage documents, users, and signature workflows with full administrative access.
                </p>
                <div className="mt-5 flex items-center gap-2 text-blue-400 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Continue as Admin</span>
                  <ArrowLeft className="w-4 h-4 rotate-180" />
                </div>
              </div>
            </button>

            {/* Staff Box */}
            <button
              onClick={() => setSelectedRole("staff")}
              className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0f1729]/80 p-8 text-left transition-all duration-300 hover:border-emerald-500/40 hover:bg-[#0f2420]/80 hover:shadow-[0_0_30px_rgba(16,185,129,0.1)]"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="relative">
                <div className="w-14 h-14 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-5 group-hover:bg-emerald-500/20 transition-colors">
                  <Users className="w-7 h-7 text-emerald-400" />
                </div>
                <h2 className="text-xl font-semibold text-white mb-2">Staff</h2>
                <p className="text-sm text-gray-400 leading-relaxed">
                  Sign documents, view assigned tasks, and manage your signature profile.
                </p>
                <div className="mt-5 flex items-center gap-2 text-emerald-400 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  <span>Continue as Staff</span>
                  <ArrowLeft className="w-4 h-4 rotate-180" />
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Login Form Screen ──
  const isAdmin = selectedRole === "admin";
  const accentColor = isAdmin ? "blue" : "emerald";
  const RoleIcon = isAdmin ? Shield : Users;

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Back Button */}
        <button
          onClick={handleBack}
          className="flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to role selection</span>
        </button>

        {/* Login Card */}
        <div className={`rounded-2xl border border-white/[0.08] bg-[#0f1729]/80 p-8 backdrop-blur-sm`}>
          {/* Card Header */}
          <div className="text-center mb-8">
            <div
              className={`inline-flex items-center justify-center w-14 h-14 rounded-xl mb-4 ${
                isAdmin
                  ? "bg-blue-500/10 border border-blue-500/20"
                  : "bg-emerald-500/10 border border-emerald-500/20"
              }`}
            >
              <RoleIcon
                className={`w-7 h-7 ${isAdmin ? "text-blue-400" : "text-emerald-400"}`}
              />
            </div>
            <h2 className="text-2xl font-bold text-white mb-1">
              {isAdmin ? "Admin Login" : "Staff Login"}
            </h2>
            <p className="text-sm text-gray-400">
              Enter your credentials to access the E-Sign{" "}
              {isAdmin ? "admin panel" : "portal"}
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-500" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your username"
                  autoComplete="username"
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-[18px] h-[18px] text-gray-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full pl-11 pr-12 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-gray-500 text-sm focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/30 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-[18px] h-[18px]" />
                  ) : (
                    <Eye className="w-[18px] h-[18px]" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLoading}
              className={`w-full py-3 rounded-xl font-medium text-sm transition-all ${
                isAdmin
                  ? "bg-blue-600 hover:bg-blue-500 text-white"
                  : "bg-emerald-600 hover:bg-emerald-500 text-white"
              }`}
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <Lock className="w-4 h-4" />
                  Sign In as {isAdmin ? "Admin" : "Staff"}
                </span>
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
