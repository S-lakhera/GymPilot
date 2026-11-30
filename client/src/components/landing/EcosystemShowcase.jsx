import React, { useState, useRef, useLayoutEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Smartphone,
  Dumbbell,
  Shield,
  CheckCircle2,
  ArrowRight,
  Ticket,
  Flame,
  TrendingUp,
} from 'lucide-react';
import { ROUTES } from '../../utils/constants.js';
import { createMotionContext } from '../../utils/gsapConfig.js';

const WORKSPACE_TABS = [
  {
    id: 'member',
    label: 'Member Mobile PWA',
    icon: Smartphone,
    eyebrow: 'ATHLETE PORTAL',
    title: 'YOUR PASSES, WORKOUT SPLITS & STREAKS IN ONE PLACE',
    description:
      'Installable mobile-first workspace with concurrent multi-category passes, queued renewals, interactive exercise checklists, and a 16-week Cherry Crimson activity heatmap.',
    bullets: [
      'Category-isolated passes with zero overlap friction',
      '16-week attendance heatmap & current streak counters',
      'Interactive day-split checklists with 1-on-1 coach info',
    ],
    previewType: 'member',
  },
  {
    id: 'trainer',
    label: 'Trainer Coaching Hub',
    icon: Dumbbell,
    eyebrow: 'COACH COMMAND',
    title: 'ATHLETE ROSTERS, LIVE FLOOR STATUS & SPLIT BUILDER',
    description:
      'Review assigned athletes in real time, monitor live gym check-ins, inspect individual attendance heatmaps, and publish structured multi-day workout splits.',
    bullets: [
      'Live "In Gym Now" floor presence indicators',
      'Multi-day workout split builder with custom exercises',
      '10-day coaching grace period & pass health alerts',
    ],
    previewType: 'trainer',
  },
  {
    id: 'admin',
    label: 'Executive Admin Desk',
    icon: Shield,
    eyebrow: 'OPERATIONS & FINANCE',
    title: 'NET REVENUE TELEMETRY, CHECK-INS & LIFECYCLE SYNC',
    description:
      'Complete operational control over member directories, express floor check-in desks, gross-vs-net refund ledgers, promo codes, and expiration outreach.',
    bullets: [
      'Strict separation of Gross Payments vs. Net Revenue',
      'Express check-in desk with soft pass override guardrails',
      'On-demand subscription sync & expiration reminder queue',
    ],
    previewType: 'admin',
  },
];

/**
 * Section 4 — The GymForge Ecosystem (#workspaces).
 * Interactive 3-tab showcase switching smoothly with GSAP between Member, Trainer, and Admin previews.
 *
 * @returns {JSX.Element}
 */
