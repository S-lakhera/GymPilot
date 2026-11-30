import React from "react";
import { Award, Briefcase, Mail, Phone, Edit3 } from "lucide-react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../utils/constants.js";
import { StatusBadge } from "./StatusBadge.jsx";
import { formatCurrency } from "../../utils/formatters.js";

/**
 * Coach Profile Credentials Card for Trainers.
 */
export function CoachProfileCard({ profile }) {
  if (!profile) return null;

  return (
    <div className="bg-[#141416] border border-[#27272A] rounded-xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#27272A]">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <StatusBadge status={profile.is_active} type="account" />
            {profile.specialization && (
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-[#1E1E22] border border-[#27272A] text-[#F4F4F5]">
                {profile.specialization}
              </span>
            )}
          </div>
          <h2 className="text-2xl font-bold font-display uppercase text-[#F4F4F5]">
            {profile.full_name}
          </h2>
          <div className="flex flex-wrap items-center gap-4 text-xs text-[#8A8D93] mt-1">
            <span className="inline-flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#C8102E]" />
              {profile.email}
            </span>
            {profile.phone && (
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Phone className="w-3.5 h-3.5 text-[#C8102E]" />
                {profile.phone}
              </span>
            )}
          </div>
        </div>

        <Link
          to={ROUTES.PROFILE}
          className="btn-secondary text-xs py-2 px-3.5 self-start sm:self-auto inline-flex items-center gap-1.5"
        >
          <Edit3 className="w-3.5 h-3.5 text-[#C8102E]" />
          Edit Profile
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-3.5 rounded-xl bg-[#1E1E22] border border-[#27272A]">
          <div className="flex items-center gap-1.5 text-xs text-[#8A8D93] font-semibold uppercase tracking-wider mb-1">
            <Briefcase className="w-3.5 h-3.5 text-[#C8102E]" />
            Experience
          </div>
          <div className="font-display text-2xl font-bold text-[#F4F4F5] tabular-nums">
            {profile.experience_years ? `${profile.experience_years} Years` : "—"}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#1E1E22] border border-[#27272A] sm:col-span-2">
          <div className="flex items-center gap-1.5 text-xs text-[#8A8D93] font-semibold uppercase tracking-wider mb-1">
            <Award className="w-3.5 h-3.5 text-[#C8102E]" />
            Certifications
          </div>
          <div className="text-sm font-medium text-[#F4F4F5] truncate">
            {profile.certification || "No certifications listed"}
          </div>
        </div>
      </div>

      {profile.bio && (
        <div className="text-xs text-[#8A8D93] leading-relaxed pt-1">
          <strong className="text-[#F4F4F5]">Bio: </strong>
          {profile.bio}
        </div>
      )}

      {profile.monthly_salary && (
        <div className="text-xs text-[#8A8D93] pt-3 border-t border-[#27272A] flex items-center justify-between tabular-nums">
          <span>Contract Salary (Admin viewable)</span>
          <span className="font-semibold text-[#F4F4F5]">
            {formatCurrency(profile.monthly_salary)} / month
          </span>
        </div>
      )}
    </div>
  );
}

export default CoachProfileCard;
