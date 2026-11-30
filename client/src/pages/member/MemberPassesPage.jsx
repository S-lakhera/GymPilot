import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Layers, ArrowRight } from "lucide-react";
import { usePasses } from "../../hooks/usePasses.js";
import { PassSummaryCounters } from "../../components/passes/PassSummaryCounters.jsx";
import { CategoryFilterBar } from "../../components/passes/CategoryFilterBar.jsx";
import { ActivePassCard } from "../../components/passes/ActivePassCard.jsx";
import { QueuedPassCard } from "../../components/passes/QueuedPassCard.jsx";
import { PastPassesTable } from "../../components/passes/PastPassesTable.jsx";
import { CancelPassConfirmModal } from "../../components/passes/CancelPassConfirmModal.jsx";
import { ROUTES } from "../../utils/constants.js";

/**
 * Member Passes Management Workspace.
 * Full lifecycle pass inspection, category filtering, and queued renewal governance.
 */
export function MemberPassesPage() {
  const {
    passes,
    filteredActive,
    filteredQueued,
    filteredPast,
    categories,
    selectedCategory,
    setSelectedCategory,
    counters,
    loading,
    cancelling,
    error,
    cancelPass,
    refetch,
  } = usePasses();

  const [activeTab, setActiveTab] = useState("active");
  const [passToCancel, setPassToCancel] = useState(null);
  const [cancelError, setCancelError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const handleConfirmCancel = async (passId) => {
    setCancelError(null);
    try {
      await cancelPass(passId);
      setFeedback({
        type: "success",
        message: "Queued pass successfully cancelled.",
      });
      setPassToCancel(null);
    } catch (err) {
      setCancelError(err.message || "Failed to cancel pass. Please try again.");
    }
  };

  return (
    <div className="space-y-6 w-full max-w-[1440px] mx-auto">
      {/* Top Header */}
      <div
        className="relative bg-[#141416] border border-[#27272A] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 overflow-hidden"
        style={{ background: "radial-gradient(circle at top right, rgba(200,16,46,0.10) 0%, transparent 55%), #141416" }}
      >
        <div>
          <div className="text-[10px] font-bold uppercase tracking-widest text-[#C8102E] mb-2">
            MEMBER ACCESS &amp; BILLING LEDGER
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F4F4F5] font-display uppercase tracking-normal leading-tight">
            MY GYM PASSES &amp;{" "}
            <span className="text-[#C8102E]">MEMBERSHIPS.</span>
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-[#8A8D93] max-w-lg">
            Monitor active access privileges, review queued renewals, and track membership history.
          </p>
        </div>

        <Link
          to={ROUTES.PLANS}
          className="inline-flex items-center gap-2 bg-[#C8102E] hover:bg-[#E01536] text-white text-xs font-bold uppercase tracking-wider px-6 py-3 rounded-xl transition-colors shadow-[0_0_20px_rgba(200,16,46,0.25)] shrink-0 self-start sm:self-auto"
        >
          + Browse New Plans
        </Link>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`p-4 rounded-xl border flex items-center justify-between text-xs font-medium ${
            feedback.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400"
              : "bg-rose-950/60 border-rose-500/30 text-rose-300"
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

      {/* Error State */}
      {error && (
        <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-950/60 text-rose-300 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button
            type="button"
            onClick={refetch}
            className="px-3 py-1 rounded-lg bg-[#1E1E22] hover:bg-[#27272A] text-[#F4F4F5] text-xs font-semibold border border-[#27272A]"
          >
            Retry
          </button>
        </div>
      )}

      {/* Summary KPI Counters */}
      <PassSummaryCounters counters={counters} />

      {/* Category Filter & Navigation Tabs Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-4 border-t border-[#27272A]">
        <CategoryFilterBar
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          totalPassesCount={passes.length}
        />

        {/* Tab Controls */}
        <div className="flex items-center bg-[#141416] border border-[#27272A] p-1 rounded-xl self-start md:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab("active")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === "active"
                ? "bg-[#C8102E] text-white"
                : "text-[#8A8D93] hover:text-[#F4F4F5]"
            }`}
          >
            <span>Active Passes</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ${
                activeTab === "active" ? "bg-black/25 text-white" : "bg-[#1E1E22] text-[#8A8D93]"
              }`}
            >
              {filteredActive.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("queued")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === "queued"
                ? "bg-[#C8102E] text-white"
                : "text-[#8A8D93] hover:text-[#F4F4F5]"
            }`}
          >
            <span>Queued</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ${
                activeTab === "queued" ? "bg-black/25 text-white" : "bg-[#1E1E22] text-[#8A8D93]"
              }`}
            >
              {filteredQueued.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === "history"
                ? "bg-[#C8102E] text-white"
                : "text-[#8A8D93] hover:text-[#F4F4F5]"
            }`}
          >
            <span>Pass History</span>
            <span
              className={`px-1.5 py-0.5 rounded-md text-[10px] tabular-nums ${
                activeTab === "history" ? "bg-black/25 text-white" : "bg-[#1E1E22] text-[#8A8D93]"
              }`}
            >
              {filteredPast.length}
            </span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="py-16 text-center text-[#8A8D93] text-sm">
          <div className="w-8 h-8 border-2 border-[#27272A] border-t-[#C8102E] rounded-full animate-spin mx-auto mb-3" />
          Loading your passes...
        </div>
      ) : (
        <div className="mt-4">
          {/* Active Passes View */}
          {activeTab === "active" && (
            <div>
              {filteredActive.length === 0 ? (
                <div className="text-center py-16 px-4 rounded-xl border border-[#27272A] bg-[#141416]">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 flex items-center justify-center mx-auto mb-3 font-bold text-xl">
                    ✓
                  </div>
                  <h3 className="text-base font-bold text-[#F4F4F5] font-display uppercase">
                    No active pass found in this category
                  </h3>
                  <p className="mt-1 text-xs text-[#8A8D93] max-w-sm mx-auto">
                    You currently do not have an active membership pass. Explore our plans to start training today.
                  </p>
                  <Link
                    to={ROUTES.PLANS}
                    className="mt-5 btn-primary text-xs px-4 py-2"
                  >
                    Explore Membership Plans
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {filteredActive.map((pass, idx) => (
                    <ActivePassCard key={pass.id ?? pass.subscription_id ?? idx} pass={pass} />
                  ))}

                  {filteredActive.length === 1 && (
                    <div className="bg-[#141416] border border-dashed border-[#27272A] hover:border-[#C8102E]/60 rounded-xl p-6 flex flex-col justify-between transition-colors">
                      <div>
                        <div className="w-10 h-10 rounded-lg bg-[#1E1E22] border border-[#27272A] text-[#C8102E] flex items-center justify-center mb-4">
                          <Layers className="w-5 h-5" />
                        </div>
                        <h3 className="text-xl font-bold font-display uppercase tracking-normal text-[#F4F4F5]">
                          Expand Your Training Access
                        </h3>
                        <p className="mt-2 text-xs sm:text-sm text-[#8A8D93] leading-relaxed max-w-md">
                          Hold concurrent active passes across distinct disciplines—stack Strength Training with Cardio &amp; HIIT, CrossFit, or Yoga &amp; Flexibility without overlapping wait periods.
                        </p>
                      </div>

                      <div className="mt-6 pt-4 border-t border-[#27272A]/80 flex items-center justify-between gap-4">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8A8D93]">
                          Multi-Category Flexibility
                        </span>
                        <Link
                          to={ROUTES.PLANS}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#1E1E22] border border-[#27272A] text-xs font-semibold text-[#F4F4F5] hover:bg-[#C8102E] hover:border-[#C8102E] hover:text-white transition-colors shrink-0"
                        >
                          Browse Categories <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Queued Renewals View */}
          {activeTab === "queued" && (
            <div>
              {filteredQueued.length === 0 ? (
                <div className="text-center py-16 px-4 rounded-xl border border-[#27272A] bg-[#141416]">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-400 flex items-center justify-center mx-auto mb-3 font-bold text-xl">
                    ⏳
                  </div>
                  <h3 className="text-base font-bold text-[#F4F4F5] font-display uppercase">
                    No queued renewals scheduled
                  </h3>
                  <p className="mt-1 text-xs text-[#8A8D93] max-w-sm mx-auto">
                    When you renew a pass early while currently active in a category, it queues here to activate automatically without interruption.
                  </p>
                  <Link
                    to={ROUTES.PLANS}
                    className="mt-5 btn-secondary text-xs px-4 py-2"
                  >
                    View Plans to Renew
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredQueued.map((pass, idx) => (
                    <QueuedPassCard
                      key={pass.id ?? pass.subscription_id ?? idx}
                      pass={pass}
                      onRequestCancel={(p) => {
                        setCancelError(null);
                        setPassToCancel(p);
                      }}
                      cancelling={cancelling}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Past History View */}
          {activeTab === "history" && (
            <div>
              <PastPassesTable passes={filteredPast} />
            </div>
          )}
        </div>
      )}

      {/* Queued Pass Cancellation Confirmation Modal */}
      <CancelPassConfirmModal
        pass={passToCancel}
        isOpen={Boolean(passToCancel)}
        onClose={() => {
          setPassToCancel(null);
          setCancelError(null);
        }}
        onConfirm={handleConfirmCancel}
        cancelling={cancelling}
        error={cancelError}
      />
    </div>
  );
}

export default MemberPassesPage;