export function EcosystemShowcase() {
  const [activeTab, setActiveTab] = useState('member');
  const panelRef = useRef(null);

  const currentTab = WORKSPACE_TABS.find((t) => t.id === activeTab) || WORKSPACE_TABS[0];

  useLayoutEffect(() => {
    const cleanup = createMotionContext((gsap) => {
      if (panelRef.current) {
        gsap.fromTo(
          panelRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out' }
        );
      }
    }, panelRef);

    return cleanup;
  }, [activeTab]);

  return (
    <section
      id="workspaces"
      className="scroll-mt-24 py-20 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto space-y-10"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs tracking-[0.2em] uppercase text-[#C8102E] font-semibold">
            THE GYMFORGE ECOSYSTEM
          </p>
          <h2 className="font-display text-3xl sm:text-5xl font-bold uppercase leading-[0.95] tracking-normal text-[#F4F4F5]">
            THREE SPECIALIZED ROLE WORKSPACES
          </h2>
        </div>

        {/* 3-Tab Switcher */}
        <div
          role="tablist"
          aria-label="GymForge Workspaces"
          className="inline-flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-[#141416] border border-[#27272A]"
        >
          {WORKSPACE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isSelected = tab.id === activeTab;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'bg-[#C8102E] text-white'
                    : 'text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#1E1E22]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Showcase Container */}
      <div className="bg-[#141416] border border-[#27272A] rounded-2xl p-6 sm:p-10">
        <div
          ref={panelRef}
          role="tabpanel"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          {/* Left Copy & Checklist */}
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs tracking-[0.2em] uppercase text-[#C8102E] font-semibold">
              {currentTab.eyebrow}
            </p>
            <h3 className="font-display text-2xl sm:text-4xl font-bold uppercase text-[#F4F4F5] leading-[0.98]">
              {currentTab.title}
            </h3>
            <p className="text-sm text-[#8A8D93] leading-relaxed">
              {currentTab.description}
            </p>
            <ul className="space-y-2.5 pt-2 border-t border-[#27272A]">
              {currentTab.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5 text-sm text-[#F4F4F5]">
                  <CheckCircle2 className="w-4 h-4 text-[#C8102E] shrink-0 mt-0.5" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <Link
                to={ROUTES.LOGIN}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E1E22] border border-[#27272A] hover:border-[#C8102E] text-xs font-semibold text-[#F4F4F5] transition-colors"
              >
                <span>Try Live Role Demo</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#C8102E]" />
              </Link>
            </div>
          </div>

          {/* Right Stylized Dark UI Preview Card */}
          <div className="lg:col-span-6">
            {currentTab.previewType === 'member' && (
              <div className="rounded-xl bg-[#0B0B0C] border border-[#27272A] p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 text-[11px] font-semibold uppercase">
                    <Ticket className="w-3.5 h-3.5" /> Active Pass
                  </span>
                  <span className="text-xs text-[#8A8D93] tabular-nums">18 Days Left</span>
                </div>
                <div>
                  <div className="font-display text-2xl font-bold uppercase text-[#F4F4F5]">
                    STRENGTH QUARTERLY PASS
                  </div>
                  <p className="text-xs text-[#8A8D93] mt-0.5">
                    Auto-queued renewal ready • Push / Pull / Legs Split
                  </p>
                </div>
                {/* Mini Cherry Crimson Heatmap Preview */}
                <div className="pt-3 border-t border-[#27272A] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#8A8D93]">16-Week Activity</span>
                    <span className="inline-flex items-center gap-1 text-[#F4F4F5] font-semibold tabular-nums">
                      <Flame className="w-3.5 h-3.5 text-[#C8102E]" /> 12-Day Streak
                    </span>
                  </div>
                  <div className="grid grid-cols-12 gap-1.5">
                    {[
                      '#1E1E22', '#4C0519', '#9F1239', '#C8102E', '#FF2A4B', '#C8102E',
                      '#1E1E22', '#9F1239', '#C8102E', '#FF2A4B', '#4C0519', '#C8102E',
                      '#4C0519', '#C8102E', '#FF2A4B', '#1E1E22', '#9F1239', '#C8102E',
                      '#C8102E', '#FF2A4B', '#9F1239', '#4C0519', '#C8102E', '#FF2A4B',
                    ].map((color, idx) => (
                      <div
                        key={idx}
                        className="h-3 rounded-sm"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {currentTab.previewType === 'trainer' && (
              <div className="rounded-xl bg-[#0B0B0C] border border-[#27272A] overflow-hidden relative min-h-[240px] flex items-end p-5">
                <video
                  src="/media/coaching-session.mp4"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="none"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(90deg, #0B0B0C 35%, rgba(11,11,12,0.35) 100%)',
                  }}
                />
                <div className="relative z-10 space-y-3 max-w-sm">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 text-[11px] font-semibold">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    4 Athletes In Gym Now
                  </span>
                  <div className="font-display text-2xl font-bold uppercase text-[#F4F4F5]">
                    COACH ROSTER &amp; SPLIT BUILDER
                  </div>
                  <p className="text-xs text-[#8A8D93]">
                    Real-time check-in telemetry paired with 1-click multi-day split assignments.
                  </p>
                </div>
              </div>
            )}

            {currentTab.previewType === 'admin' && (
              <div className="rounded-xl bg-[#0B0B0C] border border-[#27272A] p-5 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-lg bg-[#141416] border border-[#27272A]">
                    <span className="text-[11px] uppercase tracking-wider text-[#8A8D93]">
                      Net Revenue MTD
                    </span>
                    <div className="font-display text-2xl font-bold text-[#F4F4F5] tabular-nums mt-1">
                      ₹1,48,900
                    </div>
                  </div>
                  <div className="p-3.5 rounded-lg bg-[#141416] border border-[#27272A]">
                    <span className="text-[11px] uppercase tracking-wider text-[#8A8D93]">
                      Live Floor Check-Ins
                    </span>
                    <div className="font-display text-2xl font-bold text-[#C8102E] tabular-nums mt-1">
                      42 Active
                    </div>
                  </div>
                </div>
                <div className="p-3.5 rounded-lg bg-[#141416] border border-[#27272A] flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <TrendingUp className="w-4 h-4 text-[#C8102E]" />
                    <span className="text-xs font-medium text-[#F4F4F5]">
                      Self-Healing Calendar Status Sync
                    </span>
                  </div>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 font-semibold">
                    Verified
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default EcosystemShowcase;
