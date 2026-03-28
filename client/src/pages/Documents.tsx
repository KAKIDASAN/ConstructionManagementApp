import { FileText, Plus, Search, Upload, FolderOpen, File } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function Documents() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <FileText className="w-7 h-7 text-blue-400" />
            Documents
          </h1>
          <p className="text-sm text-gray-400 mt-1">Store and manage construction documents, permits, and blueprints</p>
        </div>
        <Button
          onClick={() => toast.info("Upload Document — Feature coming soon")}
          className="bg-blue-600 hover:bg-blue-500 text-white"
        >
          <Upload className="w-4 h-4 mr-2" />
          Upload
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
        <input
          type="text"
          placeholder="Search documents..."
          className="w-full pl-10 pr-4 py-2.5 bg-[#1a2236] border border-white/[0.08] rounded-lg text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-blue-500/50"
        />
      </div>

      {/* Folder categories */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {["Contracts", "Permits", "Blueprints", "Invoices"].map((folder) => (
          <button
            key={folder}
            onClick={() => toast.info(`${folder} folder — Feature coming soon`)}
            className="bg-[#111827] border border-white/[0.06] rounded-xl p-4 hover:border-white/[0.12] transition-colors text-left"
          >
            <FolderOpen className="w-8 h-8 text-amber-400/60 mb-2" />
            <p className="text-sm font-medium text-white">{folder}</p>
            <p className="text-xs text-gray-500 mt-0.5">0 files</p>
          </button>
        ))}
      </div>

      <div className="bg-[#111827] border border-white/[0.06] rounded-xl p-12 text-center">
        <File className="w-12 h-12 text-gray-600 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">No Documents Uploaded</h3>
        <p className="text-sm text-gray-400 max-w-md mx-auto">
          Upload construction documents, permits, blueprints, and invoices to keep everything organized in one place.
        </p>
      </div>
    </div>
  );
}
