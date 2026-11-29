import React from "react";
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
    },
    {
      label: "Queued Renewals",
      value: counters.queued,
      color: "text-amber-400",
      description: "Auto-activates on expiry",
    },
    {
      label: "Completed & Past",
      value: counters.past,
      color: "text-[#8A8D93]",
      description: "Expired or cancelled passes",
    },
    {
      label: "Total Invested",
      value: formatCurrency(counters.totalInvested),
      color: "text-[#F4F4F5]",
      description: "Cumulative pass expenditure",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {items.map((item, idx) => (
        <div
          key={idx}
          className="p-4 rounded-xl border border-[#27272A] bg-[#141416] hover:border-[#3F3F46] transition-colors"
        >
          <div className="text-xs uppercase tracking-wider text-[#8A8D93] font-semibold">
            {item.label}
          </div>
          <div className={`mt-2 text-3xl font-bold font-display tabular-nums ${item.color}`}>
            {item.value}
          </div>
          <div className="mt-1 text-xs text-[#8A8D93] truncate">
            {item.description}
          </div>
        </div>
      ))}
    </div>
  );
}
