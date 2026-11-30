import React from "react";
import { formatDate, formatCurrency } from "../../utils/formatters.js";
import { CalendarClock, Clock } from "lucide-react";

/**
 * Queued Renewals Card for Members.
 * Renders scheduled upcoming subscriptions.
 */
export function QueuedRenewalsCard({ queuedRenewals = [] }) {
  if (queuedRenewals.length === 0) return null;

  return (
    <div className="bg-[#141416] border border-[#27272A] rounded-xl p-5 space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-400 flex items-center justify-center shrink-0">
          <CalendarClock className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-base font-bold font-display uppercase text-[#F4F4F5]">
            Upcoming Scheduled Renewals ({queuedRenewals.length})
          </h3>
          <p className="text-xs text-[#8A8D93]">
            These passes are scheduled to activate automatically upon current pass expiration
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {queuedRenewals.map((renewal) => (
          <div
            key={renewal.subscriptionId}
            className="p-3.5 rounded-xl bg-[#1E1E22] border border-[#27272A] flex flex-col justify-between gap-2"
          >
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 rounded-md text-[11px]">
                  {renewal.categoryName}
                </span>
                <span className="font-bold text-[#F4F4F5] tabular-nums">
                  {formatCurrency(renewal.finalAmount, renewal.currency)}
                </span>
              </div>
              <div className="font-bold text-sm text-[#F4F4F5]">
                {renewal.planName}
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[#8A8D93] pt-1.5 border-t border-[#27272A] tabular-nums">
              <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>Starts on: <strong className="text-[#F4F4F5]">{formatDate(renewal.startDate)}</strong></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default QueuedRenewalsCard;
