import React from 'react';
import { Activity, Clock, Play, Pause, CheckCircle2, X, Sparkles, TrendingUp } from 'lucide-react';
import { SessionReplayData } from '../types';
import { ThemeConfig } from '../utils/theme';

interface SessionReplayModalProps {
  isOpen: boolean;
  onClose: () => void;
  replayData: SessionReplayData | null;
  theme: ThemeConfig;
  onOpenDebrief?: () => void;
}

export const SessionReplayModal: React.FC<SessionReplayModalProps> = ({
  isOpen,
  onClose,
  replayData,
  theme,
  onOpenDebrief,
}) => {
  if (!isOpen || !replayData) return null;

  const {
    totalDurationSeconds,
    actualFocusSeconds,
    pausedSeconds,
    pauseCount,
    events,
    flowScore,
    taskName,
  } = replayData;

  const totalMin = Math.round(totalDurationSeconds / 60);
  const actualMin = Math.floor(actualFocusSeconds / 60);
  const actualSec = actualFocusSeconds % 60;
  const pauseMin = Math.floor(pausedSeconds / 60);
  const pauseSec = pausedSeconds % 60;

  return (
    <div
      id="session-replay-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        className={`w-full max-w-lg rounded-3xl p-6 shadow-2xl border ${theme.border} ${theme.surface} relative overflow-hidden transition-all`}
      >
        {/* Decorative ambient gradient */}
        <div className="absolute -top-24 -right-24 w-52 h-52 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-start justify-between mb-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className={`text-lg font-bold tracking-tight ${theme.text}`}>
                  Session Replay
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                  {flowScore}% Flow Score
                </span>
              </div>
              <p className={`text-xs ${theme.muted}`}>
                {totalMin}m Focus Session {taskName ? `• "${taskName}"` : ''}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-1.5 rounded-full border transition-all cursor-pointer ${theme.border} ${theme.surfaceHover} ${theme.muted} hover:${theme.text}`}
            title="Close replay"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Focus Stats Summary Grid */}
        <div className="grid grid-cols-3 gap-2.5 my-4 relative z-10">
          <div className={`p-3 rounded-2xl border ${theme.border} bg-black/5 dark:bg-white/5 text-center`}>
            <div className="flex items-center justify-center gap-1 text-[11px] opacity-70 mb-1">
              <Clock className="w-3 h-3" />
              <span>Deep Work</span>
            </div>
            <div className={`text-base font-bold ${theme.text}`}>
              {actualMin}m {actualSec}s
            </div>
          </div>

          <div className={`p-3 rounded-2xl border ${theme.border} bg-black/5 dark:bg-white/5 text-center`}>
            <div className="flex items-center justify-center gap-1 text-[11px] opacity-70 mb-1">
              <Pause className="w-3 h-3 text-amber-500" />
              <span>Pauses</span>
            </div>
            <div className={`text-base font-bold ${pauseCount === 0 ? 'text-emerald-500' : 'text-amber-500'}`}>
              {pauseCount} {pauseCount === 1 ? 'pause' : 'pauses'}
            </div>
          </div>

          <div className={`p-3 rounded-2xl border ${theme.border} bg-black/5 dark:bg-white/5 text-center`}>
            <div className="flex items-center justify-center gap-1 text-[11px] opacity-70 mb-1">
              <TrendingUp className="w-3 h-3 text-emerald-500" />
              <span>Uninterrupted</span>
            </div>
            <div className={`text-base font-bold ${flowScore >= 90 ? 'text-emerald-500' : theme.text}`}>
              {flowScore}%
            </div>
          </div>
        </div>

        {/* Visual Timeline Section */}
        <div className="my-5 relative z-10">
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span className={theme.text}>Actual Focus Pattern</span>
            <span className={theme.muted}>
              {pausedSeconds > 0 ? `${pauseMin}m ${pauseSec}s total pause` : 'Zero pauses • Pure flow'}
            </span>
          </div>

          {/* Timeline Bar representation */}
          <div className="w-full h-3.5 rounded-full bg-emerald-500/20 overflow-hidden relative flex border border-emerald-500/40">
            {/* Visual breakdown of segments */}
            {pauseCount === 0 ? (
              <div className="w-full h-full bg-emerald-500 rounded-full" title="100% Uninterrupted Focus" />
            ) : (
              <div className="w-full h-full flex items-center">
                <div
                  style={{ width: `${Math.max(5, flowScore)}%` }}
                  className="h-full bg-emerald-500 rounded-l-full"
                  title="Active Focus"
                />
                <div
                  style={{ width: `${Math.max(5, 100 - flowScore)}%` }}
                  className="h-full bg-amber-400/80 rounded-r-full"
                  title="Paused Duration"
                />
              </div>
            )}
          </div>

          <div className="flex justify-between text-[10px] opacity-60 mt-1">
            <span>Start ({totalMin}:00)</span>
            <span>Target Achieved (00:00)</span>
          </div>
        </div>

        {/* Step-by-Step Chronological Events List */}
        <div className="relative z-10">
          <div className="text-xs font-semibold mb-2 flex items-center justify-between">
            <span className={theme.text}>Timeline Events</span>
            <span className={`text-[10px] ${theme.muted}`}>{events.length} logged checkpoints</span>
          </div>

          <div className="max-h-48 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
            {events.map((evt, idx) => {
              const isStart = evt.type === 'start';
              const isPause = evt.type === 'pause';
              const isResume = evt.type === 'resume';
              const isComplete = evt.type === 'complete';

              let icon = <Play className="w-3.5 h-3.5 text-emerald-500" />;
              let badgeColor = 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400';

              if (isPause) {
                icon = <Pause className="w-3.5 h-3.5 text-amber-500" />;
                badgeColor = 'bg-amber-500/15 border-amber-500/30 text-amber-600 dark:text-amber-400';
              } else if (isResume) {
                icon = <Play className="w-3.5 h-3.5 text-emerald-500" />;
                badgeColor = 'bg-emerald-500/15 border-emerald-500/30 text-emerald-600 dark:text-emerald-400';
              } else if (isComplete) {
                icon = <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />;
                badgeColor = 'bg-emerald-500/20 border-emerald-500/40 text-emerald-600 dark:text-emerald-300';
              }

              return (
                <div
                  key={idx}
                  className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition-colors ${
                    isPause
                      ? 'bg-amber-500/5 border-amber-500/20'
                      : isComplete
                      ? 'bg-emerald-500/10 border-emerald-500/30 font-semibold'
                      : 'bg-black/5 dark:bg-white/5 border-black/5 dark:border-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`p-1 rounded-lg border ${badgeColor}`}>
                      {icon}
                    </div>
                    <div>
                      <span className={theme.text}>{evt.label}</span>
                    </div>
                  </div>
                  <div className="font-mono text-[11px] font-bold text-neutral-500 dark:text-neutral-400">
                    {evt.formattedTime}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center gap-2 mt-5 pt-3 border-t border-black/10 dark:border-white/10 relative z-10">
          {onOpenDebrief && (
            <button
              onClick={() => {
                onClose();
                onOpenDebrief();
              }}
              className="flex-1 py-2.5 px-4 rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-700 dark:text-amber-300 font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>AI Debrief Accomplishments</span>
            </button>
          )}
          <button
            onClick={onClose}
            className={`py-2.5 px-5 rounded-2xl text-xs font-bold transition-all cursor-pointer ${theme.buttonPrimary} ${theme.buttonPrimaryText} shadow-xs`}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
