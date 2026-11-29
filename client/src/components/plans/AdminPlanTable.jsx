import React from "react";
import { formatCurrency } from "../../utils/formatters.js";

/**
 * Admin membership plans data table.
 */
export function AdminPlanTable({ plans, onEditPlan, onToggleStatus }) {
  if (!plans || plans.length === 0) {
    return (
      <div className="text-center py-16 px-4 rounded-xl border border-[#27272A] bg-[#141416]">
        <p className="text-sm text-[#8A8D93]">
          No membership plans match your search or filter.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[#27272A] bg-[#141416]">
      <table className="w-full text-left text-xs">
        <thead className="bg-[#1E1E22]/60 text-[#8A8D93] uppercase tracking-wider font-semibold text-[11px] border-b border-[#27272A]">
          <tr>
            <th className="py-3.5 px-4">Plan Name</th>
            <th className="py-3.5 px-4">Category</th>
            <th className="py-3.5 px-4">Duration</th>
            <th className="py-3.5 px-4">Price</th>
            <th className="py-3.5 px-4">Status</th>
            <th className="py-3.5 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#27272A] text-[#F4F4F5]">
          {plans.map((plan) => {
            const isActive = Boolean(plan.is_active);

            return (
              <tr
                key={plan.id}
                className="hover:bg-[#1E1E22]/50 transition-colors"
              >
                <td className="py-3.5 px-4">
                  <div className="font-semibold text-[#F4F4F5] text-sm">
                    {plan.name}
                  </div>
                  {plan.description && (
                    <div className="text-[11px] text-[#8A8D93] max-w-sm truncate mt-0.5">
                      {plan.description}
                    </div>
                  )}
                </td>

                <td className="py-3.5 px-4">
                  <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#1E1E22] text-[#F4F4F5] border border-[#27272A]">
                    {plan.category_name || "General"}
                  </span>
                </td>

                <td className="py-3.5 px-4 text-[#8A8D93] font-medium tabular-nums">
                  {plan.duration_days} Day{plan.duration_days === 1 ? "" : "s"}
                </td>

                <td className="py-3.5 px-4 font-bold text-[#F4F4F5] tabular-nums">
                  {formatCurrency(plan.price)}
                </td>

                <td className="py-3.5 px-4">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                      isActive
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
                        : "bg-[#1E1E22] text-[#8A8D93] border-[#27272A]"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                        isActive ? "bg-emerald-400" : "bg-[#8A8D93]"
                      }`}
                    />
                    {isActive ? "Active" : "Archived"}
                  </span>
                </td>

                <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                  <button
                    type="button"
                    onClick={() => onEditPlan(plan)}
                    className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold text-[#F4F4F5] bg-[#1E1E22] hover:border-[#C8102E] border border-[#27272A] transition-colors"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleStatus(plan)}
                    className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                      isActive
                        ? "text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#1E1E22]"
                        : "text-emerald-400 hover:bg-emerald-500/10"
                    }`}
                  >
                    {isActive ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
