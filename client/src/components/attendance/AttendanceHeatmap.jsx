import React, { useState } from 'react';
import { Flame, Calendar, Trophy, CheckCircle } from 'lucide-react';
import { formatDate, formatDuration } from '../../utils/formatters.js';

function formatLocalDate(d) {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/**
 * GitHub-Style Attendance Contribution Heatmap Component (Cherry Crimson Scale).
 * Inactive cells: #1E1E22; Active cells scale across #4C0519 -> #9F1239 -> #C8102E -> #FF2A4B.
 */
export function AttendanceHeatmap({
  heatmap = [],
  stats = { totalVisits: 0, visitsThisMonth: 0, currentStreak: 0 },
  weeksCount = 16,
}) {
  const [hoveredDay, setHoveredDay] = useState(null);

  const visitMap = new Map();
  if (Array.isArray(heatmap)) {
    for (const item of heatmap) {
      if (item && item.date) {
        const dateKey = typeof item.date === 'string' ? item.date.split('T')[0] : formatLocalDate(new Date(item.date));
        visitMap.set(dateKey, item);
      }
    }
  }

  const totalDays = weeksCount * 7;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayStr = formatLocalDate(today);

  const endOfWeek = new Date(today);
  endOfWeek.setDate(today.getDate() + (6 - today.getDay()));

  const startDate = new Date(endOfWeek);
  startDate.setDate(endOfWeek.getDate() - totalDays + 1);

  const daysGrid = [];
  const curr = new Date(startDate);
  curr.setHours(0, 0, 0, 0);

  while (curr <= endOfWeek) {
    const isoDate = formatLocalDate(curr);
    const isFuture = curr.getTime() > today.getTime();
    const isToday = isoDate === todayStr;
    const visitData = visitMap.get(isoDate);
    const count = visitData ? visitData.count : 0;
    const durationMinutes = visitData ? visitData.durationMinutes : 0;
    const dayOfWeek = curr.getDay();

    daysGrid.push({
      date: isoDate,
      dateObj: new Date(curr),
      dayOfWeek,
      dayName: DAY_NAMES[dayOfWeek],
      count,
      durationMinutes,
      isFuture,
      isToday,
    });

    curr.setDate(curr.getDate() + 1);
  }

  const weeks = [];
  for (let i = 0; i < daysGrid.length; i += 7) {
    weeks.push(daysGrid.slice(i, i + 7));
  }

  const monthLabels = [];
  let lastLabeledMonth = -1;
  weeks.forEach((week, wIdx) => {
    const firstDay = week[0]?.dateObj;
    if (firstDay) {
      const monthIndex = firstDay.getMonth();
      if (monthIndex !== lastLabeledMonth && (wIdx === 0 || wIdx - (monthLabels[monthLabels.length - 1]?.col || -5) >= 3)) {
        monthLabels.push({
          col: wIdx,
          name: MONTH_NAMES[monthIndex],
        });
        lastLabeledMonth = monthIndex;
      }
    }
  });

  // Cherry Crimson intensity ramp
  const getCellColor = (day) => {
    if (day.isFuture) {
      return 'invisible pointer-events-none';
    }
    if (day.count === 0) {
      return 'bg-[#1E1E22] border border-[#27272A] hover:border-[#8A8D93] transition-colors';
    }
    if (day.count === 1) {
      return 'bg-[#4C0519] border border-[#9F1239]/70 hover:brightness-125 transition-all';
    }
    if (day.count === 2) {
      return 'bg-[#9F1239] border border-[#C8102E] hover:brightness-125 transition-all';
    }
    if (day.count === 3) {
      return 'bg-[#C8102E] border border-[#E01536] hover:brightness-125 transition-all';
    }
    return 'bg-[#FF2A4B] border border-[#FF2A4B] hover:brightness-110 transition-all shadow-[0_0_8px_rgba(255,42,75,0.35)]';
  };

  return (
    <div className="bg-[#141416] border border-[#27272A] rounded-xl p-4 sm:p-6 space-y-4 h-full flex flex-col justify-between">
      {/* Top Header Area */}
      <div className="flex items-center justify-between gap-3 border-b border-[#27272A] pb-3">
        <h3 className="text-base font-bold font-display uppercase text-[#F4F4F5] flex items-center gap-2">
          <Calendar className="w-4 h-4 text-[#C8102E]" />
          Attendance
        </h3>

        {stats.currentStreak > 0 ? (
          <span className="px-3 py-1 rounded-md bg-orange-500/10 border border-orange-500/25 text-orange-400 text-xs font-bold inline-flex items-center gap-1.5 tabular-nums">
            <Flame className="w-3.5 h-3.5 fill-orange-400 text-orange-500 animate-pulse" />
            {stats.currentStreak}-Day Streak!
          </span>
        ) : (
          <span className="px-2.5 py-1 rounded-md bg-[#1E1E22] border border-[#27272A] text-[#F4F4F5] text-xs font-semibold inline-flex items-center gap-1.5 tabular-nums">
            <Trophy className="w-3.5 h-3.5 text-[#C8102E]" />
            {stats.visitsThisMonth} Visits this month
          </span>
        )}
      </div>

      {/* Grid Container */}
      <div className="overflow-x-auto pb-1 flex-1 flex flex-col justify-center">
        <div className="inline-flex flex-col min-w-full">
          {/* Month labels header row */}
          <div className="flex gap-1 pl-8 mb-1.5 text-[10px] text-[#8A8D93] font-mono select-none h-4">
            {weeks.map((_, wIdx) => {
              const label = monthLabels.find((m) => m.col === wIdx);
              return (
                <div key={wIdx} className="w-3.5 sm:w-4 flex-shrink-0 text-left">
                  {label ? label.name : ''}
                </div>
              );
            })}
          </div>

          {/* Day of week row labels + week columns */}
          <div className="flex gap-1.5">
            <div className="flex flex-col gap-1 pr-1.5 text-[10px] text-[#8A8D93] font-mono select-none w-6 flex-shrink-0">
              <div className="h-3.5 sm:h-4 flex items-center justify-end leading-none" />
              <div className="h-3.5 sm:h-4 flex items-center justify-end leading-none">Mon</div>
              <div className="h-3.5 sm:h-4 flex items-center justify-end leading-none" />
              <div className="h-3.5 sm:h-4 flex items-center justify-end leading-none">Wed</div>
              <div className="h-3.5 sm:h-4 flex items-center justify-end leading-none" />
              <div className="h-3.5 sm:h-4 flex items-center justify-end leading-none">Fri</div>
              <div className="h-3.5 sm:h-4 flex items-center justify-end leading-none" />
            </div>

            {/* Weeks columns */}
            <div className="flex gap-1">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-1 flex-shrink-0">
                  {week.map((day) => (
                    <div
                      key={day.date}
                      onMouseEnter={() => !day.isFuture && setHoveredDay(day)}
                      onMouseLeave={() => setHoveredDay(null)}
                      className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-[3px] relative cursor-pointer ${getCellColor(day)} ${
                        day.isToday ? 'ring-2 ring-[#F4F4F5] ring-offset-1 ring-offset-[#141416] z-10' : ''
                      }`}
                      title={
                        day.isFuture
                          ? ''
                          : `${day.dayName}, ${formatDate(day.date)}: ${
                              day.count > 0 ? `${day.count} ${day.count === 1 ? 'session' : 'sessions'} (${formatDuration(day.durationMinutes)})` : 'No visit'
                            }`
                      }
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Area */}
      <div className="space-y-2 pt-3 mt-1 border-t border-[#27272A] text-[11px] text-[#8A8D93]">
        <div className="flex items-center justify-between min-h-[1.5rem] gap-2">
          <div className="flex items-center">
            {hoveredDay && hoveredDay.count > 0 ? (
              <span className="text-[#F4F4F5] font-medium flex items-center gap-1.5 animate-fade-in text-xs tabular-nums">
                <span className="font-semibold text-[#F4F4F5]">
                  {hoveredDay.dayName}, {formatDate(hoveredDay.date)}:
                </span>{' '}
                <span className="text-[#FF2A4B] font-semibold inline-flex items-center gap-1">
                  <CheckCircle className="w-3 h-3 text-[#C8102E]" />
                  {hoveredDay.count} {hoveredDay.count === 1 ? 'session' : 'sessions'} ({formatDuration(hoveredDay.durationMinutes)})
                </span>
              </span>
            ) : hoveredDay && hoveredDay.count === 0 && !hoveredDay.isFuture ? (
              <span className="text-[#8A8D93] font-medium flex items-center gap-1.5 animate-fade-in text-xs">
                <span className="text-[#F4F4F5]">
                  {hoveredDay.dayName}, {formatDate(hoveredDay.date)}:
                </span>{' '}
                No attendance
              </span>
            ) : (
              <span
                data-testid="heatmap-status-footer"
                className="inline-flex items-center gap-1.5 text-[11px] text-[#8A8D93] tabular-nums"
              >
                <span
                  aria-hidden="true"
                  className={`w-1.5 h-1.5 rounded-full ${
                    stats.currentStreak > 0 ? 'bg-emerald-400 animate-pulse' : 'bg-[#C8102E]'
                  }`}
                />
                <span>
                  {new Date().toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit',
                    timeZone: 'Asia/Kolkata',
                  })}{' '}
                  IST • {stats.currentStreak > 0 ? 'Streak Active' : 'Ready to Check In'}
                </span>
              </span>
            )}
          </div>

          {/* Cherry Crimson Color Legend */}
          <div className="flex items-center gap-1.5 text-[10px] ml-auto shrink-0">
            <span>Less</span>
            <div className="w-2.5 h-2.5 rounded-[2px] bg-[#1E1E22] border border-[#27272A]" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-[#4C0519]" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-[#9F1239]" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-[#C8102E]" />
            <div className="w-2.5 h-2.5 rounded-[2px] bg-[#FF2A4B]" />
            <span>More</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AttendanceHeatmap;
