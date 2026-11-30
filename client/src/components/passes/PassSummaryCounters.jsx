import React from "react";
import { ShieldCheck, Clock, History, Wallet } from "lucide-react";
import { formatCurrency } from "../../utils/formatters.js";

/**
 * Metric summary card displaying pass lifecycle totals.
 */
export function PassSummaryCounters({ counters }) {
  const items = [
    {
      label: "Active Passes",
      value: counters.active,
      color: "text-emerald-400",
      description: "Live access memberships",
      icon: ShieldCheck,
    },
    {
      label: "Queued Renewals",
      value: counters.queued,
      color: "text-amber-400",
      description: "Auto-activates on expiry",
      icon: Clock,
    },
    {
      label: "Completed & Past",
      value: counters.past,
      color: "text-[#8A8D93]",
      description: "Expired or cancelled passes",
      icon: History,
    },
    {
      label: "Total Invested",
      value: formatCurrency(counters.totalInvested),
      color: "text-[#F4F4F5]",
      description: "Cumulative pass expenditure",
      icon: Wallet,
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {items.map((item, idx) => {
        const Icon = item.icon;
        return (
          <div
            key={idx}
            className="p-4 sm:p-5 rounded-xl border border-[#27272A] bg-[#141416] hover:border-[#3F3F46] transition-colors"
          >
            <div className="flex items-center justify-between gap-2 text-xs uppercase tracking-wider text-[#8A8D93] font-semibold">
              <span className="truncate">{item.label}</span>
              <div className="w-8 h-8 rounded-lg bg-[#1E1E22] text-[#C8102E] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <div className={`mt-2 text-3xl font-bold font-display tabular-nums ${item.color}`}>
              {item.value}
            </div>
            <div className="mt-1 text-xs text-[#8A8D93] truncate">
              {item.description}
            </div>
          </div>
        );
      })}
    </div>
  );
}
