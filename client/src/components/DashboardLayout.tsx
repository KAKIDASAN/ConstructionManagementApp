import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { useState, useEffect, useMemo } from "react";
import {
  Home, Building2, Cpu, BarChart3, Users, Package,
  MessageSquare, FolderOpen, Settings, Menu, X, LogOut,
  ChevronDown, Target, Smartphone, LayoutDashboard, Search,
  Briefcase, ShoppingCart, UserCircle, Store, HardHat,
  Hammer, Truck, Shield, Sparkles, Calculator, FileImage,
  Boxes, Box, Pencil, ChevronRight, FileSignature,
  FileText, TrendingUp, ClipboardList, UserCheck, DollarSign,
  Bell, ScrollText,
} from "lucide-react";
import { Button } from "./ui/button";

type MenuItem = {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  path: string;
};

type MenuSection = {
  title?: string;
  items: MenuItem[];
};

function getMenuSections(role: string): MenuSection[] {
  switch (role) {
    case "house_owner":
      return [
        {
          items: [
            { icon: Home, label: "Home", path: "/" },
            { icon: Boxes, label: "3D Builder", path: "/house-builder" },
            { icon: Sparkles, label: "AI Design", path: "/ai-design" },
            { icon: BarChart3, label: "Tracking", path: "/cost-estimation" },
            { icon: Target, label: "Leads", path: "/find-workers" },
            { icon: Smartphone, label: "Smart Home", path: "/settings" },
            { icon: Shield, label: "Admin", path: "/admin/users" },
          ],
        },
        {
          title: "Management",
          items: [
            { icon: LayoutDashboard, label: "Dashboard", path: "/" },
            { icon: FolderOpen, label: "My Projects", path: "/projects" },
            { icon: Search, label: "Find Workers", path: "/find-workers" },
            { icon: Package, label: "Find Materials", path: "/find-suppliers" },
            { icon: Calculator, label: "Cost Estimation", path: "/cost-estimation" },
            { icon: Pencil, label: "2D Drawing", path: "/drawing" },
            { icon: Box, label: "3D View", path: "/3d-view" },
            { icon: Briefcase, label: "Jobs", path: "/jobs" },
            { icon: ShoppingCart, label: "Orders", path: "/orders" },
            { icon: FileImage, label: "Files", path: "/files" },
            { icon: MessageSquare, label: "Messages", path: "/messages" },
          ],
        },
        {
          title: "Projects",
          items: [
            { icon: ScrollText, label: "Contracts", path: "/contracts" },
            { icon: TrendingUp, label: "Progress", path: "/progress" },
            { icon: ClipboardList, label: "Reports", path: "/reports" },
          ],
        },
        {
          title: "People",
          items: [
            { icon: HardHat, label: "Subcontractors", path: "/subcontractors" },
            { icon: UserCheck, label: "Assignments", path: "/assignments" },
          ],
        },
        {
          title: "Finance",
          items: [
            { icon: DollarSign, label: "Financials", path: "/financials" },
          ],
        },
        {
          title: "System",
          items: [
            { icon: FileText, label: "Documents", path: "/documents" },
            { icon: Bell, label: "Notifications", path: "/notifications" },
            { icon: Settings, label: "Settings", path: "/settings" },
          ],
        },
      ];
    case "engineer":
      return [
        {
          items: [
            { icon: Home, label: "Home", path: "/" },
            { icon: Boxes, label: "3D Builder", path: "/house-builder" },
            { icon: Sparkles, label: "AI Design", path: "/ai-design" },
            { icon: BarChart3, label: "Tracking", path: "/cost-estimation" },
          ],
        },
        {
          title: "Management",
          items: [
            { icon: LayoutDashboard, label: "Dashboard", path: "/" },
            { icon: FolderOpen, label: "My Projects", path: "/projects" },
            { icon: Search, label: "Find Workers", path: "/find-workers" },
            { icon: Package, label: "Find Materials", path: "/find-suppliers" },
            { icon: Calculator, label: "Cost Estimation", path: "/cost-estimation" },
            { icon: Pencil, label: "2D Drawing", path: "/drawing" },
            { icon: Box, label: "3D View", path: "/3d-view" },
            { icon: Briefcase, label: "Jobs", path: "/jobs" },
            { icon: MessageSquare, label: "Messages", path: "/messages" },
          ],
        },
        {
          title: "Projects",
          items: [
            { icon: ScrollText, label: "Contracts", path: "/contracts" },
            { icon: TrendingUp, label: "Progress", path: "/progress" },
            { icon: ClipboardList, label: "Reports", path: "/reports" },
          ],
        },
        {
          title: "People",
          items: [
            { icon: HardHat, label: "Subcontractors", path: "/subcontractors" },
            { icon: UserCheck, label: "Assignments", path: "/assignments" },
          ],
        },
        {
          title: "Finance",
          items: [
            { icon: DollarSign, label: "Financials", path: "/financials" },
          ],
        },
        {
          title: "System",
          items: [
            { icon: FileText, label: "Documents", path: "/documents" },
            { icon: Bell, label: "Notifications", path: "/notifications" },
            { icon: Settings, label: "Settings", path: "/settings" },
          ],
        },
      ];
    case "worker":
      return [
        {
          items: [
            { icon: Home, label: "Home", path: "/" },
            { icon: LayoutDashboard, label: "Dashboard", path: "/" },
            { icon: Briefcase, label: "Available Jobs", path: "/available-jobs" },
            { icon: Hammer, label: "My Jobs", path: "/my-jobs" },
            { icon: HardHat, label: "My Profile", path: "/worker-profile" },
            { icon: MessageSquare, label: "Messages", path: "/messages" },
            { icon: Settings, label: "Settings", path: "/settings" },
          ],
        },
      ];
    case "supplier":
      return [
        {
          items: [
            { icon: Home, label: "Home", path: "/" },
            { icon: LayoutDashboard, label: "Dashboard", path: "/" },
            { icon: Truck, label: "My Shop", path: "/supplier-profile" },
            { icon: Package, label: "Incoming Orders", path: "/incoming-orders" },
            { icon: MessageSquare, label: "Messages", path: "/messages" },
            { icon: Settings, label: "Settings", path: "/settings" },
          ],
        },
      ];
    case "admin":
      return [
        {
          items: [
            { icon: Home, label: "Home", path: "/" },
            { icon: Boxes, label: "3D Builder", path: "/house-builder" },
            { icon: Sparkles, label: "AI Design", path: "/ai-design" },
            { icon: BarChart3, label: "Tracking", path: "/cost-estimation" },
            { icon: Target, label: "Leads", path: "/find-workers" },
            { icon: Smartphone, label: "Smart Home", path: "/settings" },
            { icon: Shield, label: "Admin", path: "/admin/users" },
          ],
        },
        {
          title: "Management",
          items: [
            { icon: LayoutDashboard, label: "Dashboard", path: "/" },
            { icon: FolderOpen, label: "My Projects", path: "/projects" },
            { icon: Search, label: "Find Workers", path: "/find-workers" },
            { icon: Package, label: "Find Materials", path: "/find-suppliers" },
            { icon: Calculator, label: "Cost Estimation", path: "/cost-estimation" },
            { icon: Pencil, label: "2D Drawing", path: "/drawing" },
            { icon: Box, label: "3D View", path: "/3d-view" },
            { icon: Briefcase, label: "Jobs", path: "/jobs" },
            { icon: ShoppingCart, label: "Orders", path: "/orders" },
            { icon: FileImage, label: "Files", path: "/files" },
            { icon: MessageSquare, label: "Messages", path: "/messages" },
          ],
        },
        {
          title: "Projects",
          items: [
            { icon: ScrollText, label: "Contracts", path: "/contracts" },
            { icon: TrendingUp, label: "Progress", path: "/progress" },
            { icon: ClipboardList, label: "Reports", path: "/reports" },
          ],
        },
        {
          title: "People",
          items: [
            { icon: HardHat, label: "Subcontractors", path: "/subcontractors" },
            { icon: UserCheck, label: "Assignments", path: "/assignments" },
          ],
        },
        {
          title: "Finance",
          items: [
            { icon: DollarSign, label: "Financials", path: "/financials" },
          ],
        },
        {
          title: "System",
          items: [
            { icon: FileText, label: "Documents", path: "/documents" },
            { icon: Bell, label: "Notifications", path: "/notifications" },
            { icon: Settings, label: "Settings", path: "/settings" },
          ],
        },
        {
          title: "Admin Panel",
          items: [
            { icon: Users, label: "All Users", path: "/admin/users" },
            { icon: FolderOpen, label: "All Projects", path: "/admin/projects" },
            { icon: BarChart3, label: "Analytics", path: "/admin/analytics" },
          ],
        },
      ];
    default:
      return [
        {
          items: [
            { icon: Home, label: "Home", path: "/" },
          ],
        },
      ];
  }
}

