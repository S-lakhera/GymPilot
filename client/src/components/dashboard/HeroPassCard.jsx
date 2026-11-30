import React from "react";
import { formatDate } from "../../utils/formatters.js";
import { Ticket, Calendar, Clock, AlertTriangle, CheckCircle, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../utils/constants.js";

/**
 * Hero Pass Card for Member Dashboard.
 * Highlights the primary, nearest-expiring active membership pass with a subtle
 * radial Cherry Crimson corner glow and tabular validity metrics.
 */
export function HeroPassCard({ pass, hasQueuedRenewal = false, queuedRenewal = null }) {
  if (!pass) return null;

  const isExpiringSoon = pass.daysRemaining <= 7;

  return (
    <div
      className="bg-[#141416] border border-[#27272A] rounded-xl relative overflow-hidden h-full flex flex-col justify-between p-5 sm:p-6"
      style={{
        backgroundImage:
          "radial-gradient(circle at top right, rgba(200,16,46,0.18), transparent 50%)",
      }}
    >
      {/* Angular GymForge Watermark */}
      <span
        aria-hidden="true"
        className="pointer-events-none select-none font-display italic font-extrabold uppercase tracking-normal text-5xl sm:text-6xl text-[#F4F4F5]/[0.04] -rotate-12 absolute right-3 bottom-14 z-0 leading-none"
      >
        GYMFORGE
      </span>

      {/* Card Content Distributed at Full Height */}
      <div className="relative z-10 flex flex-col justify-between h-full space-y-6">
        {/* Top: Category/Status Badges & Pass Name + Validity */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 text-xs font-bold uppercase tracking-wider">
              <Ticket className="w-3.5 h-3.5" />
              Active Pass
            </span>
            <span className="px-2.5 py-1 rounded-md bg-[#1E1E22] border border-[#27272A] text-[#8A8D93] text-xs font-medium">
              {pass.categoryName}
            </span>
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-display uppercase text-[#F4F4F5] tracking-normal">
              {pass.planName}
            </h2>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#8A8D93] mt-2 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#C8102E]" />
                Valid: {formatDate(pass.startDate)} – {formatDate(pass.endDate)}
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Action Group: Expiration Days Badge & Renewal CTA */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-4 border-t border-[#27272A]">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-bold tabular-nums border ${
              isExpiringSoon
                ? "bg-orange-500/10 text-orange-400 border-orange-500/25"
                : "bg-emerald-500/10 text-emerald-400 border-emerald-500/25"
            }`}
          >
            {isExpiringSoon ? (
              <AlertTriangle className="w-4 h-4 text-orange-400 shrink-0" />
            ) : (
              <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span>
              {pass.daysRemaining} {pass.daysRemaining === 1 ? "Day" : "Days"} Left
              {isExpiringSoon && " — Expiring Soon!"}
            </span>
          </div>

          <div className="w-full sm:w-auto">
            {hasQueuedRenewal ? (
              <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/25 text-xs font-semibold tabular-nums">
                <CheckCircle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  Renewal Scheduled ({formatDate(queuedRenewal?.startDate)})
                </span>
              </div>
            ) : (
              <Link
                to={ROUTES.PASSES}
                className="btn-primary text-xs py-2 px-4 inline-flex items-center justify-center gap-1.5 w-full sm:w-auto"
              >
                Renew Pass <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeroPassCard;
