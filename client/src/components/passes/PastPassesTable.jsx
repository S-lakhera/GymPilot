import React from "react";
import { Link } from "react-router-dom";
import { formatDate, formatCurrency } from "../../utils/formatters.js";
import { ROUTES } from "../../utils/constants.js";

/**
 * Historical passes ledger table for completed and cancelled subscriptions.
 */
export function PastPassesTable({ passes }) {
  if (!passes || passes.length === 0) {
    return (
      <div className="text-center py-12 px-4 rounded-xl border border-[#27272A] bg-[#141416]">
        <p className="text-sm text-[#8A8D93]">No past or expired passes found in this view.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[#27272A] bg-[#141416]">
      <table className="w-full text-left text-xs">
        <thead className="bg-[#1E1E22]/60 text-[#8A8D93] uppercase tracking-wider font-semibold text-[11px] border-b border-[#27272A]">
          <tr>
            <th className="py-3.5 px-4">Membership Plan</th>
            <th className="py-3.5 px-4">Category</th>
            <th className="py-3.5 px-4">Active Period</th>
            <th className="py-3.5 px-4">Amount</th>
            <th className="py-3.5 px-4">Status</th>
            <th className="py-3.5 px-4 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#27272A] text-[#F4F4F5]">
          {passes.map((pass) => {
            const isCancelled = pass.status === "cancelled";
            return (
              <tr key={pass.id} className="hover:bg-[#1E1E22]/50 transition-colors">
                <td className="py-3.5 px-4 font-semibold text-[#F4F4F5]">
                  {pass.plan_name}
                  <div className="text-[10px] text-[#8A8D93] font-mono font-normal">
                    Ref #{pass.id}
                  </div>
                </td>
                <td className="py-3.5 px-4 text-[#8A8D93]">
                  {pass.category_name || "General"}
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap text-[#8A8D93] tabular-nums">
                  {formatDate(pass.start_date)} – {formatDate(pass.end_date)}
                </td>
                <td className="py-3.5 px-4 font-bold text-[#F4F4F5] tabular-nums">
                  {formatCurrency(pass.price_paid ?? pass.final_amount)}
                </td>
                <td className="py-3.5 px-4">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold capitalize border ${
                      isCancelled
                        ? "bg-rose-950/60 text-rose-300 border-rose-500/30"
                        : "bg-[#1E1E22] text-[#8A8D93] border-[#27272A]"
                    }`}
                  >
                    {pass.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right">
                  <Link
                    to={`${ROUTES.PLANS}?category=${pass.category_id || ""}`}
                    className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold text-[#C8102E] hover:text-[#E01536] hover:bg-[#1E1E22] transition-colors"
                  >
                    Re-subscribe →
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
