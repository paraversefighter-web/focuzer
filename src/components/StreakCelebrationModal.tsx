import React, { useEffect } from 'react';
import { Sparkles, Trophy, Flame, X, ArrowRight } from 'lucide-react';
import { StreakMilestone } from '../types';
import { ThemeConfig } from '../utils/theme';
import { triggerMilestoneCelebration } from '../utils/streakAndHeatmap';

interface StreakCelebrationModalProps {
  milestone: StreakMilestone;
  currentStreak: number;
  onClose: () => void;
  onViewAllMilestones?: () => void;
  theme: ThemeConfig;
}

export const StreakCelebrationModal: React.FC<StreakCelebrationModalProps> = ({
  milestone,
  currentStreak,
  onClose,
  onViewAllMilestones,
  theme,
}) => {
  useEffect(() => {
    // Fire celebratory confetti on mount
    triggerMilestoneCelebration(milestone.title);
  }, [milestone]);

  return (
    <div
      id="streak-celebration-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300"
    >
      <div
        id="streak-celebration-dialog"
        className={`w-full max-w-sm rounded-3xl p-6 shadow-2xl border text-center relative overflow-hidden transition-all scale-100 animate-in zoom-in-95 duration-200 ${theme.bg} ${theme.border} ${theme.text}`}
      >
        {/* Subtle background glow */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-40 h-40 bg-amber-500/15 rounded-full blur-2xl pointer-events-none" />

        {/* Close Button */}
        <button
          id="streak-celebration-close-btn"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Celebratory Badge Icon */}
        <div className="relative mx-auto w-24 h-24 mb-4 flex items-center justify-center">
          {/* Animated pulse ring */}
          <div className="absolute inset-0 rounded-full bg-amber-500/20 animate-ping opacity-75" />
          <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/30 text-4xl">
            <span className="transform hover:scale-110 transition-transform select-none">
              {milestone.badgeEmoji || '🔥'}
            </span>
          </div>
        </div>

        {/* Milestone Tag */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold tracking-widest uppercase bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 mb-2">
          <Flame className="w-3.5 h-3.5 fill-current" />
          <span>Milestone Unlocked!</span>
        </div>

        {/* Main Headline */}
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight mb-1 font-serif">
          {milestone.title}
        </h2>

        {/* Days Achieved Callout */}
        <p className="text-sm font-semibold text-amber-600 dark:text-amber-400 mb-2">
          {milestone.days}-Day Study Streak Achieved!
        </p>

        <p className={`text-xs ${theme.muted} leading-relaxed max-w-xs mx-auto mb-6`}>
          {milestone.description}. Your dedication and unbroken focus are transforming into a lasting habit.
        </p>

        {/* Action Buttons */}
        <div className="space-y-2">
          <button
            id="streak-celebration-continue-btn"
            onClick={onClose}
            className={`w-full py-2.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-sm transition-all cursor-pointer ${theme.buttonPrimary} ${theme.buttonPrimaryText}`}
          >
            Keep The Momentum!
          </button>

          {onViewAllMilestones && (
            <button
              id="streak-celebration-view-all-btn"
              onClick={() => {
                onClose();
                onViewAllMilestones();
              }}
              className={`w-full py-2 rounded-full text-xs font-medium border transition-all cursor-pointer ${theme.surface} ${theme.surfaceHover} ${theme.border} ${theme.muted} hover:${theme.text}`}
            >
              View All Milestones
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
