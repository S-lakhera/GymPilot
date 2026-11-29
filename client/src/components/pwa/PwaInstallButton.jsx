import React from 'react';
import { Download } from 'lucide-react';
import { usePwa } from '../../hooks/usePwa.js';

/**
 * Installation CTA button rendered in navigation headers across all layouts.
 *
 * @param {{ className?: string, compact?: boolean }} props
 * @returns {JSX.Element|null}
 */
export function PwaInstallButton({ className = '', compact = false }) {
  const { isInstallable, installApp } = usePwa();

  if (!isInstallable) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={installApp}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1E1E22] text-[#F4F4F5] hover:border-[#C8102E] hover:text-[#C8102E] border border-[#27272A] transition-colors focus:outline-none focus:ring-2 focus:ring-[#C8102E] ${className}`}
      aria-label="Install GymPilot App"
      title="Install GymPilot as an App"
    >
      <Download className="w-3.5 h-3.5 flex-shrink-0 text-[#C8102E]" />
      {!compact && <span className="hidden xs:inline">Install App</span>}
    </button>
  );
}

export default PwaInstallButton;
