import React, { useLayoutEffect, useRef } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { useDashboard } from "../../hooks/useDashboard.js";
import { USER_ROLES, ROUTES } from "../../utils/constants.js";
import { formatDate } from "../../utils/formatters.js";
import { createMotionContext } from "../../utils/gsapConfig.js";
import { Sparkles, RefreshCw, Loader2, Ticket, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { HeroPassCard } from "../../components/dashboard/HeroPassCard.jsx";
import { SecondaryPassGrid } from "../../components/dashboard/SecondaryPassGrid.jsx";
import { QueuedRenewalsCard } from "../../components/dashboard/QueuedRenewalsCard.jsx";
import { ProfileCompletenessBanner } from "../../components/dashboard/ProfileCompletenessBanner.jsx";
import { MemberPaymentReceiptsTable } from "../../components/dashboard/MemberPaymentReceiptsTable.jsx";
import { MemberAttendanceSection } from "../../components/dashboard/MemberAttendanceSection.jsx";
import { DashboardSkeleton } from "../../components/dashboard/DashboardSkeleton.jsx";

/**
 * Member Portal Dashboard.
 * Supports multiple concurrent active passes, priority nearest-expiration highlight,
 * category-linked queued renewals, profile completeness alerts, Cherry Crimson heatmap,
 * and personal payment receipts.
 *
 * @returns {JSX.Element}
 */
export function MemberDashboard() {
  const { user } = useAuth();
  const { data, isLoading, isRefreshing, error, refresh } = useDashboard(USER_ROLES.MEMBER);
  const containerRef = useRef(null);

  useLayoutEffect(() => {
    if (isLoading || error || !data) return;

    const cleanup = createMotionContext((gsap) => {
      const blocks = containerRef.current?.querySelectorAll(".member-dash-stagger");
      if (blocks && blocks.length > 0) {
        gsap.from(blocks, {
          y: 12,
          opacity: 0,
          duration: 0.35,
          stagger: 0.05,
          ease: "power2.out",
        });
      }
    }, containerRef);

    return cleanup;
  }, [isLoading, error, data]);

  if (isLoading) {
    return <DashboardSkeleton role="member" />;
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto my-12 p-8 rounded-xl bg-[#141416] border border-rose-500/30 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-rose-950/60 border border-rose-500/30 text-rose-300 mx-auto flex items-center justify-center">
          <Ticket className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold font-display uppercase text-[#F4F4F5]">
          Failed to load member portal
        </h2>
        <p className="text-xs text-[#8A8D93] max-w-md mx-auto">
          {error.message || "An unexpected error occurred while fetching your membership details."}
        </p>
        <button
          type="button"
          onClick={() => refresh()}
          className="btn-primary text-xs py-2 px-5 inline-flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Retry
        </button>
      </div>
    );
  }

  const { activePasses = [], queuedRenewals = [], nearestExpiration, recentPayments = [], profileCompleteness } =
    data || {};

  const primaryPass =
    activePasses.find((p) => p.subscriptionId === nearestExpiration?.subscriptionId) ||
    activePasses[0] ||
    null;

  const secondaryPasses = activePasses.filter(
    (p) => p.subscriptionId !== primaryPass?.subscriptionId
  );

  const primaryHasQueued = queuedRenewals.some(
    (q) => q.categoryName === primaryPass?.categoryName
  );

  const primaryQueuedPass = queuedRenewals.find(
    (q) => q.categoryName === primaryPass?.categoryName
  );

  return (
    <div ref={containerRef} className="space-y-6 max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="member-dash-stagger bg-[#141416] border border-[#27272A] border-l-4 border-l-[#C8102E] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#1E1E22] border border-[#27272A] text-[#C8102E] text-[11px] font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Member Pass Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display uppercase text-[#F4F4F5] tracking-[0.025em]">
            Welcome, {user?.firstName || "Member"}
          </h1>
          <p className="text-[#8A8D93] text-xs sm:text-sm mt-1 tabular-nums">
            Track your active gym passes, renewals, and billing records • {formatDate(new Date())}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => refresh()}
            disabled={isRefreshing}
            className="px-3.5 py-2 rounded-lg bg-[#1E1E22] border border-[#27272A] text-[#F4F4F5] text-xs font-semibold inline-flex items-center gap-1.5 hover:border-[#8A8D93] transition-colors disabled:opacity-60"
            title="Refresh Data"
          >
            {isRefreshing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C8102E]" />
                Refreshing...
              </>
            ) : (
              <>
                <RefreshCw className="w-3.5 h-3.5 text-[#C8102E]" />
                Refresh Data
              </>
            )}
          </button>
        </div>
      </div>

      {/* Profile Completeness Action Banner */}
      <ProfileCompletenessBanner completeness={profileCompleteness} />

      {/* Primary Pass & Attendance Heatmap */}
      <div className="member-dash-stagger grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div className="flex flex-col h-full">
          {activePasses.length === 0 ? (
            <div className="bg-[#141416] border border-[#27272A] rounded-xl p-8 text-center space-y-4 h-full flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-xl bg-[#1E1E22] border border-[#27272A] text-[#C8102E] mx-auto flex items-center justify-center">
                <Ticket className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold font-display uppercase text-[#F4F4F5]">
                  No Active Gym Passes
                </h3>
                <p className="text-xs text-[#8A8D93] max-w-sm mx-auto mt-1">
                  You do not have an active gym membership pass. Explore our membership plans to start training today.
                </p>
              </div>
              <Link
                to={ROUTES.PASSES}
                className="btn-primary text-xs py-2.5 px-5 inline-flex items-center gap-1.5"
              >
                Browse Plans <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <HeroPassCard
              pass={primaryPass}
              hasQueuedRenewal={primaryHasQueued}
              queuedRenewal={primaryQueuedPass}
            />
          )}
        </div>

        <div className="flex flex-col h-full">
          <MemberAttendanceSection weeksCount={16} />
        </div>
      </div>

      {/* Secondary Concurrent Active Passes */}
      {secondaryPasses.length > 0 && (
        <div className="member-dash-stagger">
          <SecondaryPassGrid
            passes={secondaryPasses}
            queuedRenewals={queuedRenewals}
          />
        </div>
      )}

      {/* Queued Upcoming Renewals */}
      <div className="member-dash-stagger">
        <QueuedRenewalsCard queuedRenewals={queuedRenewals} />
      </div>

      {/* Personal Payment Receipts Ledger */}
      <div className="member-dash-stagger">
        <MemberPaymentReceiptsTable payments={recentPayments} />
      </div>
    </div>
  );
}

export default MemberDashboard;
