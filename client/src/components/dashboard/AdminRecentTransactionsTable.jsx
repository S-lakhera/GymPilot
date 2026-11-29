import React from "react";
import { Link } from "react-router-dom";
import { formatCurrency, formatDateTime } from "../../utils/formatters.js";
import { ROUTES } from "../../utils/constants.js";
import { StatusBadge } from "./StatusBadge.jsx";
import { ReceiptText, ArrowUpRight } from "lucide-react";

/**
 * Recent Transactions Audit Table for Administrators.
 *
 * @param {{
 *   transactions?: Array<Object>
 * }} props
 */
export function AdminRecentTransactionsTable({ transactions = [] }) {
  return (
    <div className="bg-[#141416] border border-[#27272A] rounded-xl p-5 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold font-display uppercase text-[#F4F4F5]">
            Recent Financial Transactions
          </h2>
          <p className="text-xs text-[#8A8D93] mt-0.5">
            Audit log of completed, refunded, and pending collections
          </p>
        </div>
        <Link
          to={ROUTES.PAYMENTS}
          className="text-xs font-semibold text-[#C8102E] hover:text-[#E01536] inline-flex items-center gap-1 transition-colors"
        >
          View All <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {transactions.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#8A8D93] border border-dashed border-[#27272A] rounded-xl">
          <ReceiptText className="w-8 h-8 text-[#27272A] mb-2" />
          <p className="text-sm font-semibold text-[#F4F4F5]">No Recent Transactions</p>
          <p className="text-xs mt-1">Payment receipts will appear as checkouts occur.</p>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-5 px-5">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#1E1E22]/60 border-b border-[#27272A] text-[#8A8D93] font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-2.5 pl-2 pr-3">Date</th>
                <th className="py-2.5 px-3">Member</th>
                <th className="py-2.5 px-3">Plan</th>
                <th className="py-2.5 px-3">Method</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
                <th className="py-2.5 pl-3 pr-2 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#27272A] text-[#F4F4F5]">
              {transactions.map((txn) => (
                <tr key={txn.paymentId} className="hover:bg-[#1E1E22]/50 transition-colors">
                  <td className="py-3 pl-2 pr-3 text-[#8A8D93] whitespace-nowrap tabular-nums">
                    {formatDateTime(txn.paymentDate)}
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-[#F4F4F5] whitespace-nowrap">
                      {txn.memberName}
                    </div>
                    <div className="text-[11px] text-[#8A8D93] truncate max-w-[140px]">
                      {txn.memberEmail}
                    </div>
                  </td>
                  <td className="py-3 px-3 font-medium whitespace-nowrap">
                    {txn.planName}
                  </td>
                  <td className="py-3 px-3 text-[#8A8D93] whitespace-nowrap uppercase">
                    {txn.paymentMethod || "UPI"}
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-[#F4F4F5] whitespace-nowrap tabular-nums">
                    {formatCurrency(txn.amount, txn.currency)}
                  </td>
                  <td className="py-3 pl-3 pr-2 text-center whitespace-nowrap">
                    <StatusBadge status={txn.paymentStatus} type="payment" />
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

export default AdminRecentTransactionsTable;
