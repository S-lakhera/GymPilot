import React from "react";
import { formatDate } from "../../utils/formatters.js";

/**
 * Admin members data table with status indicators and action controls.
 *
 * @param {{
 *   members: Array<Object>,
 *   onViewMember: (member: Object) => void,
 *   onRequestToggleStatus: (member: Object) => void,
 *   togglingId?: number|null
 * }} props
 */
export function MemberTable({
  members,
  onViewMember,
  onRequestToggleStatus,
  togglingId = null,
}) {
  if (!members || members.length === 0) {
    return (
      <div className="text-center py-16 px-4 rounded-xl border border-[#27272A] bg-[#141416]">
        <p className="text-sm text-[#8A8D93]">No member accounts match the current filter or search criteria.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-[#27272A] bg-[#141416] shadow-lg">
      <table className="w-full text-left text-xs">
        <thead className="bg-[#1E1E22] text-[#8A8D93] uppercase tracking-wider font-medium text-[11px] border-b border-[#27272A]">
          <tr>
            <th className="py-3.5 px-4">Member</th>
            <th className="py-3.5 px-4">Phone</th>
            <th className="py-3.5 px-4">Account Status</th>
            <th className="py-3.5 px-4">Emergency Contact</th>
            <th className="py-3.5 px-4">Joined</th>
            <th className="py-3.5 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#27272A] text-[#F4F4F5]">
          {members.map((member) => {
            const isActive = Boolean(member.is_active);
            const initials = `${member.first_name?.[0] || ""}${member.last_name?.[0] || ""}`.toUpperCase() || "M";
            const isToggling = togglingId === member.id;

            return (
              <tr key={member.id} className="hover:bg-[#1E1E22]/60 transition-colors">
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#C8102E]/15 border border-[#C8102E]/30 text-[#E01536] flex items-center justify-center font-bold text-xs shrink-0">
                      {initials}
                    </div>
                    <div>
                      <div className="font-semibold text-[#F4F4F5]">
                        {member.first_name} {member.last_name}
                      </div>
                      <div className="text-[11px] text-[#8A8D93] font-mono">
                        {member.email}
                      </div>
                    </div>
                  </div>
                </td>

                <td className="py-3.5 px-4 text-[#A1A1AA] font-mono">
                  {member.phone || "—"}
                </td>

                <td className="py-3.5 px-4">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      isActive
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                        isActive ? "bg-emerald-400" : "bg-rose-400"
                      }`}
                    />
                    {isActive ? "Active" : "Deactivated"}
                  </span>
                </td>

                <td className="py-3.5 px-4 text-[#8A8D93]">
                  {member.emergency_contact_name ? (
                    <div>
                      <span className="text-[#F4F4F5] font-medium">
                        {member.emergency_contact_name}
                      </span>
                      {member.emergency_contact_phone && (
                        <div className="text-[10px] text-[#8A8D93] font-mono">
                          {member.emergency_contact_phone}
                        </div>
                      )}
                    </div>
                  ) : (
                    <span className="text-[#8A8D93]/60 italic">Not provided</span>
                  )}
                </td>

                <td className="py-3.5 px-4 whitespace-nowrap text-[#8A8D93]">
                  {formatDate(member.created_at)}
                </td>

                <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-2">
                  <button
                    type="button"
                    onClick={() => onViewMember(member)}
                    className="inline-flex items-center px-2.5 py-1 rounded text-xs font-medium text-[#F4F4F5] bg-[#1E1E22] border border-[#27272A] hover:border-[#C8102E]/50 hover:text-[#E01536] transition-colors"
                  >
                    View
                  </button>

                  <button
                    type="button"
                    onClick={() => onRequestToggleStatus(member)}
                    disabled={isToggling}
                    className={`inline-flex items-center px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                      isActive
                        ? "text-rose-400 hover:text-rose-300 hover:bg-rose-500/10"
                        : "text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10"
                    } disabled:opacity-50`}
                  >
                    {isToggling ? "Updating..." : isActive ? "Deactivate" : "Reactivate"}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