const roleLabels: Record<string, string> = {
  user: "NEW",
  house_owner: "OWNER",
  engineer: "ENGINEER",
  worker: "WORKER",
  supplier: "SUPPLIER",
  admin: "ADMIN",
};

const roleBadgeColors: Record<string, string> = {
  user: "text-gray-400",
  house_owner: "text-blue-400",
  engineer: "text-purple-400",
  worker: "text-amber-400",
  supplier: "text-emerald-400",
  admin: "text-red-400",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const userRole = user?.role || "user";
  const menuSections = useMemo(() => getMenuSections(userRole), [userRole]);

  // Close sidebar on navigation
  useEffect(() => {
    setSidebarOpen(false);
  }, [location]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0f1a] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 text-sm">Loading BuildAI...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0b0f1a] flex items-center justify-center relative overflow-hidden">
        {/* Background grid */}
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
          backgroundSize: '60px 60px'
        }} />
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full opacity-20 blur-[120px]"
          style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.4), transparent 70%)' }}
        />
        <div className="flex flex-col items-center gap-10 p-8 max-w-md w-full relative z-10">
          <div className="flex flex-col items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <Building2 className="h-8 w-8 text-blue-500" />
            </div>
            <div className="text-center">
              <h1 className="text-3xl font-bold tracking-tight text-white">
                Build<span className="text-blue-500">AI</span>
              </h1>
              <p className="text-xs uppercase tracking-[0.25em] text-gray-500 mt-1">
                Tamil Nadu
              </p>
            </div>
          </div>
          <div className="bg-[#111827]/80 backdrop-blur-xl rounded-2xl p-8 w-full border border-white/5">
            <div className="flex flex-col items-center gap-5">
              <h2 className="text-lg font-semibold text-white">Welcome Back</h2>
              <p className="text-sm text-gray-400 text-center">
                Sign in to access the intelligent construction management platform.
              </p>
              <Button
                onClick={() => { window.location.href = getLoginUrl(); }}
                size="lg"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white rounded-xl h-12 text-sm font-semibold"
              >
                Sign In
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </div>
          <p className="text-xs text-gray-600 text-center">
            Powered by AI &middot; Built for the Future
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0f1a] text-white">
      {/* ═══ TOP NAVBAR ═══ */}
      <header className="fixed top-0 left-0 right-0 z-50 h-14 bg-[#111827]/95 backdrop-blur-xl border-b border-white/[0.06] flex items-center justify-between px-4">
        {/* Left: Hamburger + MENU + Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 rounded-lg hover:bg-white/5 transition-colors"
            aria-label="Toggle menu"
          >
            {sidebarOpen ? (
              <X className="w-5 h-5 text-gray-400" />
            ) : (
              <Menu className="w-5 h-5 text-gray-400" />
            )}
          </button>
          <span className="text-[11px] text-gray-500 font-medium tracking-widest uppercase hidden sm:block">
            MENU
          </span>

          {/* Logo */}
          <div
            className="flex items-center gap-2.5 ml-2 cursor-pointer"
            onClick={() => setLocation("/")}
          >
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/20">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-[17px] font-bold tracking-tight text-white">
                Build<span className="text-blue-500">AI</span>
              </span>
              <span className="text-[8px] text-blue-400/70 font-semibold tracking-[0.2em] mt-0.5 uppercase">
                Tamil Nadu
              </span>
            </div>
          </div>
        </div>

        {/* Right: E-Sign + User Profile + Logout */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setLocation("/esign")}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium rounded-lg transition-colors ${
              location.startsWith("/esign")
                ? "bg-blue-500/15 text-blue-400"
                : "text-gray-400 hover:text-white hover:bg-white/[0.04]"
            }`}
          >
            <FileSignature className="w-4 h-4" />
            <span className="hidden sm:inline">E-Sign</span>
          </button>
          <div className="w-px h-6 bg-white/[0.08] hidden sm:block" />
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold text-white uppercase">
              {user?.name?.[0] || "U"}
            </div>
            <div className="hidden sm:flex flex-col items-end leading-none">
              <span className="text-sm font-medium text-white">
                {user?.name || "User"}
              </span>
              <span className={`text-[10px] font-bold tracking-wider mt-0.5 ${roleBadgeColors[userRole] || "text-gray-400"}`}>
                {roleLabels[userRole] || userRole?.toUpperCase()}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-gray-500 hidden sm:block" />
          </div>
          <button
            onClick={() => logout()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* ═══ SIDEBAR OVERLAY ═══ */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        className={`fixed top-14 left-0 z-40 h-[calc(100vh-3.5rem)] w-64 bg-[#111827]/98 backdrop-blur-xl border-r border-white/[0.06] transform transition-transform duration-300 ease-in-out overflow-y-auto ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <nav className="py-3 px-3 pb-6">
          {menuSections.map((section, si) => (
            <div key={si}>
              {/* Section divider + title */}
              {si > 0 && (
                <div className="my-3 px-1">
                  <div className="border-t border-white/[0.06]" />
                  {section.title && (
                    <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-gray-500 mt-3 mb-1 px-3">
                      {section.title}
                    </p>
                  )}
                </div>
              )}
              {/* Menu items */}
              <div className="space-y-0.5">
                {section.items.map((item, i) => {
                  const isActive =
                    (item.path === "/" && location === "/") ||
                    (item.path !== "/" && location === item.path);
                  return (
                    <button
                      key={`${si}-${item.label}-${i}`}
                      onClick={() => {
                        setLocation(item.path);
                        setSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-200 ${
                        isActive
                          ? "bg-blue-500/10 text-blue-400"
                          : "text-gray-400 hover:text-white hover:bg-white/[0.04]"
                      }`}
                    >
                      <item.icon className={`w-[18px] h-[18px] shrink-0 ${isActive ? "text-blue-400" : "text-gray-500"}`} />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      {/* ═══ MAIN CONTENT ═══ */}
      <main className="pt-14 min-h-screen">
        <div className="p-4 md:p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
