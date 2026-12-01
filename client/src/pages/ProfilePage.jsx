import React, { useState, useRef, useEffect, useId } from "react";
import gsap from "gsap";
import {
  Mail,
  Phone,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Lock,
  Fingerprint,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth.js";
import { MemberProfileForm } from "./profile/MemberProfileForm.jsx";
import { TrainerProfileForm } from "./profile/TrainerProfileForm.jsx";
import { AdminProfileForm } from "./profile/AdminProfileForm.jsx";
import { ChangePasswordForm } from "./profile/ChangePasswordForm.jsx";

function matchesMediaQuery(query) {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(query).matches
  );
}

/**
 * Computes a simple profile completeness percentage from available user/profile fields.
 */
function computeCompleteness(user, profile, role) {
  const fields = [
    user?.firstName,
    user?.lastName,
    user?.email,
    user?.phone,
  ];

  if (role === "member") {
    fields.push(
      profile?.date_of_birth || profile?.dateOfBirth,
      profile?.gender,
      profile?.emergency_contact_name || profile?.emergencyContactName,
      profile?.emergency_contact_phone || profile?.emergencyContactPhone,
    );
  } else if (role === "trainer") {
    fields.push(
      profile?.specialization,
      profile?.certification,
      profile?.bio,
    );
  }

  const filled = fields.filter(
    (f) => f !== null && f !== undefined && String(f).trim() !== "",
  ).length;
  return Math.round((filled / fields.length) * 100);
}

/**
 * Profile Workspace Page — GymForge Athlete Dossier & Floor Clearance.
 * Full-width 1440px layout with atmospheric backdrop, sticky digital ID card,
 * GSAP entrance animations, 3D tilt on the ID pass, and tabbed content panels.
 *
 * @returns {JSX.Element}
 */
