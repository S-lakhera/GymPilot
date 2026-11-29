import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  Users,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Dumbbell,
  Calendar,
  Mail,
  Phone,
  Sparkles,
  ArrowRight,
  Send,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { useCoaching } from '../../hooks/useCoaching.js';
import { formatDateIST } from '../../utils/formatters.js';
import { ROUTES } from '../../utils/constants.js';

export function MemberCoachingPage() {
  const [requestModalCoach, setRequestModalCoach] = useState(null);
  const [requestNotes, setRequestNotes] = useState('');
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [genderFilter, setGenderFilter] = useState('ALL'); // 'ALL' | 'male' | 'female'

  const {
    data,
    trainers,
    isLoading,
    isSubmitting,
    error,
    requestCoach,
    cancelCoachRequest,
    refresh,
  } = useCoaching();

  const rawAssignment = data?.currentAssignment || data?.assignment;
  const assignment = rawAssignment
    ? {
        id: rawAssignment.id,
        status: rawAssignment.status,
        trainerName:
          rawAssignment.trainerName ||
          `${rawAssignment.trainer_first_name || ''} ${rawAssignment.trainer_last_name || ''}`.trim() ||
          'Trainer',
        trainerGender:
          rawAssignment.trainerGender || rawAssignment.trainer_gender || rawAssignment.gender || 'male',
        specialization:
          rawAssignment.specialization || rawAssignment.trainer_specialization || 'Certified Coach',
        experienceYears:
          rawAssignment.experienceYears ?? rawAssignment.trainer_experience_years ?? 0,
        assignedAt:
          rawAssignment.assignedAt || rawAssignment.start_date || rawAssignment.created_at,
        gracePeriodEndsAt:
          rawAssignment.gracePeriodEndsAt || rawAssignment.grace_period_ends_at,
        trainerEmail: rawAssignment.trainerEmail || rawAssignment.trainer_email,
        trainerPhone: rawAssignment.trainerPhone || rawAssignment.trainer_phone,
        bio: rawAssignment.bio || rawAssignment.trainer_bio,
        certifications:
          rawAssignment.certifications || rawAssignment.trainer_certification,
        notes: rawAssignment.notes,
      }
    : null;

  const rawPending = data?.pendingRequest;
  const pendingRequest = rawPending
    ? {
        requestId: rawPending.id || rawPending.requestId,
        trainerName:
          rawPending.trainerName ||
          `${rawPending.trainer_first_name || ''} ${rawPending.trainer_last_name || ''}`.trim() ||
          'Trainer',
        trainerGender:
          rawPending.trainerGender || rawPending.trainer_gender || 'male',
        trainerSpecialization:
          rawPending.trainerSpecialization || rawPending.trainer_specialization || 'Certified Coach',
        requestedAt:
          rawPending.requestedAt || rawPending.requested_at || rawPending.created_at,
        notes: rawPending.notes,
      }
    : null;

  const hasActivePass = Boolean(data?.hasActivePass);
  const activePassSummary = data?.activePassSummary || (hasActivePass ? 'Active Pass' : 'No Active Pass');

  // Handles requesting a coach
  const handleOpenRequest = (coach) => {
    setRequestModalCoach(coach);
    setRequestNotes('');
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    if (!requestModalCoach) return;
    try {
      await requestCoach({
        trainerId: requestModalCoach.trainerId || requestModalCoach.id,
        notes: requestNotes.trim(),
      });
      setRequestModalCoach(null);
    } catch (err) {
      // Error handled by hook toast
    }
  };

  // Handles canceling pending request
  const handleConfirmCancel = async () => {
    if (!pendingRequest?.requestId) return;
    try {
      await cancelCoachRequest(pendingRequest.requestId);
      setCancelModalOpen(false);
    } catch (err) {
      // Error handled by hook toast
    }
  };

  if (isLoading && !data) {
    return (
      <div className="space-y-6 animate-pulse p-4 sm:p-6 max-w-7xl mx-auto">
        <div className="h-10 bg-[#141416] border border-[#27272A] rounded-xl w-1/3" />
        <div className="h-64 bg-[#141416] border border-[#27272A] rounded-2xl" />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto">
        <div className="p-8 text-center bg-[#141416] border border-[#27272A] rounded-2xl shadow-sm">
          <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-[#F4F4F5] mb-2">Failed to Load Coaching Status</h2>
          <p className="text-sm text-[#8A8D93] mb-4">{error}</p>
          <button
            onClick={() => refresh()}
            className="px-4 py-2 bg-[#C8102E] hover:bg-[#E01536] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-2 transition-colors shadow-lg shadow-[#C8102E]/25"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Hero Banner with Lazy Video Accent */}
      <div className="relative overflow-hidden rounded-2xl bg-[#141416] border border-[#27272A] p-5 sm:p-7 shadow-lg">
        <video
          src="/media/coaching-session.mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 h-full w-full sm:w-3/5 object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: 'linear-gradient(90deg, #0B0B0C 35%, rgba(11,11,12,0.35) 100%)',
          }}
        />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#E01536] mb-1.5">
              1-on-1 Coaching Network
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold font-display uppercase tracking-tight text-[#F4F4F5]">
              Personal Coaching
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-1 max-w-2xl">
              Connect with elite certified trainers for 1-on-1 personalized guidance and accountability.
            </p>
          </div>
          <button
            onClick={refresh}
            disabled={isLoading}
            className="self-start sm:self-auto flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#1E1E22]/90 border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-[#C8102E]/50 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh Status
          </button>
        </div>
      </div>

      {/* STATE 1: ACTIVE OR PAUSED ASSIGNED COACH */}
      {assignment && (
        <div className="space-y-4 animate-fade-in">
          {/* Grace Period Alert Banner if PAUSED */}
          {assignment.status === 'PAUSED' && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-amber-300">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
                <div>
                  <h4 className="font-semibold text-sm">
                    Coaching Paused — 10-Day Grace Period Active
                  </h4>
                  <p className="text-xs text-amber-200/80 mt-0.5">
                    Your membership pass has expired. Your 1-on-1 coach assignment remains reserved until{' '}
                    <span className="font-bold underline">
                      {formatDateIST(assignment.gracePeriodEndsAt)}
                    </span>
                    . Renew any active pass to restore your coaching sessions instantly!
                  </p>
                </div>
              </div>
              <Link
                to={ROUTES.PLANS}
                className="shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 text-[#0B0B0C] font-semibold text-xs hover:bg-amber-400 transition-colors shadow-sm"
              >
                Renew Gym Pass
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}

          {/* Active Coaching Status Card with Direct Link to Workouts */}
          <div className="p-5 sm:p-6 rounded-2xl bg-[#141416] border border-[#27272A] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3.5 sm:gap-4">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-[#C8102E]/15 border border-[#C8102E]/35 flex items-center justify-center text-[#E01536] font-display font-bold text-2xl shadow-inner shrink-0">
                {assignment.trainerName?.[0]?.toUpperCase() || 'C'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base sm:text-lg font-bold text-[#F4F4F5]">
                    {assignment.trainerName}
                  </h3>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle className="w-3 h-3" />
                    {assignment.status === 'ACTIVE' ? 'Active Coach' : 'Paused'}
                  </span>
                </div>
                <p className="text-xs text-[#E01536] font-medium mt-0.5">
                  {assignment.specialization} • Assigned {formatDateIST(assignment.assignedAt)}
                </p>
                <p className="text-xs text-[#8A8D93] mt-1">
                  Your customized workout routine, exercise checklist, and direct coach communication are in your Workouts workspace.
                </p>
              </div>
            </div>

            <Link
              to={ROUTES.WORKOUTS}
              className="w-full sm:w-auto shrink-0 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#C8102E] hover:bg-[#E01536] text-white font-semibold text-xs transition-colors shadow-lg shadow-[#C8102E]/25"
            >
              <Dumbbell className="w-4 h-4" />
              <span>Go to Workouts & Coach</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* STATE 2: PENDING REQUEST UNDER REVIEW */}
      {!assignment && pendingRequest && (
        <div className="bg-[#141416] border border-[#27272A] rounded-2xl p-6 shadow-sm animate-fade-in space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#27272A]">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <Clock className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-[#F4F4F5]">
                    Coaching Request Under Review
                  </h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    Pending Admin Approval
                  </span>
                </div>
                <p className="text-xs text-[#8A8D93] mt-0.5">
                  Requested on {formatDateIST(pendingRequest.requestedAt)}
                </p>
              </div>
            </div>

            <button
              onClick={() => setCancelModalOpen(true)}
              disabled={isSubmitting}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 text-xs font-medium transition-colors disabled:opacity-50"
            >
              <XCircle className="w-3.5 h-3.5" />
              Cancel Request
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm pt-2">
            <div>
              <span className="text-xs text-[#8A8D93] uppercase tracking-wider block mb-1">
                Selected Trainer
              </span>
              <div className="flex items-center gap-2">
                <p className="text-base font-semibold text-[#F4F4F5]">
                  {pendingRequest.trainerName}
                </p>
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                    pendingRequest.trainerGender === 'female'
                      ? 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/30'
                      : 'bg-sky-500/10 text-sky-400 border-sky-500/30'
                  }`}
                >
                  {pendingRequest.trainerGender === 'female' ? 'Female' : 'Male'}
                </span>
              </div>
              <p className="text-xs text-[#E01536]">
                {pendingRequest.trainerSpecialization || 'Personal Trainer'}
              </p>
            </div>
            {pendingRequest.notes && (
              <div>
                <span className="text-xs text-[#8A8D93] uppercase tracking-wider block mb-1">
                  Your Message / Goals
                </span>
                <p className="text-xs text-[#A1A1AA] bg-[#1E1E22] p-2.5 rounded-lg border border-[#27272A] italic">
                  "{pendingRequest.notes}"
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* STATE 3: UNASSIGNED - TRAINER CATALOG */}
      {!assignment && !pendingRequest && (
        <div className="space-y-6">
          {/* Active Pass Warning / Prerequisite Prompt */}
          {!hasActivePass ? (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-amber-300">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm">
                    Active Membership Pass Required
                  </h4>
                  <p className="text-xs text-amber-200/80 mt-0.5">
                    To request 1-on-1 personal coaching, you must hold an active gym pass or subscription.
                    You can browse our certified trainer roster below while choosing your membership pass.
                  </p>
                </div>
              </div>
              <Link
                to={ROUTES.PLANS}
                className="shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C8102E] hover:bg-[#E01536] text-white font-semibold text-xs transition-colors shadow-sm"
              >
                Browse Plans
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between text-xs text-emerald-300">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>
                  Active membership verified:{' '}
                  <span className="font-semibold">{activePassSummary?.planName || 'Active Pass'}</span>
                </span>
              </div>
              <span className="text-[#8A8D93]">Choose your preferred coach below</span>
            </div>
          )}

          {/* Trainer Catalog Header & Gender Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-[#F4F4F5]">
                Meet Our Certified Coaching Team
              </h3>
              <p className="text-xs text-[#8A8D93] mt-0.5">
                Select a coach aligned with your personal goals. Once requested, the gym admin will confirm your slot.
              </p>
            </div>

            {/* Gender Filter Toggle */}
            <div className="flex items-center gap-1.5 p-1 bg-[#141416] border border-[#27272A] rounded-lg text-xs self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setGenderFilter('ALL')}
                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                  genderFilter === 'ALL'
                    ? 'bg-[#C8102E] text-white font-semibold'
                    : 'text-[#8A8D93] hover:text-[#F4F4F5]'
                }`}
              >
                All Coaches ({trainers.length})
              </button>
              <button
                type="button"
                onClick={() => setGenderFilter('male')}
                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                  genderFilter === 'male'
                    ? 'bg-sky-500 text-[#0B0B0C] font-semibold'
                    : 'text-[#8A8D93] hover:text-[#F4F4F5]'
                }`}
              >
                Male ({trainers.filter((t) => (t.gender || 'male').toLowerCase() === 'male').length})
              </button>
              <button
                type="button"
                onClick={() => setGenderFilter('female')}
                className={`px-3 py-1 rounded-md font-medium transition-colors ${
                  genderFilter === 'female'
                    ? 'bg-fuchsia-500 text-[#0B0B0C] font-semibold'
                    : 'text-[#8A8D93] hover:text-[#F4F4F5]'
                }`}
              >
                Female ({trainers.filter((t) => (t.gender || 'male').toLowerCase() === 'female').length})
              </button>
            </div>
          </div>

          {/* Trainer Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {trainers
              .filter((coach) => {
                if (genderFilter === 'ALL') return true;
                return (coach.gender || 'male').toLowerCase() === genderFilter.toLowerCase();
              })
              .map((coach) => {
                const coachId = coach.id || coach.trainerId;
                const fullName =
                  coach.fullName ||
                  `${coach.first_name || ''} ${coach.last_name || ''}`.trim() ||
                  'Trainer';
                const gender = coach.gender || 'male';
                const specialization = coach.specialization || 'Personal Trainer';
                const experienceYears = coach.experienceYears ?? coach.experience_years ?? 0;
                const bio = coach.bio;
                const certifications = coach.certifications || coach.certification;
                const activeCount = Number(coach.activeClientsCount ?? coach.active_clients_count ?? 0);
                const maxClients = Number(coach.maxClients ?? coach.max_clients ?? 10);
                const isAtCapacity =
                  coach.is_at_capacity !== undefined
                    ? Boolean(coach.is_at_capacity)
                    : activeCount >= maxClients;

                return (
                  <div
                    key={coachId}
                    className="bg-[#141416] border border-[#27272A] rounded-xl p-5 shadow-sm hover:border-[#C8102E]/45 transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Top Row: Initials & Capacity */}
                      <div className="flex items-start justify-between gap-3 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-[#C8102E]/15 border border-[#C8102E]/30 flex items-center justify-center text-[#E01536] font-bold text-lg">
                          {fullName[0]?.toUpperCase() || 'T'}
                        </div>
                        <div className="text-right">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                              isAtCapacity
                                ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            }`}
                          >
                            {isAtCapacity ? 'At Capacity' : `${maxClients - activeCount} spots open`}
                          </span>
                          <p className="text-[10px] text-[#8A8D93] mt-0.5">
                            {activeCount} / {maxClients} Athletes
                          </p>
                        </div>
                      </div>

                      {/* Coach Identity & Gender Pill */}
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-base font-bold text-[#F4F4F5]">
                          {fullName}
                        </h4>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                            gender === 'female'
                              ? 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/30'
                              : 'bg-sky-500/10 text-sky-400 border-sky-500/30'
                          }`}
                        >
                          {gender === 'female' ? 'Female' : 'Male'}
                        </span>
                      </div>
                    <p className="text-xs font-medium text-[#E01536] mt-0.5">
                      {specialization}
                    </p>
                    <p className="text-xs text-[#8A8D93] mt-1 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#8A8D93]" />
                      {experienceYears} Years Experience
                    </p>

                    {/* Bio */}
                    {bio && (
                      <p className="text-xs text-[#8A8D93] mt-3 line-clamp-3 leading-relaxed">
                        {bio}
                      </p>
                    )}

                    {/* Certifications */}
                    {certifications && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {certifications.split(',').slice(0, 3).map((cert, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] px-2 py-0.5 rounded bg-[#1E1E22] border border-[#27272A] text-[#A1A1AA]"
                          >
                            {cert.trim()}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Action Button */}
                  <div className="mt-5 pt-4 border-t border-[#27272A]">
                    <button
                      onClick={() =>
                        handleOpenRequest({
                          ...coach,
                          trainerId: coachId,
                          id: coachId,
                          fullName,
                          specialization,
                          activeClientsCount: activeCount,
                          maxClients,
                        })
                      }
                      disabled={!hasActivePass || isAtCapacity}
                      className="w-full flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg bg-[#C8102E] hover:bg-[#E01536] text-white font-semibold text-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-sm shadow-[#C8102E]/20"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {isAtCapacity ? 'Trainer at Capacity' : 'Request Coaching'}
                    </button>
                    {!hasActivePass && (
                      <p className="text-[10px] text-center text-[#8A8D93] mt-1.5">
                        Pass required to request
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* REQUEST COACH MODAL */}
      {requestModalCoach && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#141416] border border-[#27272A] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[#27272A] pb-3">
              <h3 className="text-base font-bold text-[#F4F4F5]">
                Request Coaching: {requestModalCoach.fullName}
              </h3>
              <button
                onClick={() => setRequestModalCoach(null)}
                className="text-[#8A8D93] hover:text-[#F4F4F5] text-sm p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitRequest} className="space-y-4">
              <div className="p-3 rounded-lg bg-[#1E1E22] border border-[#27272A] text-xs space-y-1">
                <p className="text-[#F4F4F5] font-semibold">
                  Coach Specialization: {requestModalCoach.specialization}
                </p>
                <p className="text-[#8A8D93]">
                  Client Load: {requestModalCoach.activeClientsCount || 0} / {requestModalCoach.maxClients || 10} athletes
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#8A8D93] mb-1">
                  Fitness Goals & Notes (Optional)
                </label>
                <textarea
                  rows={4}
                  value={requestNotes}
                  onChange={(e) => setRequestNotes(e.target.value)}
                  placeholder="Share your target goals (e.g., strength training, fat loss, marathon prep) and preferred training times..."
                  className="w-full bg-[#1E1E22] border border-[#27272A] rounded-lg p-3 text-xs text-[#F4F4F5] placeholder:text-[#8A8D93]/70 focus:outline-none focus:border-[#C8102E] transition-colors"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRequestModalCoach(null)}
                  className="px-4 py-2 rounded-lg bg-[#1E1E22] border border-[#27272A] text-xs text-[#8A8D93] hover:text-[#F4F4F5] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C8102E] hover:bg-[#E01536] text-white font-semibold text-xs transition-colors disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {isSubmitting ? 'Submitting...' : 'Submit Coaching Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CANCEL PENDING REQUEST CONFIRMATION MODAL */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#141416] border border-[#27272A] rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 mx-auto">
              <XCircle className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h3 className="text-base font-bold text-[#F4F4F5]">
                Cancel Coaching Request?
              </h3>
              <p className="text-xs text-[#8A8D93] mt-1">
                Are you sure you want to withdraw your pending request for{' '}
                <span className="font-semibold text-[#F4F4F5]">
                  {pendingRequest?.trainerName}
                </span>
                ? You can request another coach at any time.
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCancelModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-[#1E1E22] border border-[#27272A] text-xs text-[#8A8D93] hover:text-[#F4F4F5] transition-colors"
              >
                Keep Request
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={isSubmitting}
                className="px-4 py-2 rounded-lg bg-rose-500 text-white font-semibold text-xs hover:bg-rose-600 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? 'Canceling...' : 'Yes, Cancel Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MemberCoachingPage;

