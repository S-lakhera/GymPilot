import React, { useLayoutEffect, useRef, useState } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { useDashboard } from "../../hooks/useDashboard.js";
import { USER_ROLES, ROUTES } from "../../utils/constants.js";
import { formatDate } from "../../utils/formatters.js";
import { createMotionContext } from "../../utils/gsapConfig.js";
import { Sparkles, RefreshCw, Loader2, Ticket, ArrowRight, ArrowDown, Flame, Activity } from "lucide-react";
import { Link } from "react-router-dom";
import { HeroPassCard } from "../../components/dashboard/HeroPassCard.jsx";
import { SecondaryPassGrid } from "../../components/dashboard/SecondaryPassGrid.jsx";
import { QueuedRenewalsCard } from "../../components/dashboard/QueuedRenewalsCard.jsx";
import { ProfileCompletenessBanner } from "../../components/dashboard/ProfileCompletenessBanner.jsx";
import { MemberPaymentReceiptsTable } from "../../components/dashboard/MemberPaymentReceiptsTable.jsx";
import { MemberAttendanceSection } from "../../components/dashboard/MemberAttendanceSection.jsx";
import { ForgingProgressCard } from "../../components/dashboard/ForgingProgressCard.jsx";
import { DashboardSkeleton } from "../../components/dashboard/DashboardSkeleton.jsx";

/**
 * Member Portal Dashboard.
 * 92%+ wide bento layout featuring kinetic check-in hero banner (`/media/dashboard-back.mp4`),
 * 3-column bento strip (HeroPassCard + AttendanceHeatmap + ForgingProgressCard),
 * concurrent active passes, queued renewals, and personal payment receipts.
 *
 * @returns {JSX.Element}
 */
export function MemberDashboard() {
  const { user } = useAuth();
  const { data, isLoading, isRefreshing, error, refresh } = useDashboard(USER_ROLES.MEMBER);
  const [attendanceStats, setAttendanceStats] = useState(null);
  const [attendanceRefreshKey, setAttendanceRefreshKey] = useState(0);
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

  const handleRefreshAll = () => {
    refresh();
    setAttendanceRefreshKey((k) => k + 1);
  };

  if (isLoading) {
    return <DashboardSkeleton role="member" />;
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto my-12 p-8 rounded-xl bg-[#141416] border border-rose-500/30 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-rose-950/60 border border-rose-500/30 text-rose-300 mx-auto flex items-center justify-center">
          <Ticket className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold font-display uppercase text-[#F4F4F5] tracking-normal">
          Failed to load member portal
        </h2>
        <p className="text-xs text-[#8A8D93] max-w-md mx-auto">
          {error.message || "An unexpected error occurred while fetching your membership details."}
        </p>
        <button
          type="button"
          onClick={handleRefreshAll}
          className="btn-primary text-xs py-2 px-5 inline-flex items-center gap-1.5"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Retry
        </button>
      </div>
    );
  }

  const {
    activePasses = [],
    queuedRenewals = [],
    nearestExpiration,
    recentPayments = [],
    profileCompleteness,
  } = data || {};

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

  const currentStreak = attendanceStats?.currentStreak ?? 0;

  return (
    <div
      ref={containerRef}
      data-testid="member-dashboard-container"
      className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6"
    >
      {/* Kinetic Welcome Hero Banner */}
      <section className="member-dash-stagger min-h-[280px] lg:h-[320px] rounded-2xl overflow-hidden relative border border-[#27272A] bg-[#141416] flex items-center">
        <video
          src="/media/dashboard-back.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          data-testid="dashboard-hero-video"
          className="w-full h-full object-cover object-[70%_35%] opacity-45 pointer-events-none absolute inset-y-0 right-0 z-0"
        />
        <div
          aria-hidden="true"
          className="bg-gradient-to-r from-[#0B0B0C] via-[#0B0B0C]/50 to-transparent z-10 absolute inset-0 pointer-events-none"
        />

        <div className="relative z-20 p-6 sm:p-8 lg:p-10 w-full flex flex-col justify-center gap-4 max-w-2xl">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#1E1E22] border border-[#27272A] text-[#C8102E] text-[11px] font-bold uppercase tracking-wider mb-2.5">
              <Sparkles className="w-3.5 h-3.5" />
              MEMBER DASHBOARD &amp; CHECK-IN
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold font-display uppercase text-[#F4F4F5] leading-[0.95] tracking-normal">
              Welcome, {user?.firstName || "Member"}
            </h1>
            <p className="font-sans text-[#8A8D93] text-xs sm:text-sm mt-2 tabular-nums">
              Track your active gym passes, daily check-ins, and billing records • {formatDate(new Date())}
            </p>
          </div>

          {/* Streak & Check-In Status Bar */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs tabular-nums">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E1E22]/90 border border-[#27272A] text-[#F4F4F5] font-semibold">
              <Flame className="w-3.5 h-3.5 text-[#C8102E]" aria-hidden="true" />
              <span>{currentStreak}-DAY STREAK</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E1E22]/90 border border-[#27272A] text-[#8A8D93] font-medium">
              <Activity className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              <span>
                Floor Check-In: {activePasses.length > 0 ? "Pass Verified" : "No Active Pass"}
              </span>
            </span>
          </div>

          {/* Interactive Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href="#daily-activity-overview"
              className="px-4 py-2 rounded-lg bg-[#C8102E] hover:bg-[#E01536] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-[0_0_20px_rgba(200,16,46,0.25)]"
            >
              <span>Daily Activity Overview</span>
              <ArrowDown className="w-3.5 h-3.5" />
            </a>

            <button
              type="button"
              onClick={handleRefreshAll}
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
      </section>

      {/* Profile Completeness Action Banner */}
      <ProfileCompletenessBanner completeness={profileCompleteness} />

      {/* 3-Column Bento Strip: Pass Hero + Heatmap + Forging Progress */}
      <div
        id="daily-activity-overview"
        className="scroll-mt-24 member-dash-stagger grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch"
      >
        <div className="flex flex-col h-full">
          {activePasses.length === 0 ? (
            <div className="bg-[#141416] border border-[#27272A] rounded-xl p-8 text-center space-y-4 h-full flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-xl bg-[#1E1E22] border border-[#27272A] text-[#C8102E] mx-auto flex items-center justify-center">
                <Ticket className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold font-display uppercase text-[#F4F4F5] tracking-normal">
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
          <MemberAttendanceSection
            weeksCount={14}
            refreshKey={attendanceRefreshKey}
            onStatsLoaded={setAttendanceStats}
          />
        </div>

        <div className="flex flex-col h-full">
          <ForgingProgressCard />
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
