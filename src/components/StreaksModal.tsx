import React from 'react';
import { Flame, Trophy, CheckCircle2, Lock, X, Sparkles, Fingerprint } from 'lucide-react';
import { StreakData } from '../types';
import { ThemeConfig } from '../utils/theme';
import { triggerMilestoneCelebration } from '../utils/streakAndHeatmap';

interface StreaksModalProps {
  streakData: StreakData;
  onClose: () => void;
  theme: ThemeConfig;
  onOpenFocusDna?: () => void;
}

export const StreaksModal: React.FC<StreaksModalProps> = ({
  streakData,
  onClose,
  theme,
  onOpenFocusDna,
}) => {
  const { currentStreak, longestStreak, totalActiveDays, milestones } = streakData;

  return (
    <div
      id="streaks-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        id="streaks-modal-panel"
        className={`w-full max-w-lg rounded-3xl p-6 shadow-2xl border transition-all ${theme.bg} ${theme.text} ${theme.border} max-h-[90vh] flex flex-col`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-inherit mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/15 text-amber-500">
              <Flame className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight">Study Streaks & Milestones</h2>
              <p className={`text-xs ${theme.muted}`}>
                Build uninterrupted daily focus and unlock celebratory badges
              </p>
            </div>
          </div>
          <button
            id="streaks-modal-close-btn"
            onClick={onClose}
            className={`p-2 rounded-full hover:opacity-70 transition-all cursor-pointer ${theme.surfaceHover}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Top Summary Stats */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          <div className={`p-3.5 rounded-2xl border text-center ${theme.surface} ${theme.border}`}>
            <span className={`text-[10px] uppercase tracking-wider font-semibold block mb-0.5 ${theme.muted}`}>
              Current Streak
            </span>
            <div className="text-xl sm:text-2xl font-mono-numbers font-bold text-amber-600 dark:text-amber-400">
              {currentStreak} {currentStreak === 1 ? 'Day' : 'Days'}
            </div>
            <span className={`text-[10px] ${theme.subtle}`}>active streak</span>
          </div>

          <div className={`p-3.5 rounded-2xl border text-center ${theme.surface} ${theme.border}`}>
            <span className={`text-[10px] uppercase tracking-wider font-semibold block mb-0.5 ${theme.muted}`}>
              Longest Streak
            </span>
            <div className={`text-xl sm:text-2xl font-mono-numbers font-bold ${theme.text}`}>
              {longestStreak} {longestStreak === 1 ? 'Day' : 'Days'}
            </div>
            <span className={`text-[10px] ${theme.subtle}`}>personal best</span>
          </div>

          <div className={`p-3.5 rounded-2xl border text-center ${theme.surface} ${theme.border}`}>
            <span className={`text-[10px] uppercase tracking-wider font-semibold block mb-0.5 ${theme.muted}`}>
              Total Active Days
            </span>
            <div className={`text-xl sm:text-2xl font-mono-numbers font-bold ${theme.text}`}>
              {totalActiveDays}
            </div>
            <span className={`text-[10px] ${theme.subtle}`}>all time</span>
          </div>
        </div>

        {/* Focus DNA 30-Day Highlight Card */}
        {onOpenFocusDna && (
          <div className="mb-4 p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-emerald-500/10 to-indigo-500/15 border border-amber-500/30 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Fingerprint className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold">Focus DNA</span>
                  <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300">
                    {totalActiveDays >= 30 ? 'Unlocked' : `${totalActiveDays}/30 Days`}
                  </span>
                </div>
                <p className={`text-[11px] ${theme.muted}`}>
                  Generate your unique biometric fingerprint & graphs from 30 days of study
                </p>
              </div>
            </div>

            <button
              id="streaks-modal-open-focus-dna-btn"
              onClick={() => {
                onClose();
                onOpenFocusDna();
              }}
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white dark:text-neutral-900 font-bold text-xs shrink-0 transition-all cursor-pointer shadow-xs"
            >
              View DNA
            </button>
          </div>
        )}

        {/* Milestones List */}
        <div className="flex items-center justify-between mb-2 px-1">
          <span className={`text-xs font-semibold uppercase tracking-wider ${theme.muted}`}>
            Milestone Badges ({milestones.filter((m) => m.unlocked).length} / {milestones.length}{' '}
            Unlocked)
          </span>
          <button
            onClick={() => triggerMilestoneCelebration('Celebration')}
            className="flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
          >
            <Sparkles className="w-3 h-3" />
            <span>Test Celebration</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 mb-4 scrollbar-thin">
          {milestones.map((milestone) => {
            const isUnlocked = milestone.unlocked;
            const progress = Math.min(1, currentStreak / milestone.days);
            const progressPercent = Math.round(progress * 100);

            return (
              <div
                key={milestone.id}
                id={`milestone-item-${milestone.id}`}
                className={`p-3.5 rounded-2xl border transition-all ${
                  isUnlocked
                    ? `${theme.surface} ${theme.border} ring-1 ring-amber-500/20`
                    : `${theme.surface}/40 border-inherit/40 opacity-75`
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${
                        isUnlocked
                          ? 'bg-amber-500/15 border border-amber-500/30'
                          : 'bg-black/5 dark:bg-white/5 grayscale opacity-50'
                      }`}
                    >
                      <span>{milestone.badgeEmoji}</span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs sm:text-sm font-bold ${theme.text}`}>
                          {milestone.title}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full font-mono-numbers font-medium bg-black/5 dark:bg-white/5">
                          {milestone.days} Days
                        </span>
                      </div>
                      <p className={`text-[11px] ${theme.muted} line-clamp-1`}>
                        {milestone.description}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-1.5">
                    {isUnlocked ? (
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Unlocked</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] font-medium text-neutral-400 bg-black/5 dark:bg-white/5 px-2 py-0.5 rounded-full border border-inherit">
                        <Lock className="w-2.5 h-2.5" />
                        <span>{milestone.days - currentStreak}d to go</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress bar if not unlocked */}
                {!isUnlocked && (
                  <div className="mt-2.5 pt-2 border-t border-inherit/30">
                    <div className="flex justify-between text-[10px] mb-1 font-mono-numbers opacity-60">
                      <span>Progress</span>
                      <span>
                        {currentStreak} / {milestone.days} days ({progressPercent}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-black/10 dark:bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-500 rounded-full transition-all duration-300"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="pt-3 border-t border-inherit flex items-center justify-between">
          <span className={`text-[11px] ${theme.subtle}`}>
            Streaks update automatically whenever you finish a focus session
          </span>
          <button
            id="streaks-modal-done-btn"
            onClick={onClose}
            className={`px-5 py-2 rounded-full text-xs font-bold uppercase tracking-wider cursor-pointer transition-all ${theme.buttonPrimary} ${theme.buttonPrimaryText}`}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
