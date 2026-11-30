import React, { useState, useEffect, useRef, useCallback } from 'react';
import { attendanceApi } from '../../api/attendanceApi.js';
import { AttendanceHeatmap } from '../attendance/AttendanceHeatmap.jsx';
import { RefreshCw } from 'lucide-react';

/**
 * Member Attendance & Consistency Heatmap Section for Member Dashboard.
 */
export function MemberAttendanceSection({
  weeksCount = 16,
  refreshKey = 0,
  onStatsLoaded = null,
}) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const requestSeqRef = useRef(0);

  const fetchHistory = useCallback(async () => {
    const currentSeq = ++requestSeqRef.current;
    setIsLoading(true);
    setError(null);
    onStatsLoaded?.(undefined);
    try {
      const res = await attendanceApi.getMyHistory({ limit: 1, days: weeksCount * 7 });
      if (currentSeq === requestSeqRef.current) {
        setData(res);
        setError(null);
        onStatsLoaded?.(res?.stats ?? null);
      }
    } catch (err) {
      if (currentSeq === requestSeqRef.current) {
        setError(err.message || 'Failed to load attendance activity.');
        onStatsLoaded?.(null);
      }
    } finally {
      if (currentSeq === requestSeqRef.current) {
        setIsLoading(false);
      }
    }
  }, [weeksCount, refreshKey, onStatsLoaded]);

  useEffect(() => {
    fetchHistory();
    return () => {
      requestSeqRef.current++;
    };
  }, [fetchHistory]);

  if (isLoading) {
    return (
      <div className="bg-[#141416] border border-[#27272A] rounded-xl p-6 text-center h-full flex flex-col items-center justify-center">
        <div className="flex items-center justify-center gap-2 text-xs text-[#8A8D93]">
          <RefreshCw className="w-4 h-4 animate-spin text-[#C8102E]" />
          Loading workout consistency heatmap...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#141416] border border-[#27272A] rounded-xl p-5 flex items-center justify-between text-xs text-[#8A8D93] h-full">
        <span>Could not load attendance activity.</span>
        <button
          type="button"
          onClick={fetchHistory}
          className="text-[#C8102E] hover:text-[#E01536] hover:underline font-semibold"
        >
          Retry
        </button>
      </div>
    );
  }

  const { heatmap = [], stats = { totalVisits: 0, visitsThisMonth: 0, currentStreak: 0 } } =
    data || {};

  return (
    <div className="h-full">
      <AttendanceHeatmap heatmap={heatmap} stats={stats} weeksCount={weeksCount} />
    </div>
  );
}

export default MemberAttendanceSection;
