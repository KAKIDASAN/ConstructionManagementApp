import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Building2, Briefcase, ShoppingCart, MessageSquare, Users, Package,
  BarChart3, HardHat, Truck, ArrowRight, Zap, Sparkles, Calculator,
  Box, ChevronRight, TrendingUp,
} from "lucide-react";
import { useLocation } from "wouter";
import { useEffect } from "react";

const roleLabels: Record<string, string> = {
  user: "New User",
  house_owner: "House Owner",
  engineer: "Engineer",
  worker: "Worker",
  supplier: "Supplier",
  admin: "Administrator",
};

const roleTaglines: Record<string, string> = {
  house_owner: "Build your dream home with intelligent tools",
  engineer: "Design, estimate, and manage with precision",
  worker: "Find jobs and grow your career",
  supplier: "Manage orders and grow your business",
  admin: "Monitor and manage the platform",
};

export default function Home() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const stats = trpc.dashboard.stats.useQuery(undefined, { enabled: !!user });

  useEffect(() => {
    if (user && user.role === "user") {
      setLocation("/role-select");
    }
  }, [user, setLocation]);

  if (!user) return null;
  if (user.role === "user") return null;

  const statCards = getStatCards(user.role, stats.data);

  return (
    <div className="space-y-8">
      {/* ═══ HERO SECTION — "The Tesla of Construction" ═══ */}
      <div className="relative overflow-hidden rounded-2xl min-h-[340px] flex items-center">
        {/* Background with construction/blueprint overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#0b0f1a] via-[#0f1629] to-[#0b1a2e]" />
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }} />
        {/* Blueprint-style right side decoration */}
        <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-10">
          <svg viewBox="0 0 400 300" className="w-full h-full" fill="none" stroke="rgba(59,130,246,0.5)" strokeWidth="0.5">
            <rect x="50" y="30" width="120" height="80" />
            <rect x="200" y="50" width="80" height="60" />
            <rect x="50" y="140" width="200" height="100" />
            <line x1="50" y1="30" x2="170" y2="30" strokeDasharray="4 4" />
            <line x1="50" y1="110" x2="170" y2="110" strokeDasharray="4 4" />
            <line x1="50" y1="140" x2="250" y2="140" strokeDasharray="4 4" />
            <line x1="50" y1="240" x2="250" y2="240" strokeDasharray="4 4" />
            <circle cx="300" cy="200" r="40" strokeDasharray="6 3" />
            <line x1="280" y1="200" x2="320" y2="200" />
            <line x1="300" y1="180" x2="300" y2="220" />
          </svg>
        </div>
        {/* Glow */}
        <div className="absolute top-1/3 right-1/4 w-[300px] h-[200px] rounded-full opacity-15 blur-[100px]"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.5), transparent 70%)' }}
        />

        <div className="relative z-10 p-6 md:p-10 max-w-2xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 mb-6">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-semibold tracking-widest uppercase text-blue-400">
              AI-Powered Construction Platform
            </span>
          </div>

          {/* Hero Title */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] mb-5">
            The <span className="text-blue-500">Tesla</span> of<br />
            Construction
          </h1>

          {/* Subtitle */}
          <p className="text-gray-400 text-base md:text-lg leading-relaxed max-w-lg mb-8">
            Build your dream home in Tamil Nadu with AI-driven design,
            modular construction, and smart automation. From concept to
            completion, all digitized.
          </p>

          {/* CTA Buttons */}
          <div className="flex items-center gap-4 flex-wrap">
            <button
              onClick={() => setLocation("/house-builder")}
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg shadow-blue-600/20 hover:shadow-blue-500/30"
            >
              Start Building
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setLocation("/ai-design")}
              className="inline-flex items-center gap-2 px-6 py-3 bg-transparent hover:bg-white/5 text-white font-semibold rounded-xl border border-white/10 hover:border-white/20 transition-all duration-200"
            >
              Try AI Design
              <Sparkles className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* ═══ DASHBOARD SECTION ═══ */}
      <div className="space-y-6">
        {/* Role Header */}
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs uppercase tracking-[0.15em] text-gray-500 font-medium">
            {roleLabels[user.role]} Dashboard
          </span>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
          {stats.isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-[#111827]/80 border border-white/[0.06] rounded-xl p-5">
                  <Skeleton className="h-4 w-20 mb-3" />
                  <Skeleton className="h-8 w-14" />
                </div>
              ))
            : statCards.map((card, i) => (
                <div
                  key={card.label}
                  className="bg-[#111827]/60 border border-white/[0.06] rounded-xl p-5 cursor-pointer hover:border-blue-500/20 hover:bg-[#111827]/80 transition-all duration-300 group"
                  onClick={() => setLocation(card.href)}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${
                      i === 0 ? 'bg-blue-500/15 text-blue-400' :
                      i === 1 ? 'bg-purple-500/15 text-purple-400' :
                      i === 2 ? 'bg-emerald-500/15 text-emerald-400' :
                      'bg-amber-500/15 text-amber-400'
                    }`}>
                      <card.icon className="h-5 w-5" />
                    </div>
                    <ChevronRight className="h-4 w-4 text-gray-600 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all duration-300" />
                  </div>
                  <p className="text-xs uppercase tracking-wider text-gray-500 font-medium mb-1">
                    {card.label}
                  </p>
                  <p className="text-3xl font-bold tracking-tight">
                    {card.value}
                  </p>
                </div>
              ))}
        </div>

        {/* Quick Actions */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Zap className="h-4 w-4 text-blue-400" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
              Quick Actions
            </h2>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {getQuickActions(user.role).map((action) => (
              <div
                key={action.label}
                className="bg-[#111827]/60 border border-white/[0.06] rounded-xl p-4 cursor-pointer hover:border-blue-500/20 hover:bg-[#111827]/80 transition-all duration-300 group"
                onClick={() => setLocation(action.href)}
              >
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl bg-blue-500/10 border border-blue-500/10 flex items-center justify-center shrink-0 group-hover:bg-blue-500/15 transition-all duration-300">
                    <action.icon className="h-5 w-5 text-blue-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm group-hover:text-blue-400 transition-colors duration-300">
                      {action.label}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {action.description}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-gray-600 group-hover:text-blue-400 group-hover:translate-x-1 transition-all duration-300 shrink-0" />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Platform Status */}
        <div className="bg-[#111827]/60 border border-white/[0.06] rounded-xl p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-emerald-500/15 flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-medium">Platform Status</p>
                <p className="text-xs text-gray-500">All systems operational</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs text-emerald-400 font-medium">Online</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getStatCards(role: string, data: any) {
  const d = data ?? { projects: 0, jobs: 0, orders: 0, messages: 0 };
  switch (role) {
    case "house_owner":
    case "engineer":
      return [
        { label: "Projects", value: d.projects, icon: Building2, href: "/projects" },
        { label: "Jobs Posted", value: d.jobs, icon: Briefcase, href: "/jobs" },
        { label: "Orders", value: d.orders, icon: ShoppingCart, href: "/orders" },
        { label: "Messages", value: d.messages, icon: MessageSquare, href: "/messages" },
      ];
    case "worker":
      return [
        { label: "My Jobs", value: d.jobs, icon: HardHat, href: "/my-jobs" },
        { label: "Messages", value: d.messages, icon: MessageSquare, href: "/messages" },
        { label: "Orders", value: d.orders, icon: ShoppingCart, href: "/orders" },
        { label: "Available", value: d.projects, icon: Building2, href: "/available-jobs" },
      ];
    case "supplier":
      return [
        { label: "Orders", value: d.orders, icon: Package, href: "/incoming-orders" },
        { label: "Messages", value: d.messages, icon: MessageSquare, href: "/messages" },
        { label: "Jobs", value: d.jobs, icon: Briefcase, href: "/incoming-orders" },
        { label: "Projects", value: d.projects, icon: Building2, href: "/supplier-profile" },
      ];
    default:
      return [
        { label: "Projects", value: d.projects, icon: Building2, href: "/projects" },
        { label: "Jobs", value: d.jobs, icon: Briefcase, href: "/jobs" },
        { label: "Orders", value: d.orders, icon: ShoppingCart, href: "/orders" },
        { label: "Messages", value: d.messages, icon: MessageSquare, href: "/messages" },
      ];
  }
}

function getQuickActions(role: string) {
  switch (role) {
    case "house_owner":
      return [
        { label: "Create Project", description: "Start a new construction project", icon: Building2, href: "/projects" },
        { label: "Find Workers", description: "Browse available workers", icon: Users, href: "/find-workers" },
        { label: "Order Materials", description: "Browse suppliers and order", icon: Truck, href: "/find-suppliers" },
        { label: "AI Design", description: "Generate designs with AI", icon: Sparkles, href: "/ai-design" },
      ];
    case "engineer":
      return [
        { label: "Manage Projects", description: "View and manage projects", icon: Building2, href: "/projects" },
        { label: "Cost Estimation", description: "Calculate construction costs", icon: Calculator, href: "/cost-estimation" },
        { label: "AI Design", description: "Generate architectural designs", icon: Sparkles, href: "/ai-design" },
        { label: "House Builder", description: "Design modular house layouts", icon: Box, href: "/house-builder" },
      ];
    case "worker":
      return [
        { label: "Browse Jobs", description: "Find available construction jobs", icon: Briefcase, href: "/available-jobs" },
        { label: "Update Profile", description: "Manage your skills and availability", icon: HardHat, href: "/worker-profile" },
      ];
    case "supplier":
      return [
        { label: "Manage Shop", description: "Update your shop and materials", icon: Truck, href: "/supplier-profile" },
        { label: "View Orders", description: "Check incoming material orders", icon: Package, href: "/incoming-orders" },
      ];
    default:
      return [
        { label: "Get Started", description: "Set up your account", icon: Building2, href: "/role-select" },
      ];
  }
}
