import { ClipboardList, Download, FileBarChart, PieChart, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function Reports() {
  const reportTypes = [
    { icon: FileBarChart, title: "Project Summary", desc: "Overview of all active projects, budgets, and timelines", color: "text-blue-400 bg-blue-500/10" },
    { icon: PieChart, title: "Cost Breakdown", desc: "Detailed cost analysis by category: labor, materials, equipment", color: "text-purple-400 bg-purple-500/10" },
    { icon: TrendingUp, title: "Progress Report", desc: "Milestone completion rates and schedule adherence", color: "text-emerald-400 bg-emerald-500/10" },
    { icon: ClipboardList, title: "Contractor Performance", desc: "Subcontractor ratings, delivery times, and quality scores", color: "text-amber-400 bg-amber-500/10" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <ClipboardList className="w-7 h-7 text-purple-400" />
          Reports
        </h1>
        <p className="text-sm text-gray-400 mt-1">Generate and view construction project reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reportTypes.map((r, i) => (
          <div key={i} className="bg-[#111827] border border-white/[0.06] rounded-xl p-6 hover:border-white/[0.12] transition-colors">
            <div className="flex items-start gap-4">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${r.color}`}>
                <r.icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-semibold text-white">{r.title}</h3>
                <p className="text-sm text-gray-400 mt-1">{r.desc}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4 border-white/[0.08] text-gray-400 hover:text-white"
                  onClick={() => toast.info(`Generate ${r.title} — Feature coming soon`)}
                >
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                  Generate
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
