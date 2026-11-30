/**
 * Shared Noir Iron & Cherry Crimson dossier styling tokens for profile & security modules.
 */
export const DOSSIER_CARD_CLASS =
  'bg-[#141416]/90 backdrop-blur-md border border-[#27272A] rounded-2xl p-6 sm:p-8';

export const DOSSIER_EYEBROW_CLASS =
  'text-[10px] font-mono uppercase tracking-widest text-[#C8102E]/70 mb-1';

export const getDossierInputClass = (hasError = false) =>
  hasError
    ? 'bg-[#0B0B0C] rounded-xl text-[#F4F4F5] transition-colors'
    : 'bg-[#0B0B0C] border-[#27272A] rounded-xl text-[#F4F4F5] focus:border-[#C8102E] focus:ring-1 focus:ring-[#C8102E]/40 transition-colors';

export const DOSSIER_IMMUTABLE_INPUT_CLASS =
  'bg-[#0B0B0C] border-[#27272A] rounded-xl opacity-60 cursor-not-allowed';

export const DOSSIER_CANCEL_BTN_CLASS =
  'bg-[#1E1E22] border border-[#27272A] rounded-xl px-5 py-3 text-sm font-medium text-[#8A8D93] hover:text-[#F4F4F5] hover:bg-[#27272A] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-1.5';

export const DOSSIER_SAVE_BTN_CLASS =
  'bg-[#C8102E] hover:bg-[#E01536] text-white rounded-xl px-6 py-3 text-sm font-semibold shadow-[0_0_20px_rgba(200,16,46,0.35)] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5';
