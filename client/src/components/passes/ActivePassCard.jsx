import React from "react";
import { Link } from "react-router-dom";
import { formatDate, formatCurrency, getDaysRemaining } from "../../utils/formatters.js";
import { ROUTES } from "../../utils/constants.js";

/**
 * Card representing an active gym membership pass.
 */
export function ActivePassCard({ pass }) {
  const daysRemaining = getDaysRemaining(pass.end_date);
  const isExpiringSoon = daysRemaining <= 7;

  return (
    <div
      className="bg-[#141416] border border-[#27272A] rounded-xl p-5 hover:border-[#3F3F46] transition-colors flex flex-col justify-between relative overflow-hidden"
      style={{
        backgroundImage:
          "radial-gradient(circle at top right, rgba(200,16,46,0.1), transparent 55%)",
      }}
    >
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
            Active Pass
          </span>
          <span className="text-xs font-medium text-[#8A8D93] bg-[#1E1E22] border border-[#27272A] px-2 py-0.5 rounded-md">
            {pass.category_name || "General"}
          </span>
        </div>

        <h3 className="text-xl font-bold text-[#F4F4F5] font-display uppercase tracking-[0.03em]">
          {pass.plan_name}
        </h3>

        <div className="mt-3 flex items-baseline gap-2 tabular-nums">
          <span
            className={`text-sm font-semibold ${
              isExpiringSoon ? "text-orange-400" : "text-emerald-400"
            }`}
          >
            {daysRemaining === 0
              ? "Expiring today"
              : `Expires in ${daysRemaining} day${daysRemaining === 1 ? "" : "s"}`}
          </span>
        </div>

        <div className="mt-4 pt-3 border-t border-[#27272A] space-y-1.5 text-xs text-[#8A8D93] tabular-nums">
          <div className="flex justify-between">
            <span>Pass Start Date</span>
            <span className="font-medium text-[#F4F4F5]">{formatDate(pass.start_date)}</span>
          </div>
          <div className="flex justify-between">
            <span>Pass End Date</span>
            <span className="font-medium text-[#F4F4F5]">{formatDate(pass.end_date)}</span>
          </div>
          {pass.discount_code && (
            <div className="flex justify-between text-emerald-400 pt-1">
              <span>Discount Applied</span>
              <span className="font-mono">{pass.discount_code}</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-[#27272A] flex items-center justify-between">
        <div>
          <div className="text-[11px] text-[#8A8D93] uppercase tracking-wider">Fee Paid</div>
          <div className="font-display text-xl font-bold text-[#F4F4F5] tabular-nums">
            {formatCurrency(pass.price_paid ?? pass.final_amount)}
          </div>
        </div>

        <Link
          to={`${ROUTES.PLANS}?category=${pass.category_id || ""}`}
          className="btn-primary text-xs px-4 py-2"
        >
          Renew Pass
        </Link>
      </div>
    </div>
  );
}
