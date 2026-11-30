import React, { useState, useMemo, useRef } from 'react';
import { Dumbbell, ChevronDown, ChevronUp, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '../../utils/cn.js';

const MUSCLE_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'chest', label: 'Chest' },
  { key: 'back', label: 'Back' },
  { key: 'legs', label: 'Legs' },
  { key: 'shoulders', label: 'Shoulders' },
  { key: 'arms', label: 'Arms' },
  { key: 'core', label: 'Core' },
  { key: 'full_body', label: 'Full Body' },
  { key: 'cardio', label: 'Cardio' },
];

const DEFAULT_FORM_CUES = {
  chest: 'Depress and retract your shoulder blades, lower through a 2-second controlled eccentric, and press smoothly through the pecs without flaring elbows.',
  back: 'Initiate the pull by driving elbows down toward your hips while maintaining a neutral braced lumbar spine throughout every rep.',
  legs: 'Root feet through heel and mid-foot, keep knees tracking in line with toes, and brace your core hard before descending.',
  shoulders: 'Stack wrists directly over elbows, keep ribcage braced down without lumbar arch, and control the lowering phase cleanly.',
  arms: 'Lock upper arms tight at your torso to isolate the target joint, reaching a crisp full contraction without torso swing.',
  core: 'Exhale deeply to lock ribs toward pelvis, maintaining slow tension and zero lower-back hyperextension.',
  cardio: 'Sustain rhythmic breathing cadence at target heart-rate zone with upright athletic posture and smooth stride mechanics.',
  full_body: 'Synchronize breath, hip drive, and spinal bracing across full-range transitions before increasing load.',
};

const INITIAL_VISIBLE_COUNT = 9;