export function ProfilePage() {
  const { user, profile, isProfileComplete, role, restoreError, retryRestoreProfile } =
    useAuth();
  const [retrying, setRetrying] = useState(false);
  const [activeTab, setActiveTab] = useState("details");
  const tabsBaseId = useId();

  // GSAP refs
  const pageRef = useRef(null);
  const headerRef = useRef(null);
  const idCardRef = useRef(null);
  const sheenRef = useRef(null);
  const detailsPanelRef = useRef(null);
  const securityPanelRef = useRef(null);
  const dossierCardsRef = useRef(null);
  const isInitialTabRenderRef = useRef(true);

  const handleRetry = async () => {
    setRetrying(true);
    try {
      await retryRestoreProfile();
    } catch {
      // Handled via restoreError in AuthContext
    } finally {
      setRetrying(false);
    }
  };

  const formattedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

  const completeness = computeCompleteness(user, profile, role);
  const hasEmergencyContact = Boolean(
    profile?.emergency_contact_name ||
      profile?.emergencyContactName ||
      profile?.emergency_contact_phone ||
      profile?.emergencyContactPhone,
  );

  const roleBadgeLabel =
    role === "admin"
      ? "ADMINISTRATOR"
      : role === "trainer"
        ? "TRAINER"
        : "MEMBER";

  // --- GSAP Page Entrance Timeline ---
  useEffect(() => {
    if (matchesMediaQuery("(prefers-reduced-motion: reduce)") || !pageRef.current) {
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      if (headerRef.current) {
        tl.fromTo(
          headerRef.current,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.55 },
        );
      }

      if (idCardRef.current) {
        tl.fromTo(
          idCardRef.current,
          { x: -24, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.65 },
          "-=0.3",
        );
      }

      if (detailsPanelRef.current) {
        const cards = detailsPanelRef.current.querySelectorAll("[data-dossier-card]");
        if (cards.length > 0) {
          tl.fromTo(
            cards,
            { y: 22, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.09, duration: 0.55 },
            "-=0.35",
          );
        }
      }
    }, pageRef);

    return () => ctx.revert();
  }, []);

  // --- GSAP Tab Switch Transition ---
  useEffect(() => {
    if (isInitialTabRenderRef.current) {
      isInitialTabRenderRef.current = false;
      return;
    }

    const activePanel =
      activeTab === "details"
        ? detailsPanelRef.current
        : securityPanelRef.current;

    if (matchesMediaQuery("(prefers-reduced-motion: reduce)") || !activePanel) {
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        activePanel,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" },
      );
    }, pageRef);

    return () => ctx.revert();
  }, [activeTab]);

  // --- 3D Tilt + Cursor Sheen on Athlete ID Pass ---
  useEffect(() => {
    const card = idCardRef.current;
    const sheen = sheenRef.current;

    if (
      matchesMediaQuery("(prefers-reduced-motion: reduce)") ||
      !card ||
      !matchesMediaQuery("(pointer: fine)")
    ) {
      return;
    }

    const qx = gsap.quickTo(card, "rotateX", { duration: 0.4, ease: "power2.out" });
    const qy = gsap.quickTo(card, "rotateY", { duration: 0.4, ease: "power2.out" });

    gsap.set(card, { transformPerspective: 900 });

    const handleMove = (e) => {
      const rect = card.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const px = (cx / rect.width - 0.5) * 2;
      const py = (cy / rect.height - 0.5) * 2;

      qx(-py * 5);
      qy(px * 5);

      if (sheen) {
        sheen.style.background = `radial-gradient(circle at ${cx}px ${cy}px, rgba(200,16,46,0.12) 0%, transparent 60%)`;
        sheen.style.opacity = "1";
      }
    };

    const handleLeave = () => {
      gsap.to(card, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.5,
        ease: "power2.out",
      });
      if (sheen) {
        sheen.style.opacity = "0";
      }
    };

    card.addEventListener("pointermove", handleMove);
    card.addEventListener("pointerleave", handleLeave);

    return () => {
      card.removeEventListener("pointermove", handleMove);
      card.removeEventListener("pointerleave", handleLeave);
      qx.tween?.kill();
      qy.tween?.kill();
      gsap.killTweensOf(card);
    };
  }, []);

  const handleTabKeyDown = (e) => {
    const isNext = e.key === "ArrowDown" || e.key === "ArrowRight";
    const isPrev = e.key === "ArrowUp" || e.key === "ArrowLeft";
    const isHome = e.key === "Home";
    const isEnd = e.key === "End";

    if (!isNext && !isPrev && !isHome && !isEnd) {
      return;
    }

    e.preventDefault();
    const order = ["details", "security"];
    const currentIndex = order.indexOf(activeTab);
    let nextTab = activeTab;

    if (isHome) nextTab = order[0];
    else if (isEnd) nextTab = order[order.length - 1];
    else if (isNext) nextTab = order[(currentIndex + 1) % order.length];
    else if (isPrev) nextTab = order[(currentIndex - 1 + order.length) % order.length];

    setActiveTab(nextTab);
    const nextBtn = e.currentTarget.parentElement?.querySelector(
      `#${CSS.escape(`${tabsBaseId}-tab-${nextTab}`)}`,
    );
    nextBtn?.focus();
  };

  const readinessStatus =
    role === "admin"
      ? { ready: true, label: "System Clearance Active" }
      : role === "trainer"
        ? {
            ready: Boolean(profile?.specialization),
            label: `Coaching Credentials ${profile?.specialization ? "Filed" : "Pending"}`,
          }
        : {
            ready: hasEmergencyContact,
            label: `Emergency Contact ${hasEmergencyContact ? "Filed" : "Missing"}`,
          };

  const detailsTriggerId = `${tabsBaseId}-tab-details`;
  const detailsPanelId = `${tabsBaseId}-panel-details`;
  const securityTriggerId = `${tabsBaseId}-tab-security`;
  const securityPanelId = `${tabsBaseId}-panel-security`;

  return (
    <div ref={pageRef} className="w-full max-w-[1440px] mx-auto relative">
      {/* Atmospheric Dark Gym Backdrop */}
      <div
        className="fixed inset-0 w-full h-full pointer-events-none z-0"
        aria-hidden="true"
      >
        <img
          src="/media/motivation-lift.jpg"
          alt=""
          className="w-full h-full object-cover object-center opacity-[0.16]"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,transparent_0%,#0B0B0C_78%)]" />
      </div>

      {/* Page Content */}
      <div className="relative z-10 space-y-6">
        {/* Recoverable Network / Profile Error Notice */}
        {restoreError && (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm flex items-center justify-between gap-3 animate-slide-in">
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span className="text-xs">
                Could not load complete profile details due to a network or server
                issue. Basic session active.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              disabled={retrying}
              className="text-xs font-semibold underline hover:no-underline flex-shrink-0 disabled:opacity-50 cursor-pointer"
            >
              {retrying ? "Retrying..." : "Retry"}
            </button>
          </div>
        )}

        {/* 2-Column Asymmetric Dossier Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column — Sticky Header, Digital GymForge ID Pass & Tabs */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-24 space-y-6">
              {/* Hero Header */}
              <div ref={headerRef}>
                <p className="text-xs uppercase tracking-widest text-[#C8102E] font-semibold mb-2">
                  Athlete Credentials & Floor Clearance
                </p>
                <h1 className="font-display text-5xl sm:text-6xl leading-[0.95] tracking-normal font-bold text-[#F4F4F5]">
                  ATHLETE{" "}
                  <span className="text-[#C8102E]">DOSSIER.</span>
                </h1>
                <p className="text-sm text-[#8A8D93] mt-3 max-w-xl">
                  Manage your identity, floor clearance credentials, and security settings for your GymForge account.
                </p>
              </div>

              {/* Athlete Access Pass */}
              <div
                ref={idCardRef}
                className="bg-[#141416]/90 backdrop-blur-xl border border-[#27272A] rounded-2xl p-6 relative overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.75)]"
                style={{ willChange: "transform" }}
              >
                {/* Top-right radial crimson glow */}
                <div
                  className="absolute -top-10 -right-10 w-40 h-40 rounded-full pointer-events-none"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(200,16,46,0.20) 0%, transparent 70%)",
                  }}
                  aria-hidden="true"
                />

                {/* Angled GYMFORGE watermark */}
                <div
                  className="absolute bottom-4 right-4 font-display text-6xl font-black text-[#1E1E22]/40 -rotate-12 select-none pointer-events-none"
                  aria-hidden="true"
                >
                  GYMFORGE
                </div>

                {/* Cursor sheen overlay */}
                <div
                  ref={sheenRef}
                  className="absolute inset-0 rounded-2xl pointer-events-none transition-opacity duration-300"
                  style={{ opacity: 0 }}
                  aria-hidden="true"
                />

                {/* Avatar Badge */}
                <div className="relative z-10 flex items-center gap-4 mb-5">
                  <div className="w-16 h-16 rounded-2xl bg-[#C8102E]/15 text-[#E01536] flex items-center justify-center font-display font-bold text-3xl shadow-md border border-[#C8102E]/30 flex-shrink-0">
                    {user?.firstName?.[0] || "U"}
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-[#F4F4F5] font-display uppercase tracking-normal leading-tight">
                      {user?.firstName} {user?.lastName}
                    </h2>
                    <span
                      className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                        role === "admin"
                          ? "bg-[#C8102E]/15 text-[#E01536] border-[#C8102E]/30"
                          : role === "trainer"
                            ? "bg-blue-500/15 text-blue-400 border-blue-500/30"
                            : "bg-[#1E1E22] text-[#F4F4F5] border-[#27272A]"
                      }`}
                    >
                      {roleBadgeLabel}
                    </span>
                  </div>
                </div>

                {/* Profile Complete Status Pill */}
                <div className="relative z-10 mb-4">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                      isProfileComplete
                        ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25"
                        : "bg-amber-500/15 text-amber-400 border border-amber-500/25"
                    }`}
                  >
                    {isProfileComplete ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Profile Complete
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-3.5 h-3.5" /> Profile
                        Incomplete
                      </>
                    )}
                  </span>
                </div>

                {/* Contact Details */}
                <div className="relative z-10 space-y-2 text-xs text-[#8A8D93] mb-5">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#E01536]" />
                    <span className="font-medium text-[#F4F4F5] truncate">
                      {user?.email || "—"}
                    </span>
                  </div>
                  {user?.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-[#8A8D93]" />
                      <span>{user.phone}</span>
                    </div>
                  )}
                  {formattedDate && (
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-[#8A8D93]" />
                      <span>Member since {formattedDate}</span>
                    </div>
                  )}
                </div>

                {/* Floor Clearance Readiness Bar */}
                <div className="relative z-10 p-3.5 rounded-xl bg-[#0B0B0C] border border-[#27272A]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] uppercase tracking-wider text-[#8A8D93] font-semibold">
                      Floor Clearance Readiness
                    </span>
                    <span className="text-xs font-bold text-[#F4F4F5]">
                      {completeness}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#1E1E22] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${completeness}%`,
                        background:
                          completeness >= 80
                            ? "linear-gradient(90deg, #10B981, #34D399)"
                            : completeness >= 50
                              ? "linear-gradient(90deg, #F59E0B, #FBBF24)"
                              : "linear-gradient(90deg, #C8102E, #E01536)",
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-2 mt-2.5 text-[10px]">
                    <ShieldCheck
                      className={`w-3 h-3 ${readinessStatus.ready ? "text-emerald-400" : "text-[#8A8D93]"}`}
                    />
                    <span
                      className={
                        readinessStatus.ready
                          ? "text-emerald-400"
                          : "text-[#8A8D93]"
                      }
                    >
                      {readinessStatus.label}
                    </span>
                  </div>
                </div>
              </div>

              {/* Tab Switcher — Below ID Card */}
              <div
                role="tablist"
                aria-orientation="vertical"
                className="flex flex-col gap-1.5 p-1.5 rounded-xl bg-[#0B0B0C] border border-[#27272A]"
              >
                <button
                  id={`${tabsBaseId}-tab-details`}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "details"}
                  aria-controls={`${tabsBaseId}-panel-details`}
                  tabIndex={activeTab === "details" ? 0 : -1}
                  onClick={() => setActiveTab("details")}
                  onKeyDown={handleTabKeyDown}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] ${
                    activeTab === "details"
                      ? "bg-[#C8102E] text-white font-semibold"
                      : "text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#1E1E22]"
                  }`}
                >
                  <Fingerprint className="w-4 h-4" />
                  Profile Details
                </button>
                <button
                  id={`${tabsBaseId}-tab-security`}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "security"}
                  aria-controls={`${tabsBaseId}-panel-security`}
                  tabIndex={activeTab === "security" ? 0 : -1}
                  onClick={() => setActiveTab("security")}
                  onKeyDown={handleTabKeyDown}
                  className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] ${
                    activeTab === "security"
                      ? "bg-[#C8102E] text-white font-semibold"
                      : "text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#1E1E22]"
                  }`}
                >
                  <Lock className="w-4 h-4" />
                  Security & Password
                </button>
              </div>
            </div>
          </div>

          {/* Right Column — Numbered Dossier Modules */}
          <div
            className={`lg:col-span-8 lg:pt-0 ${
              activeTab === "security"
                ? "lg:self-center pb-8 lg:pb-0"
                : "lg:self-start pb-16"
            }`}
            ref={dossierCardsRef}
          >
            <div
              ref={detailsPanelRef}
              id={detailsPanelId}
              role="tabpanel"
              aria-labelledby={detailsTriggerId}
              tabIndex={0}
              hidden={activeTab !== "details"}
              className={`focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] focus-visible:rounded-2xl ${
                activeTab !== "details" ? "hidden" : ""
              }`}
            >
              {role === "member" && <MemberProfileForm />}
              {role === "trainer" && <TrainerProfileForm />}
              {role === "admin" && <AdminProfileForm />}
              {!role && (
                <div
                  data-dossier-card
                  className="bg-[#141416]/90 backdrop-blur-md border border-[#27272A] rounded-2xl p-6 text-center text-xs text-[#8A8D93]"
                >
                  Loading role information...
                </div>
              )}
            </div>

            <div
              ref={securityPanelRef}
              id={securityPanelId}
              role="tabpanel"
              aria-labelledby={securityTriggerId}
              tabIndex={0}
              hidden={activeTab !== "security"}
              className={`focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E] focus-visible:rounded-2xl ${
                activeTab !== "security" ? "hidden" : ""
              }`}
            >
              <ChangePasswordForm />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
