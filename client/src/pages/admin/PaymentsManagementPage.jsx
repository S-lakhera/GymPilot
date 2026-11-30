import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { usePayments } from "../../hooks/usePayments.js";
import { TransactionLedgerTable } from "../../components/payments/TransactionLedgerTable.jsx";
import { TransactionFilterBar } from "../../components/payments/TransactionFilterBar.jsx";
import { IssueRefundModal } from "../../components/payments/IssueRefundModal.jsx";
import { RefundsAuditTable } from "../../components/payments/RefundsAuditTable.jsx";
import { formatCurrency } from "../../utils/formatters.js";

/**
 * Admin Payments Management Hub & Refund Governance.
 */
export function PaymentsManagementPage({ initialTab = null } = {}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlTab = searchParams.get("tab");
  const effectiveTab = urlTab || initialTab;

  const {
    filteredPayments,
    filteredRefunds,
    metrics,
    loading,
    refunding,
    error,
    activeTab,
    setActiveTab,
    statusFilter,
    setStatusFilter,
    methodFilter,
    setMethodFilter,
    search,
    setSearch,
    issueRefund,
    refetch,
  } = usePayments();

  // Synchronize tab with URL query param or initialTab prop if present
  useEffect(() => {
    if (effectiveTab === "refunds" && activeTab !== "refunds") {
      setActiveTab("refunds");
    } else if (effectiveTab === "ledger" && activeTab !== "ledger") {
      setActiveTab("ledger");
    }
  }, [effectiveTab, activeTab, setActiveTab]);

  const handleTabChange = (newTab) => {
    setActiveTab(newTab);
    setSearchParams({ tab: newTab });
  };

  // Refund Modal state
  const [selectedPaymentForRefund, setSelectedPaymentForRefund] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const handleConfirmRefund = async (payload) => {
    try {
      const result = await issueRefund(payload);
      setFeedback({
        type: "success",
        message: result.message || `Refund of ${formatCurrency(payload.amount)} successfully processed.`,
      });
      setSelectedPaymentForRefund(null);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to process refund. Please try again.",
      });
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-[#27272A]">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#C8102E]/15 text-[#E01536] text-xs font-semibold uppercase tracking-wider mb-2 border border-[#C8102E]/30">
            Admin Financial Operations
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F4F4F5] font-display uppercase tracking-[0.025em]">
            Financial Ledger & Refund Hub
          </h1>
          <p className="mt-1 text-sm text-[#8A8D93]">
            Audit payments, process authorized refunds with ceiling balances, and monitor cash inflows.
          </p>
        </div>
      </div>

      {/* Metric KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-[#27272A] bg-[#141416]">
          <div className="text-xs uppercase tracking-wider text-[#8A8D93] font-medium">
            Page Gross Collections
          </div>
          <div className="mt-2 text-2xl font-bold font-display text-emerald-400">
            {formatCurrency(metrics.grossCollected)}
          </div>
          <div className="mt-1 text-xs text-[#8A8D93]">Current page receipts</div>
        </div>

        <div className="p-4 rounded-xl border border-[#27272A] bg-[#141416]">
          <div className="text-xs uppercase tracking-wider text-[#8A8D93] font-medium">
            Page Total Refunded
          </div>
          <div className="mt-2 text-2xl font-bold font-display text-amber-400">
            {formatCurrency(metrics.totalRefunded)}
          </div>
          <div className="mt-1 text-xs text-[#8A8D93]">Current page refunded capital</div>
        </div>

        <div className="p-4 rounded-xl border border-[#27272A] bg-[#141416]">
          <div className="text-xs uppercase tracking-wider text-[#8A8D93] font-medium">
            Page Net Revenue
          </div>
          <div className="mt-2 text-2xl font-bold font-display text-[#E01536]">
            {formatCurrency(metrics.netRevenue)}
          </div>
          <div className="mt-1 text-xs text-[#8A8D93]">Current page retained capital</div>
        </div>

        <div className="p-4 rounded-xl border border-[#27272A] bg-[#141416]">
          <div className="text-xs uppercase tracking-wider text-[#8A8D93] font-medium">
            Page Completed Transactions
          </div>
          <div className="mt-2 text-2xl font-bold font-display text-[#F4F4F5]">
            {metrics.completedCount}
          </div>
          <div className="mt-1 text-xs text-[#8A8D93]">Current page settlement count</div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`p-4 rounded-xl border flex items-center justify-between text-xs font-medium ${
            feedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
              : "bg-rose-500/10 border-rose-500/20 text-rose-400"
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="hover:opacity-75 text-sm font-bold ml-4"
          >
            ×
          </button>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-400 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button
            type="button"
            onClick={refetch}
            className="px-3 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-xs font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-[#27272A] pb-2">
        <button
          type="button"
          onClick={() => handleTabChange("ledger")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === "ledger"
              ? "bg-[#C8102E] text-white shadow-sm shadow-[#C8102E]/25"
              : "text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#1E1E22]"
          }`}
        >
          <span>Transaction Ledger</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] ${
              activeTab === "ledger" ? "bg-black/25 text-white" : "bg-[#1E1E22] text-[#8A8D93]"
            }`}
          >
            {filteredPayments.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange("refunds")}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === "refunds"
              ? "bg-amber-500 text-[#0B0B0C] shadow-sm shadow-amber-500/20"
              : "text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#1E1E22]"
          }`}
        >
          <span>Refunds Audit Log</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] ${
              activeTab === "refunds" ? "bg-black/20 text-[#0B0B0C]" : "bg-[#1E1E22] text-[#8A8D93]"
            }`}
          >
            {filteredRefunds.length}
          </span>
        </button>
      </div>

      {/* Tab 1: Ledger */}
      {activeTab === "ledger" && (
        <div className="space-y-4">
          <TransactionFilterBar
            search={search}
            onSearchChange={setSearch}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            methodFilter={methodFilter}
            onMethodFilterChange={setMethodFilter}
            totalRecords={filteredPayments.length}
          />

          {loading ? (
            <div className="py-16 text-center text-[#8A8D93] text-sm">
              <div className="w-8 h-8 border-2 border-[#C8102E]/20 border-t-[#C8102E] rounded-full animate-spin mx-auto mb-3" />
              Loading payments ledger...
            </div>
          ) : (
            <TransactionLedgerTable
              payments={filteredPayments}
              onRequestRefund={(p) => setSelectedPaymentForRefund(p)}
            />
          )}
        </div>
      )}

      {/* Tab 2: Refunds Audit */}
      {activeTab === "refunds" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-[#141416] p-4 rounded-xl border border-[#27272A]">
            <div className="relative flex-1 max-w-sm">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search refunds by member, reason, or ref..."
                className="w-full bg-[#1E1E22] border border-[#27272A] rounded-lg px-3.5 py-2 text-xs text-[#F4F4F5] placeholder-[#8A8D93] focus:outline-none focus:ring-1 focus:ring-[#C8102E] focus:border-[#C8102E]"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A8D93] hover:text-[#F4F4F5] text-xs font-bold"
                >
                  ×
                </button>
              )}
            </div>

            <span className="text-xs text-[#A1A1AA] font-mono bg-[#1E1E22] px-2.5 py-1.5 rounded-lg border border-[#27272A]">
              {filteredRefunds.length} refund records
            </span>
          </div>

          {loading ? (
            <div className="py-16 text-center text-[#8A8D93] text-sm">
              <div className="w-8 h-8 border-2 border-amber-500/20 border-t-amber-500 rounded-full animate-spin mx-auto mb-3" />
              Loading refund logs...
            </div>
          ) : (
            <RefundsAuditTable refunds={filteredRefunds} />
          )}
        </div>
      )}

      {/* Issue Refund Modal */}
      <IssueRefundModal
        payment={selectedPaymentForRefund}
        isOpen={Boolean(selectedPaymentForRefund)}
        onClose={() => setSelectedPaymentForRefund(null)}
        onConfirm={handleConfirmRefund}
        refunding={refunding}
      />
    </div>
  );
}

export default PaymentsManagementPage;

