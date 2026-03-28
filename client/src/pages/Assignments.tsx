import { UserCheck, Plus, Calendar, User, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function Assignments() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <UserCheck className="w-7 h-7 text-cyan-400" />
            Assignments
          </h1>
          <p className="text-sm text-gray-400 mt-1">Assign workers and subcontractors to projects and tasks</p>
        </div>
        <Button
          onClick={() => toast.info("Create Assignment — Feature coming soon")}
          className="bg-blue-600 hover:bg-blue-500 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Assignment
        </Button>
      </div>

      <div className="bg-[#111827] border border-white/[0.06] rounded-xl p-12 text-center">
        <UserCheck className="w-12 h-12 text-gray-600 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">No Assignments Created</h3>
        <p className="text-sm text-gray-400 max-w-md mx-auto">
          Create assignments to allocate subcontractors and workers to specific projects, tasks, and timelines.
        </p>
        <Button
          onClick={() => toast.info("Create Assignment — Feature coming soon")}
          className="mt-6 bg-blue-600 hover:bg-blue-500 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create First Assignment
        </Button>
      </div>
    </div>
  );
}
