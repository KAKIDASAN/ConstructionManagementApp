import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Building2, HardHat, Truck, Compass, Zap, ChevronRight } from "lucide-react";
import { useLocation } from "wouter";
import { toast } from "sonner";

const roles = [
  {
    value: "house_owner" as const,
    label: "House Owner",
    description: "Build your dream home. Manage projects, hire workers, order materials.",
    icon: Building2,
    color: "from-primary/20 to-primary/5 border-primary/20 hover:border-primary/40",
    iconColor: "text-primary bg-primary/15",
  },
  {
    value: "engineer" as const,
    label: "Engineer",
    description: "Design and manage construction projects. Use AI tools and cost estimation.",
    icon: Compass,
    color: "from-chart-2/20 to-chart-2/5 border-chart-2/20 hover:border-chart-2/40",
    iconColor: "text-chart-2 bg-chart-2/15",
  },
  {
    value: "worker" as const,
    label: "Worker",
    description: "Find construction jobs. Showcase your skills and get hired.",
    icon: HardHat,
    color: "from-chart-4/20 to-chart-4/5 border-chart-4/20 hover:border-chart-4/40",
    iconColor: "text-chart-4 bg-chart-4/15",
  },
  {
    value: "supplier" as const,
    label: "Supplier",
    description: "Sell construction materials. Manage your shop and fulfill orders.",
    icon: Truck,
    color: "from-chart-3/20 to-chart-3/5 border-chart-3/20 hover:border-chart-3/40",
    iconColor: "text-chart-3 bg-chart-3/15",
  },
];

export default function RoleSelect() {
  const { user, refresh } = useAuth();
  const [, setLocation] = useLocation();
  const setRole = trpc.auth.setRole.useMutation({
    onSuccess: () => {
      toast.success("Role set successfully!");
      refresh();
      setLocation("/");
    },
    onError: (err) => toast.error(err.message),
  });

  if (!user) return null;
  if (user.role !== "user") {
    setLocation("/");
    return null;
  }

  return (
    <div className="max-w-2xl mx-auto py-12 px-4 space-y-10">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-primary/10 border border-primary/20 mx-auto tesla-glow">
          <Zap className="h-7 w-7 text-primary" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight font-[var(--font-display)]">
          Welcome to Build<span className="text-primary tesla-text-glow">AI</span>
        </h1>
        <p className="text-muted-foreground max-w-md mx-auto">
          Choose your role to unlock your personalized dashboard. You can change this later in settings.
        </p>
      </div>

      {/* Role Cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        {roles.map((role) => (
          <button
            key={role.value}
            className={`relative overflow-hidden rounded-xl border bg-gradient-to-br ${role.color} p-6 text-left transition-all duration-300 group hover:scale-[1.02] hover:shadow-lg hover:shadow-primary/5 active:scale-[0.98] disabled:opacity-50`}
            onClick={() => setRole.mutate({ role: role.value })}
            disabled={setRole.isPending}
          >
            <div className="space-y-4">
              <div className={`h-12 w-12 rounded-xl ${role.iconColor} flex items-center justify-center transition-transform duration-300 group-hover:scale-110`}>
                <role.icon className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-foreground">{role.label}</h3>
                  <ChevronRight className="h-4 w-4 text-muted-foreground/30 group-hover:text-foreground/50 group-hover:translate-x-0.5 transition-all duration-300" />
                </div>
                <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{role.description}</p>
              </div>
            </div>
            {/* Subtle glow on hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.02] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
          </button>
        ))}
      </div>

      <p className="text-center text-xs text-muted-foreground/40">
        Powered by AI &middot; Built for the Future of Construction
      </p>
    </div>
  );
}
