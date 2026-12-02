import React, { useState } from 'react';
import { FocusSession, HeatmapDay } from '../types';
import { ThemeConfig } from '../utils/theme';
import { buildWeeklyHeatmapData } from '../utils/streakAndHeatmap';
import { Calendar, Clock, Flame, Info, Sparkles } from 'lucide-react';

interface WeeklyHeatmapProps {
  sessions: FocusSession[];
  theme: ThemeConfig;
  currentStreak: number;
  onSeedDemoData?: () => void;
}

export const WeeklyHeatmap: React.FC<WeeklyHeatmapProps> = ({
  sessions,
  theme,
  currentStreak,
  onSeedDemoData,
}) => {
  const [selectedRangeWeeks, setSelectedRangeWeeks] = useState<number>(8);
  const [hoveredDay, setHoveredDay] = useState<HeatmapDay | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);

  const heatmapData = buildWeeklyHeatmapData(sessions, selectedRangeWeeks);
  const { weeks, totalFocusMinutes, totalSessionsCount, activeDaysCount } = heatmapData;

  const totalHours = Math.floor(totalFocusMinutes / 60);
  const totalRemainingMinutes = totalFocusMinutes % 60;
  const avgMinutesPerActiveDay =
    activeDaysCount > 0 ? Math.round(totalFocusMinutes / activeDaysCount) : 0;

  // Day of week labels (Sunday=0, Saturday=6)
  const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Month label calculation across weeks
  const monthLabels: { label: string; weekIndex: number }[] = [];
  let lastMonth = '';
  weeks.forEach((week, index) => {
    // Check first day of week or middle day
    const firstDay = week[0];
    if (firstDay) {
      const d = new Date(firstDay.date + 'T00:00:00');
      const monthName = d.toLocaleDateString(undefined, { month: 'short' });
      if (monthName !== lastMonth) {
        monthLabels.push({ label: monthName, weekIndex: index });
        lastMonth = monthName;
      }
    }
  });

  // Theme-driven intensity color styles
  const getCellColorClass = (level: 0 | 1 | 2 | 3 | 4): string => {
    switch (level) {
      case 1:
        // Subtle glow / 25%
        return 'bg-[#7D8471]/30 dark:bg-[#9AC2A9]/30 border-[#7D8471]/40';
      case 2:
        // Moderate / 50%
        return 'bg-[#7D8471]/60 dark:bg-[#9AC2A9]/60 border-[#7D8471]/70';
      case 3:
        // High / 80%
        return 'bg-[#7D8471]/85 dark:bg-[#9AC2A9]/85 border-[#7D8471]';
      case 4:
        // Maximum intensity
        return 'bg-[#535948] dark:bg-[#BCE3C8] border-[#3E4334] text-white shadow-xs';
      case 0:
      default:
        // Empty
        return 'bg-black/5 dark:bg-white/5 border-black/5 dark:border-white/5 hover:border-black/20 dark:hover:border-white/20';
    }
  };

  return (
    <div
      id="weekly-heatmap-card"
      className={`relative p-5 sm:p-6 rounded-3xl border transition-all ${theme.surface} ${theme.border}`}
    >
      {/* Top Header & Range Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-inherit">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-black/5 dark:bg-white/5 text-[#7D8471] dark:text-[#9AC2A9]">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className={`text-sm sm:text-base font-bold tracking-tight ${theme.text}`}>
                Weekly Focus Heatmap
              </h3>
              <span className={`text-[10px] px-2 py-0.5 rounded-full border uppercase tracking-wider font-semibold ${theme.border} ${theme.muted}`}>
                Activity Grid
              </span>
            </div>
            <p className={`text-[11px] ${theme.muted}`}>
              GitHub-style daily study intensity over the past {selectedRangeWeeks} weeks
            </p>
          </div>
        </div>

        {/* Range Selector */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          {[4, 8, 12].map((w) => (
            <button
              key={w}
              id={`heatmap-range-${w}w-btn`}
              onClick={() => setSelectedRangeWeeks(w)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition-all cursor-pointer border ${
                selectedRangeWeeks === w
                  ? `${theme.buttonPrimary} ${theme.buttonPrimaryText} border-transparent shadow-xs`
                  : `${theme.surface} ${theme.border} ${theme.muted} hover:${theme.text}`
              }`}
            >
              {w} Weeks
            </button>
          ))}
        </div>
      </div>

      {/* Summary KPI Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
        <div className={`p-3 rounded-2xl border ${theme.bg} ${theme.border}`}>
          <span className={`text-[10px] uppercase tracking-wider font-semibold block mb-0.5 ${theme.muted}`}>
            Total Focus
          </span>
          <div className={`text-sm sm:text-base font-mono-numbers font-bold ${theme.text}`}>
            {totalHours}h {totalRemainingMinutes}m
          </div>
          <span className={`text-[10px] ${theme.subtle}`}>{totalSessionsCount} sessions completed</span>
        </div>

        <div className={`p-3 rounded-2xl border ${theme.bg} ${theme.border}`}>
          <span className={`text-[10px] uppercase tracking-wider font-semibold block mb-0.5 ${theme.muted}`}>
            Active Days
          </span>
          <div className={`text-sm sm:text-base font-mono-numbers font-bold ${theme.text}`}>
            {activeDaysCount}{' '}
            <span className={`text-[11px] font-normal ${theme.muted}`}>
              / {selectedRangeWeeks * 7}d
            </span>
          </div>
          <span className={`text-[10px] ${theme.subtle}`}>
            {Math.round((activeDaysCount / (selectedRangeWeeks * 7)) * 100)}% consistency
          </span>
        </div>

        <div className={`p-3 rounded-2xl border ${theme.bg} ${theme.border}`}>
          <span className={`text-[10px] uppercase tracking-wider font-semibold block mb-0.5 ${theme.muted}`}>
            Daily Average
          </span>
          <div className={`text-sm sm:text-base font-mono-numbers font-bold ${theme.text}`}>
            {avgMinutesPerActiveDay}m
          </div>
          <span className={`text-[10px] ${theme.subtle}`}>per active study day</span>
        </div>

        <div className={`p-3 rounded-2xl border ${theme.bg} ${theme.border}`}>
          <div className="flex items-center justify-between mb-0.5">
            <span className={`text-[10px] uppercase tracking-wider font-semibold ${theme.muted}`}>
              Current Streak
            </span>
            <Flame className="w-3 h-3 text-amber-500 fill-amber-500/20" />
          </div>
          <div className="text-sm sm:text-base font-mono-numbers font-bold text-amber-600 dark:text-amber-400">
            {currentStreak} {currentStreak === 1 ? 'day' : 'days'}
          </div>
          <span className={`text-[10px] ${theme.subtle}`}>consecutive focus</span>
        </div>
      </div>

      {/* The Heatmap Grid */}
      <div className="overflow-x-auto pb-2 scrollbar-thin">
        <div className="inline-block min-w-full">
          {/* Month labels banner */}
          <div className="flex text-[10px] font-medium tracking-wide mb-1 ml-7 text-neutral-500 dark:text-neutral-400">
            {weeks.map((_, index) => {
              const month = monthLabels.find((m) => m.weekIndex === index);
              return (
                <div key={index} className="w-[18px] sm:w-[20px] mr-1 text-left shrink-0">
                  {month ? month.label : ''}
                </div>
              );
            })}
          </div>

          {/* Grid Rows (Sun to Sat) */}
          <div className="flex">
            {/* Days of week labels on left */}
            <div className="flex flex-col justify-between text-[9px] font-medium pr-2 text-neutral-400 dark:text-neutral-500 select-none py-0.5">
              <span className="h-[14px] leading-[14px]">Sun</span>
              <span className="h-[14px] leading-[14px]">Mon</span>
              <span className="h-[14px] leading-[14px]">Tue</span>
              <span className="h-[14px] leading-[14px]">Wed</span>
              <span className="h-[14px] leading-[14px]">Thu</span>
              <span className="h-[14px] leading-[14px]">Fri</span>
              <span className="h-[14px] leading-[14px]">Sat</span>
            </div>

            {/* Matrix of Columns (Weeks) */}
            <div className="flex gap-1 sm:gap-1.5">
              {weeks.map((week, wIndex) => (
                <div key={wIndex} className="flex flex-col gap-1 sm:gap-1.5 shrink-0">
                  {week.map((day) => {
                    const colorClass = getCellColorClass(day.level);
                    return (
                      <div
                        key={day.date}
                        id={`heatmap-cell-${day.date}`}
                        onMouseEnter={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect();
                          setHoveredDay(day);
                          setTooltipPos({ x: rect.left + rect.width / 2, y: rect.top });
                        }}
                        onMouseLeave={() => {
                          setHoveredDay(null);
                          setTooltipPos(null);
                        }}
                        className={`w-[14px] h-[14px] sm:w-[16px] sm:h-[16px] rounded-xs border transition-all duration-150 cursor-pointer transform hover:scale-125 hover:z-20 ${colorClass}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Day Tooltip */}
      {hoveredDay && tooltipPos && (
        <div
          className="fixed z-50 pointer-events-none transform -translate-x-1/2 -translate-y-full mb-2.5 px-3 py-1.5 rounded-xl shadow-xl text-xs backdrop-blur-md bg-neutral-900/90 text-white border border-white/10 transition-opacity animate-in fade-in zoom-in-95 duration-150"
          style={{
            left: `${tooltipPos.x}px`,
            top: `${tooltipPos.y - 6}px`,
          }}
        >
          <div className="font-semibold text-neutral-200">{hoveredDay.displayDate}</div>
          <div className="text-[11px] text-neutral-300">
            {hoveredDay.totalMinutes > 0 ? (
              <span className="text-emerald-300 font-medium">
                {hoveredDay.totalMinutes} min focused ({hoveredDay.sessionCount}{' '}
                {hoveredDay.sessionCount === 1 ? 'session' : 'sessions'})
              </span>
            ) : (
              <span className="text-neutral-400">No sessions recorded</span>
            )}
          </div>
        </div>
      )}

      {/* Bottom Footer: Intensity Legend & Demo Seed Option */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 mt-3 border-t border-inherit/40 text-[11px]">
        {/* Empty state hint or demo seed */}
        <div className="flex items-center gap-2">
          {totalFocusMinutes === 0 && onSeedDemoData ? (
            <button
              id="heatmap-seed-demo-btn"
              onClick={onSeedDemoData}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 hover:bg-amber-500/20 transition-all cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              <span>Populate sample study history</span>
            </button>
          ) : (
            <span className={`text-[11px] ${theme.subtle}`}>
              Darker cells represent longer total study focus on that day
            </span>
          )}
        </div>

        {/* GitHub Style Legend */}
        <div className="flex items-center gap-1.5 self-end sm:self-auto text-neutral-500 dark:text-neutral-400">
          <span>Less</span>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded-xs border bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10" title="0 mins" />
            <span className="w-3 h-3 rounded-xs border bg-[#7D8471]/30 dark:bg-[#9AC2A9]/30 border-[#7D8471]/40" title="1-24 mins" />
            <span className="w-3 h-3 rounded-xs border bg-[#7D8471]/60 dark:bg-[#9AC2A9]/60 border-[#7D8471]/70" title="25-49 mins" />
            <span className="w-3 h-3 rounded-xs border bg-[#7D8471]/85 dark:bg-[#9AC2A9]/85 border-[#7D8471]" title="50-99 mins" />
            <span className="w-3 h-3 rounded-xs border bg-[#535948] dark:bg-[#BCE3C8] border-[#3E4334]" title="100+ mins" />
          </div>
          <span>More</span>
        </div>
      </div>
    </div>
  );
};
