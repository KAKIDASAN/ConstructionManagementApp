import { Button } from "@/components/ui/button";
import { Home, Zap } from "lucide-react";
import { useLocation } from "wouter";

export default function NotFound() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center space-y-6 max-w-md px-4">
        <div className="inline-flex items-center justify-center h-20 w-20 rounded-2xl bg-primary/10 border border-primary/20 mx-auto tesla-glow">
          <Zap className="h-10 w-10 text-primary" />
        </div>
        <div>
          <h1 className="text-6xl font-bold font-[var(--font-display)] text-primary tesla-text-glow">404</h1>
          <h2 className="text-xl font-semibold mt-2 font-[var(--font-display)]">Page Not Found</h2>
          <p className="text-muted-foreground mt-2">
            Sorry, the page you are looking for doesn't exist. It may have been moved or deleted.
          </p>
        </div>
        <Button onClick={() => setLocation("/")} className="tesla-btn rounded-xl gap-2 h-11 px-6">
          <Home className="h-4 w-4" />Go Home
        </Button>
      </div>
    </div>
  );
}
