import React from "react";

/**
 * Filter bar for transactions ledger.
 *
 * @param {{
 *   search: string,
 *   onSearchChange: (val: string) => void,
 *   statusFilter: string,
 *   onStatusFilterChange: (val: string) => void,
 *   methodFilter: string,
 *   onMethodFilterChange: (val: string) => void,
 *   totalRecords: number
 * }} props
 */
export function TransactionFilterBar({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  methodFilter,
  onMethodFilterChange,
  totalRecords,
}) {
  return (
    <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-[#141416] p-4 rounded-xl border border-[#27272A]">
      {/* Search Input */}
      <div className="relative flex-1 max-w-sm">
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by member, email, or txn ref..."
          className="w-full bg-[#1E1E22] border border-[#27272A] rounded-lg px-3.5 py-2 text-xs text-[#F4F4F5] placeholder-[#8A8D93] focus:outline-none focus:ring-1 focus:ring-[#C8102E] focus:border-[#C8102E]"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A8D93] hover:text-[#F4F4F5] text-xs font-bold"
          >
            ×
          </button>
        )}
      </div>

      {/* Method Dropdown & Status Chips */}
      <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
        <select
          value={methodFilter}
          onChange={(e) => onMethodFilterChange(e.target.value)}
          className="bg-[#1E1E22] border border-[#27272A] rounded-lg px-3 py-1.5 text-xs text-[#F4F4F5] focus:outline-none focus:ring-1 focus:ring-[#C8102E]"
        >
          <option value="all">All Methods</option>
          <option value="UPI">UPI</option>
          <option value="CARD">Card</option>
          <option value="NET_BANKING">Net Banking</option>
        </select>

        <div className="flex items-center bg-[#0B0B0C] border border-[#27272A] p-1 rounded-xl overflow-x-auto">
          {[
            { id: "all", label: "All" },
            { id: "COMPLETED", label: "Completed" },
            { id: "PARTIALLY_REFUNDED", label: "Part. Refunded" },
            { id: "REFUNDED", label: "Refunded" },
            { id: "FAILED", label: "Failed" },
          ].map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => onStatusFilterChange(st.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                statusFilter === st.id
                  ? "bg-[#C8102E] text-white font-semibold"
                  : "text-[#8A8D93] hover:text-[#F4F4F5]"
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        <span className="text-xs text-[#A1A1AA] font-mono bg-[#1E1E22] px-2.5 py-1.5 rounded-lg border border-[#27272A]">
          {totalRecords} records
        </span>
      </div>
    </div>
  );
}

