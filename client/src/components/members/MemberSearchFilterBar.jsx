import React from "react";

/**
 * Search and status filter bar for the Admin Member Directory.
 *
 * @param {{
 *   search: string,
 *   onSearchChange: (value: string) => void,
 *   statusFilter: 'all'|'active'|'inactive',
 *   onStatusFilterChange: (status: 'all'|'active'|'inactive') => void,
 *   totalRecords: number
 * }} props
 */
export function MemberSearchFilterBar({
  search,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  totalRecords,
}) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-[#141416] p-4 rounded-xl border border-[#27272A]">
      {/* Search Input */}
      <div className="relative flex-1 max-w-md">
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by name, email, or phone..."
          className="w-full bg-[#1E1E22] border border-[#27272A] rounded-lg px-4 py-2 text-xs text-[#F4F4F5] placeholder-[#8A8D93] focus:outline-none focus:ring-1 focus:ring-[#C8102E] focus:border-[#C8102E] transition-all"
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

      {/* Status Filter Buttons & Total Records Badge */}
      <div className="flex items-center gap-2 self-start sm:self-auto">
        <div className="flex items-center bg-[#0B0B0C] border border-[#27272A] p-1 rounded-xl">
          <button
            type="button"
            onClick={() => onStatusFilterChange("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              statusFilter === "all"
                ? "bg-[#C8102E] text-white font-semibold shadow-sm"
                : "text-[#8A8D93] hover:text-[#F4F4F5]"
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => onStatusFilterChange("active")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              statusFilter === "active"
                ? "bg-[#C8102E] text-white font-semibold shadow-sm"
                : "text-[#8A8D93] hover:text-[#F4F4F5]"
            }`}
          >
            Active
          </button>
          <button
            type="button"
            onClick={() => onStatusFilterChange("inactive")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              statusFilter === "inactive"
                ? "bg-rose-600 text-white font-semibold shadow-sm"
                : "text-[#8A8D93] hover:text-[#F4F4F5]"
            }`}
          >
            Inactive
          </button>
        </div>

        <span className="text-xs text-[#A1A1AA] font-mono bg-[#1E1E22] px-2.5 py-1.5 rounded-lg border border-[#27272A]">
          {totalRecords} member{totalRecords === 1 ? "" : "s"}
        </span>
      </div>
    </div>
  );
}

