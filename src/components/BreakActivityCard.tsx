import React, { useState, useEffect } from 'react';
import {
  Droplet,
  Activity,
  Eye,
  Footprints,
  Wind,
  Sun,
  RefreshCw,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { BreakActivity, TimerMode } from '../types';
import { getRandomBreakActivity } from '../utils/breakActivities';
import { ThemeConfig } from '../utils/theme';

interface BreakActivityCardProps {
  mode: TimerMode;
  theme: ThemeConfig;
  onActivityDone?: () => void;
}

export const BreakActivityCard: React.FC<BreakActivityCardProps> = ({
  mode,
  theme,
  onActivityDone,
}) => {
  const [currentActivity, setCurrentActivity] = useState<BreakActivity>(() =>
    getRandomBreakActivity()
  );
  const [isCompleted, setIsCompleted] = useState(false);

  // When mode changes to a break, pick a fresh activity
  useEffect(() => {
    if (mode === 'shortBreak' || mode === 'longBreak') {
      setCurrentActivity(getRandomBreakActivity());
      setIsCompleted(false);
    }
  }, [mode]);

  if (mode === 'focus') return null;

  const handleNextActivity = () => {
    setCurrentActivity(getRandomBreakActivity(currentActivity.id));
    setIsCompleted(false);
  };

  const handleComplete = () => {
    setIsCompleted(!isCompleted);
    if (!isCompleted && onActivityDone) {
      onActivityDone();
    }
  };

  const renderIcon = (iconName: string) => {
    const props = { className: 'w-4 h-4' };
    switch (iconName) {
      case 'Droplet':
        return <Droplet {...props} className="w-4 h-4 text-sky-500" />;
      case 'Activity':
        return <Activity {...props} className="w-4 h-4 text-emerald-500" />;
      case 'Eye':
        return <Eye {...props} className="w-4 h-4 text-amber-500" />;
      case 'Footprints':
        return <Footprints {...props} className="w-4 h-4 text-orange-500" />;
      case 'Wind':
        return <Wind {...props} className="w-4 h-4 text-teal-500" />;
      case 'Sun':
        return <Sun {...props} className="w-4 h-4 text-yellow-500" />;
      default:
        return <Sparkles {...props} className="w-4 h-4 text-emerald-500" />;
    }
  };

  return (
    <div
      id="break-activity-suggestion-card"
      className={`w-full max-w-md mx-auto mt-4 px-4 py-3 rounded-2xl border transition-all duration-300 animate-in fade-in slide-in-from-bottom-2 ${
        isCompleted
          ? 'bg-emerald-500/10 border-emerald-500/30'
          : `${theme.surface} ${theme.border}`
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div
            className={`p-2 rounded-xl shrink-0 mt-0.5 border ${
              isCompleted
                ? 'bg-emerald-500/20 border-emerald-500/30'
                : `${theme.border} bg-black/5 dark:bg-white/5`
            }`}
          >
            {isCompleted ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              renderIcon(currentActivity.iconName)
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
              <span className="text-[10px] font-semibold tracking-wider uppercase opacity-70">
                Break Suggestion
              </span>
              {currentActivity.durationSeconds && (
                <span className="text-[10px] font-mono-numbers px-1.5 py-0.2 rounded-full bg-black/5 dark:bg-white/10 opacity-70">
                  ~{currentActivity.durationSeconds}s
                </span>
              )}
            </div>

            <h4
              className={`text-sm font-medium leading-tight ${
                isCompleted ? 'line-through opacity-70' : ''
              }`}
            >
              {currentActivity.title}
            </h4>
            <p className="text-xs opacity-75 mt-0.5 leading-relaxed font-light">
              {currentActivity.tagline}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            id="break-activity-complete-btn"
            onClick={handleComplete}
            title={isCompleted ? 'Undo done' : 'Mark as done'}
            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
              isCompleted
                ? 'bg-emerald-500 text-white border-emerald-500'
                : `${theme.border} hover:bg-black/5 dark:hover:bg-white/5 ${theme.muted} hover:${theme.text}`
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
          </button>

          <button
            id="break-activity-shuffle-btn"
            onClick={handleNextActivity}
            title="Another break suggestion"
            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${theme.border} hover:bg-black/5 dark:hover:bg-white/5 ${theme.muted} hover:${theme.text}`}
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
