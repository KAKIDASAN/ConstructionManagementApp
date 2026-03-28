import { DollarSign, TrendingUp, TrendingDown, Wallet, Receipt, ArrowUpRight, ArrowDownRight } from "lucide-react";

export default function Financials() {
  const summaryCards = [
    { label: "Total Budget", value: "₹0", icon: Wallet, color: "text-blue-400 bg-blue-500/10", trend: null },
    { label: "Total Spent", value: "₹0", icon: TrendingDown, color: "text-red-400 bg-red-500/10", trend: "0%" },
    { label: "Remaining", value: "₹0", icon: TrendingUp, color: "text-emerald-400 bg-emerald-500/10", trend: "100%" },
    { label: "Pending Invoices", value: "0", icon: Receipt, color: "text-amber-400 bg-amber-500/10", trend: null },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-3">
          <DollarSign className="w-7 h-7 text-emerald-400" />
          Financials
        </h1>
        <p className="text-sm text-gray-400 mt-1">Track budgets, expenses, invoices, and payments</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((c, i) => (
          <div key={i} className="bg-[#111827] border border-white/[0.06] rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${c.color}`}>
                <c.icon className="w-5 h-5" />
              </div>
              {c.trend && (
                <span className="text-xs text-gray-500">{c.trend}</span>
              )}
            </div>
            <p className="text-2xl font-bold text-white">{c.value}</p>
            <p className="text-xs text-gray-500 mt-1">{c.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-[#111827] border border-white/[0.06] rounded-xl p-8 text-center">
        <DollarSign className="w-12 h-12 text-gray-600 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">Financial Data Will Appear Here</h3>
        <p className="text-sm text-gray-400 max-w-md mx-auto">
          Once you create projects and contracts, financial data including budgets, expenses, invoices, and payment tracking will be displayed here.
        </p>
      </div>
    </div>
  );
}
