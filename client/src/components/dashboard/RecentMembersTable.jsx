import React from "react";
import { Link } from "react-router-dom";
import { formatDate } from "../../utils/formatters.js";
import { ROUTES } from "../../utils/constants.js";
import { StatusBadge } from "./StatusBadge.jsx";
import { Users, ArrowUpRight } from "lucide-react";

/**
 * Recent Members List for Administrators.
 *
 * @param {{
 *   members?: Array<Object>
 * }} props
 */
export function RecentMembersTable({ members = [] }) {
  return (
    <div className="bg-[#141416] border border-[#27272A] rounded-xl p-5 flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-bold font-display uppercase text-[#F4F4F5]">
            Recent Member Registrations
          </h2>
          <p className="text-xs text-[#8A8D93] mt-0.5">
            Latest member on-boarding activity
          </p>
        </div>
        <Link
          to={ROUTES.MEMBERS}
          className="text-xs font-semibold text-[#C8102E] hover:text-[#E01536] inline-flex items-center gap-1 transition-colors"
        >
          Manage <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {members.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#8A8D93] border border-dashed border-[#27272A] rounded-xl">
          <Users className="w-8 h-8 text-[#27272A] mb-2" />
          <p className="text-sm font-semibold text-[#F4F4F5]">No Registered Members</p>
          <p className="text-xs mt-1">New registrations will appear here.</p>
        </div>
      ) : (
        <div className="divide-y divide-[#27272A]">
          {members.map((member) => (
            <div
              key={member.id}
              className="py-3 flex items-center justify-between gap-3 hover:bg-[#1E1E22]/50 px-2 rounded-lg transition-colors"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#F4F4F5] truncate">
                  {member.full_name}
                </div>
                <div className="text-[11px] text-[#8A8D93] truncate">
                  {member.email} {member.phone ? `• ${member.phone}` : ""}
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-[11px] text-[#8A8D93] hidden sm:inline-block tabular-nums">
                  {formatDate(member.created_at)}
                </span>
                <StatusBadge status={member.is_active} type="account" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default RecentMembersTable;
