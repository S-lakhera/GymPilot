import React from "react";
import { Users, Calendar, ArrowUpRight, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../utils/constants.js";

/**
 * Phase 6 Roadmap and Feature Stubs Card for Trainer Dashboard.
 */
export function Phase6RoadmapCard() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Client Allocations Card */}
      <div className="bg-[#141416] border border-[#27272A] rounded-xl p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-lg bg-[#1E1E22] border border-[#27272A] text-[#C8102E] flex items-center justify-center shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-[#1E1E22] text-[#8A8D93] border border-[#27272A]">
              <Sparkles className="w-3 h-3 text-amber-400" /> Phase 6 Roadmap
            </span>
          </div>

          <h3 className="text-lg font-bold font-display uppercase text-[#F4F4F5]">
            Assigned Client Roster
          </h3>
          <p className="text-xs text-[#8A8D93] mt-1 leading-relaxed">
            Direct member-to-trainer allocation, customized workout regimens, and personal training tracking are live in the Coaching Roster.
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-[#27272A] text-xs text-[#8A8D93] flex items-center justify-between">
          <span>0 Assigned Clients</span>
          <Link
            to={ROUTES.COACHING}
            className="font-semibold text-[#C8102E] hover:text-[#E01536] inline-flex items-center gap-1"
          >
            Open Roster <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Daily Scheduled Sessions Card */}
      <div className="bg-[#141416] border border-[#27272A] rounded-xl p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="w-9 h-9 rounded-lg bg-[#1E1E22] border border-[#27272A] text-[#C8102E] flex items-center justify-center shrink-0">
              <Calendar className="w-4 h-4" />
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-[#1E1E22] text-[#8A8D93] border border-[#27272A]">
              <Sparkles className="w-3 h-3 text-amber-400" /> Phase 6 Roadmap
            </span>
          </div>

          <h3 className="text-lg font-bold font-display uppercase text-[#F4F4F5]">
            Coaching Schedule &amp; Sessions
          </h3>
          <p className="text-xs text-[#8A8D93] mt-1 leading-relaxed">
            Attendance check-ins, group coaching slots, and calendar integrations will launch in future iterations.
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-[#27272A] flex items-center justify-between">
          <span className="text-xs text-[#8A8D93]">0 Scheduled Today</span>
          <Link
            to={ROUTES.SCHEDULE}
            className="text-xs font-semibold text-[#C8102E] hover:text-[#E01536] inline-flex items-center gap-1"
          >
            Schedule Probe <span className="text-[10px] text-[#8A8D93] font-normal">(Preview)</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Phase6RoadmapCard;
