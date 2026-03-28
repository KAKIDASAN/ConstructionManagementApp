import {
  Users,
  ArrowLeft,
  FileSignature,
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useLocation } from "wouter";

export default function ESignStaffDashboard() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-[calc(100vh-3.5rem)] p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => setLocation("/esign")}
          className="flex items-center gap-2 text-gray-400 hover:text-white text-sm transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <Users className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">E-Sign Staff Dashboard</h1>
            <p className="text-xs text-gray-400">View and sign assigned documents</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8">
        <div className="rounded-xl border border-white/[0.08] bg-[#0f1729]/80 p-5">
          <div className="flex items-center gap-3 mb-2">
            <FileText className="w-5 h-5 text-blue-400" />
            <span className="text-sm text-gray-400">Total Documents</span>
          </div>
          <p className="text-2xl font-bold text-white">0</p>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#0f1729]/80 p-5">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-5 h-5 text-amber-400" />
            <span className="text-sm text-gray-400">Pending</span>
          </div>
          <p className="text-2xl font-bold text-white">0</p>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#0f1729]/80 p-5">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span className="text-sm text-gray-400">Signed</span>
          </div>
          <p className="text-2xl font-bold text-white">0</p>
        </div>
        <div className="rounded-xl border border-white/[0.08] bg-[#0f1729]/80 p-5">
          <div className="flex items-center gap-3 mb-2">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <span className="text-sm text-gray-400">Rejected</span>
          </div>
          <p className="text-2xl font-bold text-white">0</p>
        </div>
      </div>

      {/* Documents Section */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#0f1729]/80 overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.06] flex items-center gap-2">
          <FileSignature className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-semibold text-white">My Documents</h2>
        </div>
        <div className="p-12 text-center">
          <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No documents assigned yet</p>
          <p className="text-sm text-gray-500 mt-1">
            Documents assigned to you for signing will appear here
          </p>
        </div>
      </div>
    </div>
  );
}
