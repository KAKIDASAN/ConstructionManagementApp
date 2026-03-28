import { ScrollText, Plus, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function Contracts() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <ScrollText className="w-7 h-7 text-blue-400" />
            Contracts
          </h1>
          <p className="text-sm text-gray-400 mt-1">Manage construction contracts and agreements</p>
        </div>
        <Button
          onClick={() => toast.info("Create Contract — Feature coming soon")}
          className="bg-blue-600 hover:bg-blue-500 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Contract
        </Button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            placeholder="Search contracts..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#1a2236] border border-white/[0.08] rounded-lg text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-blue-500/50"
          />
        </div>
        <Button variant="outline" className="border-white/[0.08] text-gray-400 hover:text-white">
          <Filter className="w-4 h-4 mr-2" />
          Filter
        </Button>
      </div>

      {/* Empty State */}
      <div className="bg-[#111827] border border-white/[0.06] rounded-xl p-12 text-center">
        <ScrollText className="w-12 h-12 text-gray-600 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">No Contracts Yet</h3>
        <p className="text-sm text-gray-400 max-w-md mx-auto">
          Create your first construction contract to manage agreements, scope of work, and payment terms with contractors and subcontractors.
        </p>
        <Button
          onClick={() => toast.info("Create Contract — Feature coming soon")}
          className="mt-6 bg-blue-600 hover:bg-blue-500 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Create First Contract
        </Button>
      </div>
    </div>
  );
}
