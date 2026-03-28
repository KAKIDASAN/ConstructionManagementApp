import { HardHat, Plus, Search, Star, Phone, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function Subcontractors() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <HardHat className="w-7 h-7 text-amber-400" />
            Subcontractors
          </h1>
          <p className="text-sm text-gray-400 mt-1">Manage your subcontractor directory and assignments</p>
        </div>
        <Button
          onClick={() => toast.info("Add Subcontractor — Feature coming soon")}
          className="bg-blue-600 hover:bg-blue-500 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Subcontractor
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          placeholder="Search subcontractors by name, trade, or location..."
          className="w-full pl-10 pr-4 py-2.5 bg-[#1a2236] border border-white/[0.08] rounded-lg text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-blue-500/50"
        />
      </div>

      <div className="bg-[#111827] border border-white/[0.06] rounded-xl p-12 text-center">
        <HardHat className="w-12 h-12 text-gray-600 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">No Subcontractors Added</h3>
        <p className="text-sm text-gray-400 max-w-md mx-auto">
          Add subcontractors to your directory to manage assignments, track performance, and streamline communication.
        </p>
        <Button
          onClick={() => toast.info("Add Subcontractor — Feature coming soon")}
          className="mt-6 bg-blue-600 hover:bg-blue-500 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add First Subcontractor
        </Button>
      </div>
    </div>
  );
}
