import { Bell, CheckCheck, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function Notifications() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Bell className="w-7 h-7 text-amber-400" />
            Notifications
          </h1>
          <p className="text-sm text-gray-400 mt-1">Stay updated on project activities and alerts</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="border-white/[0.08] text-gray-400 hover:text-white"
            onClick={() => toast.info("Mark all read — Feature coming soon")}
          >
            <CheckCheck className="w-4 h-4 mr-1.5" />
            Mark All Read
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="border-white/[0.08] text-gray-400 hover:text-white"
            onClick={() => toast.info("Notification settings — Feature coming soon")}
          >
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="bg-[#111827] border border-white/[0.06] rounded-xl p-12 text-center">
        <Bell className="w-12 h-12 text-gray-600 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">No Notifications</h3>
        <p className="text-sm text-gray-400 max-w-md mx-auto">
          You're all caught up! Notifications about project updates, contract changes, assignment alerts, and payment reminders will appear here.
        </p>
      </div>
    </div>
  );
}
