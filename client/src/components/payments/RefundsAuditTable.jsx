import React from "react";
import { formatCurrency, formatDateTime } from "../../utils/formatters.js";

/**
 * Admin refunds audit log data table.
 *
 * @param {{ refunds: Array<Object> }} props
 */
export function RefundsAuditTable({ refunds }) {
  if (!refunds || refunds.length === 0) {
    return (
      <div className="text-center py-16 px-4 rounded-2xl border border-[#27272A] bg-[#141416]">
        <p className="text-sm text-[#8A8D93]">
          No refunds have been processed in this period.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-[#27272A] bg-[#141416] shadow-lg">
      <table className="w-full text-left text-xs">
        <thead className="bg-[#1E1E22] text-[#8A8D93] uppercase tracking-wider font-medium text-[11px] border-b border-[#27272A]">
          <tr>
            <th className="py-3.5 px-4">Refund Ref / ID</th>
            <th className="py-3.5 px-4">Payment Ref</th>
            <th className="py-3.5 px-4">Member</th>
            <th className="py-3.5 px-4">Refund Amount</th>
            <th className="py-3.5 px-4">Reason</th>
            <th className="py-3.5 px-4">Processed At</th>
            <th className="py-3.5 px-4 text-right">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#27272A] text-[#F4F4F5]">
          {refunds.map((r) => (
            <tr key={r.id} className="hover:bg-[#1E1E22]/60 transition-colors">
              <td className="py-3.5 px-4 font-mono font-semibold text-[#F4F4F5]">
                {r.gateway_refund_reference || `RFND-${r.id}`}
                <div className="text-[10px] text-[#8A8D93] font-normal">
                  ID #{r.id}
                </div>
              </td>

              <td className="py-3.5 px-4 font-mono text-[#8A8D93]">
                {r.payment_reference || `TXN-${r.payment_id}`}
              </td>

              <td className="py-3.5 px-4 font-medium text-[#F4F4F5]">
                {r.member_name || "Member"}
              </td>

              <td className="py-3.5 px-4 font-bold text-amber-400">
                {formatCurrency(r.amount)}
              </td>

              <td className="py-3.5 px-4 text-[#A1A1AA] max-w-xs truncate">
                {r.reason}
              </td>

              <td className="py-3.5 px-4 text-[#8A8D93] whitespace-nowrap text-[11px]">
                {formatDateTime(r.created_at)}
              </td>

              <td className="py-3.5 px-4 text-right">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {r.refund_status || "COMPLETED"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
