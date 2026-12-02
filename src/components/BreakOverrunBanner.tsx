import React from 'react';
import { Bell, ArrowRight, Plus, X, Coffee } from 'lucide-react';
import { ThemeConfig } from '../utils/theme';

interface BreakOverrunBannerProps {
  overrunSeconds: number;
  onStartFocus: () => void;
  onExtendBreak: (minutes: number) => void;
  onDismiss: () => void;
  theme: ThemeConfig;
}

export const BreakOverrunBanner: React.FC<BreakOverrunBannerProps> = ({
  overrunSeconds,
  onStartFocus,
  onExtendBreak,
  onDismiss,
  theme,
}) => {
  const mins = Math.floor(overrunSeconds / 60);
  const secs = overrunSeconds % 60;
  const formattedOverrun = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;

  return (
    <div
      id="break-overrun-nudge-banner"
      className="w-full max-w-lg mx-auto mb-4 px-4 py-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-200 shadow-sm animate-in fade-in slide-in-from-top-3 duration-300"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center shrink-0 text-amber-600 dark:text-amber-400">
            <Bell className="w-4 h-4 animate-bounce" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Break Ended
              </span>
              <span className="text-xs font-mono font-bold px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-800 dark:text-amber-200">
                +{formattedOverrun} overrun
              </span>
            </div>
            <p className="text-xs opacity-90 truncate mt-0.5 font-normal">
              Mind rested? Ready to settle into your next focus block?
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            id="break-overrun-extend-btn"
            onClick={() => onExtendBreak(2)}
            title="Extend break by 2 minutes"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-xs font-medium cursor-pointer transition-all"
          >
            <Plus className="w-3 h-3" />
            <span>2m</span>
          </button>

          <button
            id="break-overrun-start-focus-btn"
            onClick={onStartFocus}
            title="Start focus now"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer shadow-xs transition-all"
          >
            <span>Focus</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            id="break-overrun-dismiss-btn"
            onClick={onDismiss}
            title="Dismiss reminder"
            className="p-1 rounded-lg text-amber-800/60 dark:text-amber-300/60 hover:text-amber-900 dark:hover:text-amber-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
