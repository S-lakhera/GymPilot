import React from "react";
import { formatDate } from "../../utils/formatters.js";
import { Calendar, Clock, CheckCircle, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../utils/constants.js";

/**
 * Secondary Active Passes Grid for Members.
 * Renders concurrent active passes in other categories.
 */
export function SecondaryPassGrid({ passes = [], queuedRenewals = [] }) {
  if (passes.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold font-display text-[#F4F4F5] uppercase tracking-normal">
          Additional Active Passes ({passes.length})
        </h3>
        <Link
          to={ROUTES.PASSES}
          className="text-xs font-semibold text-[#C8102E] hover:text-[#E01536] transition-colors"
        >
          View All Passes
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {passes.map((pass) => {
          const hasQueued = queuedRenewals.some(
            (q) => q.categoryName === pass.categoryName
          );
          const isExpiring = pass.daysRemaining <= 7;

          return (
            <div
              key={pass.subscriptionId}
              className="bg-[#141416] border border-[#27272A] rounded-xl p-4 hover:border-[#3F3F46] transition-colors flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="px-2 py-0.5 rounded-md bg-[#1E1E22] border border-[#27272A] text-[#8A8D93] text-[11px] font-semibold">
                    {pass.categoryName}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md border tabular-nums ${
                      isExpiring
                        ? "bg-orange-500/10 text-orange-400 border-orange-500/25"
                        : "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
                    }`}
                  >
                    <Clock className="w-3 h-3" />
                    {pass.daysRemaining} days left
                  </span>
                </div>

                <h4 className="text-base font-bold font-display uppercase text-[#F4F4F5]">
                  {pass.planName}
                </h4>
                <div className="flex items-center gap-1.5 text-xs text-[#8A8D93] mt-1 tabular-nums">
                  <Calendar className="w-3.5 h-3.5 text-[#C8102E]" />
                  Until {formatDate(pass.endDate)}
                </div>
              </div>

              <div className="pt-2.5 border-t border-[#27272A] flex items-center justify-between">
                {hasQueued ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400">
                    <CheckCircle className="w-3.5 h-3.5" /> Renewal Queued
                  </span>
                ) : (
                  <Link
                    to={ROUTES.PASSES}
                    className="text-xs font-bold text-[#C8102E] hover:text-[#E01536] inline-flex items-center gap-1 ml-auto"
                  >
                    Renew <ArrowRight className="w-3 h-3" />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default SecondaryPassGrid;