function formatLabel(value) {
  if (!value) return '';
  return String(value)
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/**
 * Section A — Movement & Form Library (Live Catalog from GET /api/workouts/exercises).
 * Filterable by primary muscle group with expandable biomechanical form cues.
 *
 * @param {{ exercises?: Array<object>, isLoading?: boolean, error?: string|null, onRetry?: () => void }} props
 * @returns {JSX.Element}
 */
export function MovementLibrarySection({
  exercises = [],
  isLoading = false,
  error = null,
  onRetry = null,
}) {
  const [selectedMuscle, setSelectedMuscle] = useState('all');
  const [expandedMap, setExpandedMap] = useState({});
  const [showAll, setShowAll] = useState(false);
  const tabRefs = useRef([]);

  const filteredExercises = useMemo(() => {
    if (selectedMuscle === 'all') return exercises;
    return exercises.filter(
      (ex) => (ex.muscleGroup || ex.muscle_group || '').toLowerCase() === selectedMuscle
    );
  }, [exercises, selectedMuscle]);

  const visibleExercises = showAll
    ? filteredExercises
    : filteredExercises.slice(0, INITIAL_VISIBLE_COUNT);

  const handleToggleCue = (idKey) => {
    setExpandedMap((prev) => ({ ...prev, [idKey]: !prev[idKey] }));
  };

  const selectFilterAtIndex = (index) => {
    const nextFilter = MUSCLE_FILTERS[index];
    if (!nextFilter) return;
    setSelectedMuscle(nextFilter.key);
    setShowAll(false);
    tabRefs.current[index]?.focus();
  };

  const handleTabKeyDown = (e, index) => {
    const lastIndex = MUSCLE_FILTERS.length - 1;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectFilterAtIndex(index === lastIndex ? 0 : index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectFilterAtIndex(index === 0 ? lastIndex : index - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectFilterAtIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectFilterAtIndex(lastIndex);
    }
  };

  const activeTabId = `movement-filter-tab-${selectedMuscle}`;
  const panelId = 'movement-library-panel';

  return (
    <section aria-labelledby="movement-library-heading" className="space-y-5 pt-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#C8102E] mb-1">
            <Dumbbell className="w-3.5 h-3.5" />
            Movement &amp; Form Library
          </span>
          <h2
            id="movement-library-heading"
            className="font-display text-3xl sm:text-4xl font-bold uppercase tracking-normal text-[#F4F4F5]"
          >
            Exercise Technique Reference
          </h2>
          <p className="text-xs sm:text-sm text-[#8A8D93] mt-1">
            Browse curated club movements, equipment setups, and execution cues between coaching check-ins.
          </p>
        </div>

        <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-[#141416] border border-[#27272A] text-xs font-semibold text-[#F4F4F5] tabular-nums self-start sm:self-auto">
          {filteredExercises.length} {filteredExercises.length === 1 ? 'Movement' : 'Movements'}
        </span>
      </div>

      {/* Muscle-Group Filter Bar */}
      <div
        role="tablist"
        aria-label="Filter exercise library by muscle group"
        className="flex items-center gap-2 overflow-x-auto pb-1"
      >
        {MUSCLE_FILTERS.map((filter, index) => {
          const isActive = selectedMuscle === filter.key;
          return (
            <button
              key={filter.key}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={`movement-filter-tab-${filter.key}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={panelId}
              tabIndex={isActive ? 0 : -1}
              onClick={() => {
                setSelectedMuscle(filter.key);
                setShowAll(false);
              }}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              className={cn(
                'px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C8102E]',
                isActive
                  ? 'bg-[#C8102E] text-white shadow-[0_0_16px_rgba(200,16,46,0.28)]'
                  : 'bg-[#1E1E22] text-[#8A8D93] border border-[#27272A] hover:text-[#F4F4F5] hover:border-[#3F3F46]'
              )}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={activeTabId}
        tabIndex={0}
        className="focus:outline-none"
      >
      {isLoading ? (
        <div className="p-10 text-center bg-[#141416] border border-[#27272A] rounded-xl text-xs text-[#8A8D93] space-y-2">
          <Loader2 className="w-5 h-5 animate-spin mx-auto text-[#C8102E]" />
          <p>Loading club movement catalog...</p>
        </div>
      ) : error ? (
        <div className="p-8 text-center bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-300 space-y-2">
          <AlertCircle className="w-5 h-5 mx-auto text-rose-400" />
          <p>{error}</p>
          {typeof onRetry === 'function' && (
            <button
              type="button"
              onClick={onRetry}
              className="px-3.5 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 transition-colors font-semibold"
            >
              Retry Catalog
            </button>
          )}
        </div>
      ) : filteredExercises.length === 0 ? (
        <div className="p-8 text-center bg-[#141416] border border-[#27272A] rounded-xl text-xs text-[#8A8D93]">
          No exercises found for this muscle group filter.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleExercises.map((ex, idx) => {
              const idKey = ex.id || `${ex.name}-${idx}`;
              const muscle = (ex.muscleGroup || ex.muscle_group || 'full_body').toLowerCase();
              const isExpanded = Boolean(expandedMap[idKey]);
              const formCue =
                ex.instructions ||
                ex.notes ||
                DEFAULT_FORM_CUES[muscle] ||
                DEFAULT_FORM_CUES.full_body;

              return (
                <article
                  key={idKey}
                  className="bg-[#141416] border border-[#27272A] hover:border-[#3F3F46] rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-sans text-sm font-semibold tracking-normal text-[#F4F4F5] leading-snug">{ex.name}</h3>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-[#1E1E22] border border-[#27272A] text-[#E01536] shrink-0">
                        {formatLabel(muscle)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#8A8D93]">
                      <span className="px-2 py-0.5 rounded-md bg-[#1E1E22] border border-[#27272A]/80 text-[#F4F4F5]">
                        {ex.equipment ? formatLabel(ex.equipment) : 'Bodyweight'}
                      </span>
                      {ex.category && (
                        <span className="px-2 py-0.5 rounded-md bg-[#0B0B0C] border border-[#27272A]/60 text-[#8A8D93]">
                          {formatLabel(ex.category)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#27272A]/70 space-y-2">
                    <button
                      type="button"
                      onClick={() => handleToggleCue(idKey)}
                      aria-expanded={isExpanded}
                      className="w-full flex items-center justify-between text-xs font-medium text-[#8A8D93] hover:text-[#F4F4F5] transition-colors"
                    >
                      <span>{isExpanded ? 'Hide Form Cues' : 'View Form Cues'}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5 text-[#C8102E]" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-[#8A8D93]" />
                      )}
                    </button>

                    {isExpanded && (
                      <p className="text-xs text-[#A1A1AA] leading-relaxed bg-[#1E1E22] border border-[#27272A] rounded-lg p-2.5 animate-fade-in">
                        {formCue}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {filteredExercises.length > INITIAL_VISIBLE_COUNT && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="px-4 py-2 rounded-lg bg-[#1E1E22] hover:bg-[#27272A] border border-[#27272A] text-xs font-semibold text-[#F4F4F5] transition-colors"
              >
                {showAll
                  ? 'Show Compact Grid'
                  : `Show All ${filteredExercises.length} Movements`}
              </button>
            </div>
          )}
        </>
      )}
      </div>
    </section>
  );
}

export default MovementLibrarySection;
