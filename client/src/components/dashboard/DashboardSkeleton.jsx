import React from "react";

/**
 * Accessible Dark Noir Iron Dashboard Loading Skeleton.
 *
 * @param {{
 *   role?: 'admin'|'trainer'|'member'
 * }} props
 */
export function DashboardSkeleton({ role = "member" }) {
  return (
    <div className="space-y-6 animate-pulse max-w-7xl mx-auto" aria-busy="true" aria-label="Loading dashboard metrics">
      {/* Top Banner Skeleton */}
      <div className="h-28 bg-[#141416] border border-[#27272A] rounded-xl w-full" />

      {/* KPI Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 bg-[#141416] border border-[#27272A] rounded-xl p-5 space-y-2">
            <div className="h-3 bg-[#1E1E22] rounded w-1/2" />
            <div className="h-8 bg-[#1E1E22] rounded w-3/4" />
          </div>
        ))}
      </div>

      {/* Two Column Grid Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-72 bg-[#141416] border border-[#27272A] rounded-xl" />
        <div className="h-72 bg-[#141416] border border-[#27272A] rounded-xl" />
      </div>

      {/* Bottom Table Skeleton */}
      <div className="h-64 bg-[#141416] border border-[#27272A] rounded-xl" />
    </div>
  );
}

export default DashboardSkeleton;
