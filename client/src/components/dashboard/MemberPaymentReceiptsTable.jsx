import React from "react";
import { formatCurrency, formatDate } from "../../utils/formatters.js";
import { StatusBadge } from "./StatusBadge.jsx";
import { ReceiptText } from "lucide-react";

/**
 * Member Payment Receipts Ledger.
 * Scoped strictly to the member's personal payment history.
 */
export function MemberPaymentReceiptsTable({ payments = [] }) {
  return (
    <div className="bg-[#141416] border border-[#27272A] rounded-xl p-5 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold font-display uppercase text-[#F4F4F5]">
            Recent Payment Receipts
          </h2>
          <p className="text-xs text-[#8A8D93] mt-0.5">
            Your recent gym membership billing and checkout records
          </p>
        </div>
      </div>

      {payments.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#8A8D93] border border-dashed border-[#27272A] rounded-xl">
          <ReceiptText className="w-8 h-8 text-[#27272A] mb-2" />
          <p className="text-sm font-semibold text-[#F4F4F5]">No Payment Receipts</p>
          <p className="text-xs mt-1">Receipts will be listed here after pass purchases.</p>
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
