import React from 'react';
import { CheckCircle2, Flame, ShieldCheck } from 'lucide-react';

const TRAINING_GUIDES = [
  {
    id: 'conditioning',
    image: '/media/discipline-conditioning.webp',
    alt: 'Athlete pushing prowler sled during conditioning training',
    eyebrow: 'Energy Systems & Output',
    title: 'Metabolic & Conditioning Prep',
    icon: Flame,
    rules: [
      'Complete a 5-minute dynamic ramp before heavy compound sets.',
      'Hold 60–90s controlled nasal recovery between high-output sled or erg sprints.',
      'Cap conditioning work at RPE 8 so strength adaptations stay sharp.',
    ],
  },
  {
    id: 'mobility',
    image: '/media/discipline-mobility.webp',
    alt: 'Athlete performing kettlebell hip and thoracic mobility drill',
    eyebrow: 'Joint Health & Longevity',
    title: 'Mobility & Active Recovery',
    icon: ShieldCheck,
    rules: [
      'Open thoracic extension and hip capsules prior to lower-body splits.',
      'Pause 2 seconds in end-range stretches with slow 4-second exhales.',
      'Finish intense blocks with 5 minutes of parasympathetic cooldown.',
    ],
  },
];

/**
 * Section B — Training & Recovery Visual Guide.
 * Two-column visual split reusing conditioning and mobility `.webp` assets with crisp session checklists.
 *
 * @returns {JSX.Element}
 */
export function TrainingRecoveryGuideSection() {
  return (
    <section aria-labelledby="training-recovery-heading" className="space-y-5 pt-2">
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#C8102E]">
          Session Architecture
        </span>
        <h2
          id="training-recovery-heading"
          className="font-display text-2xl sm:text-3xl font-bold uppercase tracking-[0.025em] text-[#F4F4F5] mt-1"
        >
          Training &amp; Recovery Visual Guide
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {TRAINING_GUIDES.map((guide) => {
          const Icon = guide.icon;
          return (
            <article
              key={guide.id}
              className="relative overflow-hidden rounded-2xl border border-[#27272A] bg-[#141416] min-h-[340px] flex flex-col justify-end p-6 sm:p-8"
            >
              <img
                src={guide.image}
                alt={guide.alt}
                loading="lazy"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-55"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/85 to-[#0B0B0C]/30"
              />

              <div className="relative z-10 space-y-4">
                <div className="space-y-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E01536]">
                    <Icon className="w-3.5 h-3.5" />
                    {guide.eyebrow}
                  </span>
                  <h3 className="font-display text-2xl font-bold uppercase tracking-[0.03em] text-[#F4F4F5]">
                    {guide.title}
                  </h3>
                </div>

                <ul className="space-y-2">
                  {guide.rules.map((rule, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#F4F4F5]/90 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-[#C8102E] shrink-0 mt-0.5" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default TrainingRecoveryGuideSection;
