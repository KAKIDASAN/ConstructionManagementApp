import { TrendingUp, Calendar, CheckCircle2, Clock, AlertTriangle } from "lucide-react";

export default function Progress() {
  const milestones = [
    { label: "Foundation", status: "completed", date: "—" },
    { label: "Framing", status: "completed", date: "—" },
    { label: "Roofing", status: "in-progress", date: "—" },
    { label: "Electrical", status: "pending", date: "—" },
    { label: "Plumbing", status: "pending", date: "—" },
    { label: "Interior Finish", status: "pending", date: "—" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <TrendingUp className="w-7 h-7 text-emerald-400" />
          Project Progress
        </h1>
        <p className="text-sm text-gray-400 mt-1">Track construction milestones and timelines</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#111827] border border-white/[0.06] rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span className="text-sm text-gray-400">Completed</span>
          </div>
          <p className="text-2xl font-bold text-white">2 / 6</p>
        </div>
        <div className="bg-[#111827] border border-white/[0.06] rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-5 h-5 text-amber-400" />
            <span className="text-sm text-gray-400">In Progress</span>
          </div>
          <p className="text-2xl font-bold text-white">1</p>
        </div>
        <div className="bg-[#111827] border border-white/[0.06] rounded-xl p-5">
          <div className="flex items-center gap-3 mb-2">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            <span className="text-sm text-gray-400">Delayed</span>
          </div>
          <p className="text-2xl font-bold text-white">0</p>
        </div>
      </div>

      {/* Milestones Timeline */}
      <div className="bg-[#111827] border border-white/[0.06] rounded-xl p-6">
        <h2 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-blue-400" />
          Milestones
        </h2>
        <div className="space-y-4">
          {milestones.map((m, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className={`w-3 h-3 rounded-full shrink-0 ${
                m.status === "completed" ? "bg-emerald-400" :
                m.status === "in-progress" ? "bg-amber-400 animate-pulse" :
                "bg-gray-600"
              }`} />
              <div className="flex-1 flex items-center justify-between">
                <span className={`text-sm font-medium ${
                  m.status === "completed" ? "text-gray-400 line-through" :
                  m.status === "in-progress" ? "text-white" :
                  "text-gray-500"
                }`}>{m.label}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  m.status === "completed" ? "bg-emerald-500/10 text-emerald-400" :
                  m.status === "in-progress" ? "bg-amber-500/10 text-amber-400" :
                  "bg-gray-500/10 text-gray-500"
                }`}>
                  {m.status === "completed" ? "Done" : m.status === "in-progress" ? "Active" : "Pending"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
