import React, { useState, useEffect, useRef } from "react";
import { formatCurrency, formatDate } from "../../utils/formatters.js";
import { StatusBadge } from "./StatusBadge.jsx";
import { ReceiptText, LayoutGrid, Table2 } from "lucide-react";
import { cn } from "../../utils/cn.js";

const DESKTOP_MEDIA_QUERY = "(min-width: 768px)";

function getInitialViewMode() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return "table";
  }
  return window.matchMedia(DESKTOP_MEDIA_QUERY).matches ? "table" : "card";
}

/**
 * Member Payment Receipts Ledger.
 * Scoped strictly to the member's personal payment history.
 * Supports switching between Card and Table layouts on all viewports,
 * defaulting to Card view on screens `< 768px` and Table view on `>= 768px`.
 */
export function MemberPaymentReceiptsTable({ payments = [] }) {
  const [viewMode, setViewMode] = useState(getInitialViewMode);
  const hasManualOverrideRef = useRef(false);

  // Sync default layout with viewport breakpoint changes unless manually overridden
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }

    const mediaQueryList = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const handleViewportChange = (e) => {
      if (!hasManualOverrideRef.current) {
        setViewMode(e.matches ? "table" : "card");
      }
    };

    if (typeof mediaQueryList.addEventListener === "function") {
      mediaQueryList.addEventListener("change", handleViewportChange);
      return () => mediaQueryList.removeEventListener("change", handleViewportChange);
    }

    if (typeof mediaQueryList.addListener === "function") {
      mediaQueryList.addListener(handleViewportChange);
      return () => mediaQueryList.removeListener(handleViewportChange);
    }

    return undefined;
  }, []);

  const handleSelectView = (mode) => {
    hasManualOverrideRef.current = true;
    setViewMode(mode);
  };

  return (
    <div className="bg-[#141416] border border-[#27272A] rounded-xl p-5 flex flex-col h-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-lg font-bold font-display uppercase text-[#F4F4F5] tracking-normal">
            Recent Payment Receipts
          </h2>
          <p className="text-xs text-[#8A8D93] mt-0.5">
            Your recent gym membership billing and checkout records
          </p>
        </div>

        {payments.length > 0 && (
          <div
            role="group"
            aria-label="Receipt layout view"
            className="inline-flex items-center p-1 rounded-lg bg-[#0B0B0C] border border-[#27272A] self-start sm:self-auto shrink-0"
          >
            <button
              type="button"
              onClick={() => handleSelectView("card")}
              aria-pressed={viewMode === "card"}
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors",
                viewMode === "card"
                  ? "bg-[#C8102E] text-white shadow-[0_0_12px_rgba(200,16,46,0.28)]"
                  : "text-[#8A8D93] hover:text-[#F4F4F5]"
              )}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cards</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectView("table")}
              aria-pressed={viewMode === "table"}
              className={cn(
                "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors",
                viewMode === "table"
                  ? "bg-[#C8102E] text-white shadow-[0_0_12px_rgba(200,16,46,0.28)]"
                  : "text-[#8A8D93] hover:text-[#F4F4F5]"
              )}
            >
              <Table2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Table</span>
            </button>
          </div>
        )}
      </div>

      {payments.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#8A8D93] border border-dashed border-[#27272A] rounded-xl">
          <ReceiptText className="w-8 h-8 text-[#27272A] mb-2" />
          <p className="text-sm font-semibold text-[#F4F4F5]">No Payment Receipts</p>
          <p className="text-xs mt-1">Receipts will be listed here after pass purchases.</p>
        </div>
      ) : viewMode === "card" ? (
        <div
          data-testid="receipts-card-grid"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
        >
          {payments.map((p) => (
            <article
              key={p.paymentId}
              className="bg-[#1E1E22]/55 border border-[#27272A] hover:border-[#3F3F46] rounded-xl p-4 flex flex-col justify-between gap-3.5 transition-colors"
            >
              {/* Top: Plan Description + Payment Status */}
              <div className="flex items-start justify-between gap-2.5">
                <h3 className="font-sans text-sm font-semibold tracking-normal text-[#F4F4F5] leading-snug">
                  {p.planName}
                </h3>
                <StatusBadge status={p.paymentStatus} type="payment" />
              </div>

              {/* Middle: Amount + Payment Method Chip */}
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-display text-2xl font-bold tracking-normal text-[#F4F4F5] tabular-nums">
                  {formatCurrency(p.amount, p.currency)}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-[#141416] border border-[#27272A] text-[10px] font-semibold uppercase tracking-wider text-[#8A8D93]">
                  {p.paymentMethod || "UPI"}
                </span>
              </div>

              {/* Bottom: Date & Reference Metadata */}
              <div className="pt-3 border-t border-[#27272A]/80 flex items-center justify-between gap-2 text-[11px] text-[#8A8D93]">
                <span className="tabular-nums shrink-0">{formatDate(p.paymentDate)}</span>
                <span className="font-mono truncate">{p.transactionReference || "—"}</span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto -mx-5 px-5">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#1E1E22]/60 border-b border-[#27272A] text-[#8A8D93] font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-2.5 pl-2 pr-3">Date</th>
                <th className="py-2.5 px-3">Plan Description</th>
                <th className="py-2.5 px-3">Method</th>
                <th className="py-2.5 px-3">Reference</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 pl-3 pr-2 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#27272A] text-[#F4F4F5]">
              {payments.map((p) => (
                <tr key={p.paymentId} className="hover:bg-[#1E1E22]/50 transition-colors">
                  <td className="py-3 pl-2 pr-3 text-[#8A8D93] whitespace-nowrap tabular-nums">
                    {formatDate(p.paymentDate)}
                  </td>
                  <td className="py-3 px-3 font-semibold text-[#F4F4F5] whitespace-nowrap">
                    {p.planName}
                  </td>
                  <td className="py-3 px-3 text-[#8A8D93] whitespace-nowrap uppercase">
                    {p.paymentMethod || "UPI"}
                  </td>
                  <td className="py-3 px-3 text-[#8A8D93] font-mono text-[11px] whitespace-nowrap">
                    {p.transactionReference || "—"}
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-[#F4F4F5] whitespace-nowrap tabular-nums">
                    {formatCurrency(p.amount, p.currency)}
                  </td>
                  <td className="py-3 pl-3 pr-2 text-center whitespace-nowrap">
                    <StatusBadge status={p.paymentStatus} type="payment" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default MemberPaymentReceiptsTable;
