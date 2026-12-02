import React, { useState } from 'react';
import { History, Flame, X, Clock, CheckCircle2, Calendar, CheckSquare, Sparkles, Fingerprint } from 'lucide-react';
import { DailyStats, FocusSession, StreakData } from '../types';
import { ThemeConfig } from '../utils/theme';
import { WeeklyHeatmap } from './WeeklyHeatmap';

interface StatsBarProps {
  stats: DailyStats;
  sessions: FocusSession[];
  targetCycles?: number;
  theme: ThemeConfig;
  streakData: StreakData;
  onOpenStreaksModal: () => void;
  completedTasksCount?: number;
  onOpenTaskLog?: () => void;
  onSeedDemoData?: () => void;
  onOpenFocusDna?: () => void;
  onOpenAiDebrief?: () => void;
}

export const StatsBar: React.FC<StatsBarProps> = ({
  stats,
  sessions,
  targetCycles = 4,
  theme,
  streakData,
  onOpenStreaksModal,
  completedTasksCount = 0,
  onOpenTaskLog,
  onSeedDemoData,
  onOpenFocusDna,
  onOpenAiDebrief,
}) => {
  const [showHistory, setShowHistory] = useState(false);
  const [activeTab, setActiveTab] = useState<'heatmap' | 'todaySessions'>('heatmap');

  const hours = Math.floor(stats.totalMinutes / 60);
  const remainingMins = stats.totalMinutes % 60;
  const timeFormatted =
    hours > 0 ? `${hours}h ${remainingMins > 0 ? `${remainingMins}m` : ''}` : `${remainingMins}m`;

  const todaySessions = sessions.filter((s) => {
    const todayStr = new Date().toISOString().split('T')[0];
    return s.completedAt.startsWith(todayStr);
  });

  return (
    <>
      <div
        id="study-stats-bar"
        className={`flex flex-wrap items-center justify-between gap-3 sm:gap-6 px-4 sm:px-5 py-2.5 rounded-full border text-xs transition-all ${theme.surface} ${theme.border}`}
      >
        {/* Daily Cycle Indicators */}
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-center gap-1.5 sm:gap-2">
            {Array.from({ length: targetCycles }).map((_, i) => {
              const isFilled =
                i < stats.completedCycles % targetCycles ||
                (stats.completedCycles > 0 &&
                  stats.completedCycles % targetCycles === 0 &&
                  i < targetCycles);
              return (
                <span
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                    isFilled ? 'bg-[#7D8471] dark:bg-[#9AC2A9]' : 'bg-[#7D8471] opacity-20'
                  }`}
                />
              );
            })}
          </div>
          <span className="text-[9px] uppercase tracking-widest opacity-50">
            {stats.completedCycles % targetCycles} of {targetCycles} cycles
          </span>
        </div>

        <div className="hidden sm:block h-4 w-px bg-current opacity-15" />

        {/* Total Time Today */}
        <div className="text-center sm:text-right">
          <span className="text-[9px] uppercase tracking-widest opacity-50 block">Today</span>
          <p className="text-xs sm:text-sm font-serif">
            {timeFormatted} <span className="text-[10px] opacity-60 not-italic font-sans">focused</span>
          </p>
        </div>

        <div className="h-4 w-px bg-current opacity-15" />

        {/* Streaks & Milestones Chip */}
        <button
          id="study-streak-chip-btn"
          onClick={onOpenStreaksModal}
          className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
            streakData.currentStreak > 0
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20'
              : `${theme.surfaceHover} ${theme.border} opacity-70 hover:opacity-100`
          }`}
          title="View Streak Milestones & Celebration"
        >
          <Flame className={`w-3.5 h-3.5 ${streakData.currentStreak > 0 ? 'fill-current animate-pulse' : 'opacity-60'}`} />
          <span className="font-mono-numbers">{streakData.currentStreak}d</span>
          <span className="hidden sm:inline text-[10px] font-normal opacity-80">streak</span>
        </button>

        {/* Focus DNA Quick Access */}
        {onOpenFocusDna && (
          <button
            id="stats-bar-focus-dna-btn"
            onClick={onOpenFocusDna}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-semibold transition-all cursor-pointer bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20"
            title="Focus DNA: 30-day neural pattern & fingerprint"
          >
            <Fingerprint className="w-3.5 h-3.5" />
            <span className="hidden sm:inline text-[11px]">Focus DNA</span>
          </button>
        )}

        {/* AI Debrief Quick Access */}
        {onOpenAiDebrief && (
          <button
            id="stats-bar-ai-debrief-btn"
            onClick={onOpenAiDebrief}
            className="flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-semibold transition-all cursor-pointer bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20"
            title="AI Weekly Debrief: Accomplishment auto-summarizer (A)"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline text-[11px]">AI Debrief</span>
          </button>
        )}

        <div className="hidden sm:block h-4 w-px bg-current opacity-15" />

        {/* Weekly Heatmap & Activity Log Toggle Button */}
        <button
          id="study-history-toggle-btn"
          onClick={() => setShowHistory(true)}
          className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer opacity-75 hover:opacity-100 ${theme.text}`}
          title="View Weekly Heatmap and study logs"
        >
          <Calendar className="w-3.5 h-3.5 text-[#7D8471] dark:text-[#9AC2A9]" />
          <span>Heatmap & Log</span>
        </button>
      </div>

      {/* Heatmap & Activity History Modal */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            id="study-history-modal"
            className={`w-full max-w-2xl p-5 sm:p-6 rounded-3xl border shadow-2xl transition-all ${theme.bg} ${theme.border} max-h-[90vh] flex flex-col`}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-inherit">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-black/5 dark:bg-white/5 text-[#7D8471] dark:text-[#9AC2A9]">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className={`text-base font-semibold ${theme.text}`}>Study Insights & Heatmap</h3>
                  <p className={`text-xs ${theme.muted}`}>
                    Track your daily momentum, GitHub-style consistency, and session logs
                  </p>
                </div>
              </div>
              <button
                id="close-history-modal-btn"
                onClick={() => setShowHistory(false)}
                className={`p-1.5 rounded-full ${theme.surfaceHover} ${theme.muted} hover:${theme.text} cursor-pointer`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex items-center gap-2 mb-4">
              <button
                onClick={() => setActiveTab('heatmap')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'heatmap'
                    ? `${theme.buttonPrimary} ${theme.buttonPrimaryText} shadow-xs`
                    : `${theme.surface} ${theme.border} ${theme.muted} hover:${theme.text}`
                }`}
              >
                Weekly Heatmap
              </button>
              <button
                onClick={() => setActiveTab('todaySessions')}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === 'todaySessions'
                    ? `${theme.buttonPrimary} ${theme.buttonPrimaryText} shadow-xs`
                    : `${theme.surface} ${theme.border} ${theme.muted} hover:${theme.text}`
                }`}
              >
                Today's Sessions ({todaySessions.length})
              </button>

              {onOpenTaskLog && completedTasksCount > 0 && (
                <button
                  onClick={() => {
                    setShowHistory(false);
                    onOpenTaskLog();
                  }}
                  className={`ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border text-emerald-600 dark:text-emerald-400 ${theme.border} ${theme.surfaceHover} cursor-pointer`}
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  <span>Intentions Log ({completedTasksCount})</span>
                </button>
              )}
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin">
              {activeTab === 'heatmap' ? (
                <WeeklyHeatmap
                  sessions={sessions}
                  theme={theme}
                  currentStreak={streakData.currentStreak}
                  onSeedDemoData={onSeedDemoData}
                />
              ) : (
                <div className="space-y-2">
                  {/* Daily Summary Card */}
                  <div className={`p-4 rounded-2xl mb-3 border ${theme.surface} ${theme.border} flex justify-around text-center`}>
                    <div>
                      <div className={`text-xs ${theme.muted}`}>Total Focus Today</div>
                      <div className={`text-lg font-mono-numbers font-bold ${theme.text}`}>{timeFormatted}</div>
                    </div>
                    <div className="w-px bg-inherit opacity-40" />
                    <div>
                      <div className={`text-xs ${theme.muted}`}>Completed Sessions</div>
                      <div className={`text-lg font-mono-numbers font-bold ${theme.text}`}>{stats.completedCycles}</div>
                    </div>
                  </div>

                  {todaySessions.length === 0 ? (
                    <div className={`py-12 text-center text-xs ${theme.muted}`}>
                      <History className="w-8 h-8 mx-auto mb-2 opacity-30" />
                      <p className="font-medium mb-1">No completed sessions today yet</p>
                      <p className="text-[11px] opacity-70">
                        Start a focus timer to log your progress and build your streak!
                      </p>
                    </div>
                  ) : (
                    todaySessions.map((s) => {
                      const date = new Date(s.completedAt);
                      const timeStr = date.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      });
                      return (
                        <div
                          key={s.id}
                          className={`flex items-center justify-between p-3 rounded-2xl border text-xs transition-all ${theme.surface} ${theme.border}`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                            <div className="truncate">
                              <div className={`font-medium ${theme.text} truncate`}>
                                {s.taskName ||
                                  (s.mode === 'focus' ? 'Deep Focus Session' : 'Rest Break')}
                              </div>
                              <div className={`text-[10px] ${theme.muted} flex items-center gap-1`}>
                                <Clock className="w-3 h-3 inline" />
                                <span>{timeStr}</span>
                              </div>
                            </div>
                          </div>
                          <span className={`font-mono-numbers font-semibold px-2 py-0.5 rounded-full ${theme.badge}`}>
                            +{s.durationMinutes}m
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="pt-3 border-t border-inherit flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setShowHistory(false);
                    onOpenStreaksModal();
                  }}
                  className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5 fill-current" />
                  <span>View {streakData.currentStreak}-Day Streak & Badges</span>
                </button>
              </div>

              <button
                onClick={() => setShowHistory(false)}
                className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer transition-all ${theme.buttonPrimary} ${theme.buttonPrimaryText}`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
