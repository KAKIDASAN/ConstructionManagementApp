import { useAuth } from "@/_core/hooks/useAuth";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Settings as SettingsIcon, User, Shield, LogOut , Zap } from "lucide-react";
import { useLocation } from "wouter";

export default function Settings() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight font-[var(--font-display)]">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account settings</p>
      </div>

      <div className="tesla-glass rounded-xl">
        <div className="mb-4">
          <h3 className="font-semibold text-sm flex items-center gap-2"><User className="h-5 w-5" />Account Information</h3>
        </div>
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm text-muted-foreground">Name</label>
              <p className="font-medium">{user?.name || "Not set"}</p>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Email</label>
              <p className="font-medium">{user?.email || "Not set"}</p>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Role</label>
              <div><Badge variant="secondary" className="capitalize">{user?.role || "user"}</Badge></div>
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Member Since</label>
              <p className="font-medium">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="tesla-glass rounded-xl">
        <div className="mb-4">
          <h3 className="font-semibold text-sm flex items-center gap-2"><Shield className="h-5 w-5" />Security</h3>
        </div>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">Authentication is managed through Manus OAuth. Your session is secured with HTTP-only cookies.</p>
          <Separator />
          <Button variant="destructive" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}
