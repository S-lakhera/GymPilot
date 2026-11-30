import React from 'react';
import { Sparkles } from 'lucide-react';

/**
 * Reusable feature placeholder shell for active navigation destinations
 * scheduled for subsequent milestones.
 *
 * @param {{ title: string, description: string, moduleName?: string, phase?: string }} props
 * @returns {JSX.Element}
 */
export function FeaturePlaceholderShell({
  title,
  description,
  moduleName = 'Feature Module',
  phase = 'Milestone 5.6',
}) {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#C8102E]/15 border border-[#C8102E]/30 text-[#E01536] text-xs font-semibold uppercase tracking-wider mb-1">
          {moduleName}
        </div>
        <h1 className="text-2xl font-bold font-display uppercase tracking-[0.025em] text-[#F4F4F5]">{title}</h1>
        <p className="text-xs text-[#8A8D93] mt-1">{description}</p>
      </div>

      <div className="bg-[#141416] border border-[#27272A] rounded-2xl p-6 space-y-4">
        <div className="p-8 text-center space-y-2 border border-dashed border-[#27272A] rounded-xl bg-[#1E1E22]/40">
          <div className="w-12 h-12 rounded-full bg-[#C8102E]/15 border border-[#C8102E]/30 text-[#E01536] flex items-center justify-center mx-auto">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-[#F4F4F5]">{title} Module</h3>
          <p className="text-xs text-[#8A8D93] max-w-sm mx-auto">
            This workspace is scheduled for implementation in {phase}. Full integration and interactive features will be connected in that milestone.
          </p>
        </div>
      </div>
    </div>
  );
}

export default FeaturePlaceholderShell;
