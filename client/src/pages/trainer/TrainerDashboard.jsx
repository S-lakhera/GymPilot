import React, { useLayoutEffect, useRef } from "react";
import { useAuth } from "../../hooks/useAuth.js";
import { useDashboard } from "../../hooks/useDashboard.js";
import { USER_ROLES } from "../../utils/constants.js";
import { createMotionContext } from "../../utils/gsapConfig.js";
import { Dumbbell, RefreshCw, Loader2 } from "lucide-react";
import { CoachProfileCard } from "../../components/dashboard/CoachProfileCard.jsx";
import { Phase6RoadmapCard } from "../../components/dashboard/Phase6RoadmapCard.jsx";
import { DashboardSkeleton } from "../../components/dashboard/DashboardSkeleton.jsx";
import { StatusBadge } from "../../components/dashboard/StatusBadge.jsx";

/**
 * Trainer Coaching Workspace Dashboard.
 * Displays coach qualifications, account status, and Phase 6 module links.
 *
 * @returns {JSX.Element}
 */
export function TrainerDashboard() {
  const { user } = useAuth();
  const { data, isLoading, isRefreshing, error, refresh } = useDashboard(USER_ROLES.TRAINER);
  const containerRef = useRef(null);

  useLayoutEffect(() => {
    if (isLoading || error || !data) return;

    const cleanup = createMotionContext((gsap) => {
      const blocks = containerRef.current?.querySelectorAll(".trainer-dash-stagger");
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
    return <DashboardSkeleton role="trainer" />;
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto my-12 p-8 rounded-xl bg-[#141416] border border-rose-500/30 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-rose-950/60 border border-rose-500/30 text-rose-300 mx-auto flex items-center justify-center">
          <Dumbbell className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold font-display uppercase text-[#F4F4F5]">
          Failed to load coach workspace
        </h2>
        <p className="text-xs text-[#8A8D93] max-w-md mx-auto">
          {error.message || "An unexpected error occurred while fetching trainer metrics."}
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

  const { profile } = data || {};

  return (
    <div ref={containerRef} className="space-y-6 w-full max-w-[1440px] mx-auto">
      {/* Welcome Banner */}
      <div className="trainer-dash-stagger bg-[#141416] border border-[#27272A] border-l-4 border-l-[#C8102E] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#1E1E22] border border-[#27272A] text-[#C8102E] text-[11px] font-bold uppercase tracking-wider">
              <Dumbbell className="w-3.5 h-3.5" />
              Coach Workspace
            </span>
            <StatusBadge status={profile?.is_active ?? user?.isActive} type="account" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display uppercase text-[#F4F4F5] tracking-normal">
            Hello, Coach {user?.firstName || "Trainer"}
          </h1>
          <p className="text-[#8A8D93] text-xs sm:text-sm mt-1">
            Personal profile, qualifications, and athlete coaching workspace.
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

      {/* Coach Profile & Qualifications */}
      <div className="trainer-dash-stagger">
        <CoachProfileCard profile={profile} />
      </div>

      {/* Phase 6 Modules Roadmap Stubs */}
      <div className="trainer-dash-stagger">
        <Phase6RoadmapCard />
      </div>
    </div>
  );
}

export default TrainerDashboard;
