import React from "react";
import { formatDate, formatCurrency } from "../../utils/formatters.js";

/**
 * Card representing a queued upcoming renewal pass.
 */
export function QueuedPassCard({ pass, onRequestCancel, cancelling = false }) {
  return (
    <div className="bg-[#141416] border border-amber-500/30 rounded-xl p-5 relative overflow-hidden flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/25">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 mr-1.5" />
            Queued Renewal
          </span>
          <span className="text-xs font-medium text-[#8A8D93] bg-[#1E1E22] border border-[#27272A] px-2 py-0.5 rounded-md">
            {pass.category_name || "General"}
          </span>
        </div>

        <h3 className="text-xl font-bold text-[#F4F4F5] font-display uppercase tracking-[0.03em]">
          {pass.plan_name}
        </h3>

        <div className="mt-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/25 text-xs text-amber-300 tabular-nums">
          Scheduled to activate automatically when your current pass expires on{" "}
          <span className="font-semibold text-amber-200">{formatDate(pass.start_date)}</span>.
        </div>

        <div className="mt-4 space-y-1.5 text-xs text-[#8A8D93] tabular-nums">
          <div className="flex justify-between">
            <span>Scheduled Start</span>
            <span className="font-medium text-[#F4F4F5]">{formatDate(pass.start_date)}</span>
          </div>
          <div className="flex justify-between">
            <span>Scheduled End</span>
            <span className="font-medium text-[#F4F4F5]">{formatDate(pass.end_date)}</span>
          </div>
          {pass.discount_code && (
            <div className="flex justify-between text-emerald-400 pt-1">
              <span>Promo Code Applied</span>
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

        <button
          type="button"
          onClick={() => onRequestCancel(pass)}
          disabled={cancelling}
          className="inline-flex items-center justify-center px-3.5 py-2 rounded-lg text-xs font-semibold bg-rose-950/60 hover:bg-rose-900/70 text-rose-300 border border-rose-500/30 transition-colors disabled:opacity-50"
        >
          Cancel Pass
        </button>
      </div>
    </div>
  );
}
