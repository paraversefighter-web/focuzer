import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Flag, Check, Copy, Sparkles } from 'lucide-react';
import { StopwatchLap } from '../types';
import { ThemeConfig } from '../utils/theme';
import { playStopwatchClick, playStopwatchLapSound, playSoftClick } from '../utils/audio';

interface StopwatchViewProps {
  theme: ThemeConfig;
  activeTask?: string;
  onSaveAsFocusSession?: (durationMinutes: number, taskName: string) => void;
  clockStyle?: 'flip' | 'ring';
}

function formatStopwatchTime(ms: number) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const hundredths = Math.floor((ms % 1000) / 10);

  const pad = (n: number) => String(n).padStart(2, '0');

  return {
    hours: hours > 0 ? pad(hours) : null,
    minutes: pad(minutes),
    seconds: pad(seconds),
    hundredths: pad(hundredths),
    formattedString: `${hours > 0 ? `${pad(hours)}:` : ''}${pad(minutes)}:${pad(seconds)}.${pad(hundredths)}`,
  };
}

export const StopwatchView: React.FC<StopwatchViewProps> = ({
  theme,
  activeTask,
  onSaveAsFocusSession,
  clockStyle = 'flip',
}) => {
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [laps, setLaps] = useState<StopwatchLap[]>([]);
  const [copiedLaps, setCopiedLaps] = useState<boolean>(false);
  const [savedSessionFeedback, setSavedSessionFeedback] = useState<string | null>(null);

  const startTimeRef = useRef<number>(0);
  const accumulatedMsRef = useRef<number>(0);
  const animationFrameRef = useRef<number | null>(null);

  // Sync animation frame while running
  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = performance.now();
      const update = () => {
        const now = performance.now();
        const currentElapsed = accumulatedMsRef.current + (now - startTimeRef.current);
        setElapsedMs(currentElapsed);
        animationFrameRef.current = requestAnimationFrame(update);
      };
      animationFrameRef.current = requestAnimationFrame(update);
    } else {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
    }

    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isRunning]);

  const handleToggle = () => {
    playStopwatchClick(0.2);
    if (isRunning) {
      // Pause
      accumulatedMsRef.current = elapsedMs;
      setIsRunning(false);
    } else {
      // Start / Resume
      setIsRunning(true);
    }
  };

  const handleReset = () => {
    playSoftClick(0.15);
    setIsRunning(false);
    accumulatedMsRef.current = 0;
    setElapsedMs(0);
    setLaps([]);
  };

  const handleRecordLap = () => {
    if (elapsedMs === 0) return;
    playStopwatchLapSound(0.25);

    const previousTotal = laps.length > 0 ? laps[0].totalTimeMs : 0;
    const splitTime = elapsedMs - previousTotal;

    const newLap: StopwatchLap = {
      lapNumber: laps.length + 1,
      splitTimeMs: Math.max(0, splitTime),
      totalTimeMs: elapsedMs,
      timestamp: Date.now(),
    };

    setLaps([newLap, ...laps]);
  };

  const handleSaveSession = () => {
    const totalMinutes = Math.max(1, Math.round(elapsedMs / 60000));
    if (onSaveAsFocusSession) {
      onSaveAsFocusSession(totalMinutes, activeTask || 'Stopwatch Study Sprint');
      setSavedSessionFeedback(`Logged ${totalMinutes} min focus session!`);
      setTimeout(() => setSavedSessionFeedback(null), 4000);
    }
  };

  const handleCopyLaps = () => {
    if (laps.length === 0) return;
    playSoftClick(0.1);

    const lines = [
      'Stopwatch Lap Times:',
      ...laps
        .slice()
        .reverse()
        .map((l) => {
          const split = formatStopwatchTime(l.splitTimeMs).formattedString;
          const total = formatStopwatchTime(l.totalTimeMs).formattedString;
          return `Lap ${l.lapNumber}: +${split} (Total: ${total})`;
        }),
      `Total Time: ${formatStopwatchTime(elapsedMs).formattedString}`,
    ];

    navigator.clipboard.writeText(lines.join('\n'));
    setCopiedLaps(true);
    setTimeout(() => setCopiedLaps(false), 2500);
  };

  const time = formatStopwatchTime(elapsedMs);

  // Identify fastest and slowest laps if more than 1
  let minSplit = Infinity;
  let maxSplit = -Infinity;
  if (laps.length > 1) {
    laps.forEach((l) => {
      if (l.splitTimeMs < minSplit) minSplit = l.splitTimeMs;
      if (l.splitTimeMs > maxSplit) maxSplit = l.splitTimeMs;
    });
  }

  const minutesFocused = Math.floor(elapsedMs / 60000);

  return (
    <div
      id="stopwatch-view-container"
      className="w-full flex flex-col items-center justify-center animate-in fade-in duration-300"
    >
      {/* Timer Display Card */}
      <div
        className={`w-full max-w-xl p-6 sm:p-8 rounded-3xl border transition-all duration-300 flex flex-col items-center shadow-lg ${theme.surface} ${theme.border}`}
      >
        {/* Sub-header / status */}
        <div className="w-full flex items-center justify-between text-xs mb-4 text-neutral-500 dark:text-neutral-400">
          <span className="font-semibold uppercase tracking-wider">
            {isRunning ? 'Stopwatch Running' : elapsedMs > 0 ? 'Stopwatch Paused' : 'Stopwatch Ready'}
          </span>
          {activeTask && (
            <span className="truncate max-w-[200px] opacity-80" title={activeTask}>
              {activeTask}
            </span>
          )}
        </div>

        {/* Big Numerals */}
        {clockStyle === 'flip' ? (
          <div className="flex items-center justify-center gap-1.5 sm:gap-3 my-4 sm:my-6 select-none">
            {time.hours !== null && (
              <>
                <div className="flex flex-col items-center">
                  <div className="w-16 sm:w-20 h-20 sm:h-24 rounded-2xl bg-neutral-900 text-white flex items-center justify-center font-mono-numbers text-3xl sm:text-5xl font-bold shadow-inner border border-neutral-800">
                    {time.hours}
                  </div>
                  <span className="text-[10px] uppercase font-semibold tracking-wider text-neutral-400 mt-1">
                    Hours
                  </span>
                </div>
                <span className="text-3xl sm:text-4xl font-bold text-neutral-400 mb-4">:</span>
              </>
            )}

            <div className="flex flex-col items-center">
              <div className="w-16 sm:w-20 h-20 sm:h-24 rounded-2xl bg-neutral-900 text-white flex items-center justify-center font-mono-numbers text-3xl sm:text-5xl font-bold shadow-inner border border-neutral-800">
                {time.minutes}
              </div>
              <span className="text-[10px] uppercase font-semibold tracking-wider text-neutral-400 mt-1">
                Mins
              </span>
            </div>

            <span className="text-3xl sm:text-4xl font-bold text-neutral-400 mb-4">:</span>

            <div className="flex flex-col items-center">
              <div className="w-16 sm:w-20 h-20 sm:h-24 rounded-2xl bg-neutral-900 text-white flex items-center justify-center font-mono-numbers text-3xl sm:text-5xl font-bold shadow-inner border border-neutral-800">
                {time.seconds}
              </div>
              <span className="text-[10px] uppercase font-semibold tracking-wider text-neutral-400 mt-1">
                Secs
              </span>
            </div>

            <div className="flex flex-col items-center ml-1 sm:ml-2">
              <div className="w-12 sm:w-14 h-14 sm:h-16 rounded-xl bg-neutral-800/80 text-emerald-400 flex items-center justify-center font-mono-numbers text-xl sm:text-2xl font-bold border border-neutral-700/60 mt-2 sm:mt-4">
                .{time.hundredths}
              </div>
              <span className="text-[9px] uppercase font-semibold tracking-wider text-neutral-500 mt-1">
                ms
              </span>
            </div>
          </div>
        ) : (
          <div className="my-6 sm:my-8 text-center select-none">
            <div className="font-mono-numbers text-5xl sm:text-7xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50">
              {time.hours !== null && `${time.hours}:`}
              {time.minutes}:{time.seconds}
              <span className="text-2xl sm:text-4xl text-emerald-600 dark:text-emerald-400 ml-1">
                .{time.hundredths}
              </span>
            </div>
          </div>
        )}

        {/* Primary Action Buttons */}
        <div className="flex items-center gap-3 sm:gap-4 mt-2 sm:mt-4">
          {/* Reset button */}
          <button
            id="stopwatch-reset-btn"
            type="button"
            onClick={handleReset}
            disabled={elapsedMs === 0}
            title="Reset stopwatch (R)"
            className={`p-3 sm:p-3.5 rounded-full border transition-all cursor-pointer ${
              elapsedMs === 0
                ? 'opacity-40 cursor-not-allowed border-neutral-300 dark:border-neutral-800 text-neutral-400'
                : `${theme.surface} hover:bg-neutral-200 dark:hover:bg-neutral-800 ${theme.border} ${theme.text}`
            }`}
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          {/* Play / Pause Toggle Button */}
          <button
            id="stopwatch-toggle-btn"
            type="button"
            onClick={handleToggle}
            className={`px-6 sm:px-8 py-3.5 rounded-full font-semibold text-sm sm:text-base flex items-center gap-2.5 shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer ${
              isRunning
                ? 'bg-amber-600 hover:bg-amber-500 text-white'
                : `${theme.buttonPrimary} ${theme.buttonPrimaryText}`
            }`}
          >
            {isRunning ? (
              <>
                <Pause className="w-5 h-5 fill-current" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current ml-0.5" />
                <span>{elapsedMs > 0 ? 'Resume' : 'Start'}</span>
              </>
            )}
          </button>

          {/* Lap button */}
          <button
            id="stopwatch-lap-btn"
            type="button"
            onClick={handleRecordLap}
            disabled={!isRunning && elapsedMs === 0}
            title="Record lap (L)"
            className={`p-3 sm:p-3.5 rounded-full border transition-all cursor-pointer ${
              !isRunning && elapsedMs === 0
                ? 'opacity-40 cursor-not-allowed border-neutral-300 dark:border-neutral-800 text-neutral-400'
                : `${theme.surface} hover:bg-neutral-200 dark:hover:bg-neutral-800 ${theme.border} text-emerald-600 dark:text-emerald-400`
            }`}
          >
            <Flag className="w-5 h-5" />
          </button>
        </div>

        {/* Save as Focus Session option when stopwatch has run */}
        {minutesFocused >= 1 && onSaveAsFocusSession && (
          <div className="mt-5 w-full flex items-center justify-center">
            <button
              id="stopwatch-log-session-btn"
              type="button"
              onClick={handleSaveSession}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 flex items-center gap-2 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
              <span>Log {minutesFocused} min as Focus Session</span>
            </button>
          </div>
        )}

        {savedSessionFeedback && (
          <div className="mt-3 text-xs font-medium text-emerald-600 dark:text-emerald-400 animate-in fade-in">
            {savedSessionFeedback}
          </div>
        )}
      </div>

      {/* Laps Section */}
      {laps.length > 0 && (
        <div
          id="stopwatch-laps-card"
          className={`w-full max-w-xl mt-4 p-4 sm:p-6 rounded-3xl border ${theme.surface} ${theme.border} shadow-sm`}
        >
          <div className="flex items-center justify-between mb-3 text-xs">
            <span className="font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
              Laps Recorded ({laps.length})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyLaps}
                className="px-2.5 py-1 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-[11px] font-medium transition-colors cursor-pointer flex items-center gap-1"
                title="Copy all laps to clipboard"
              >
                {copiedLaps ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-500" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto divide-y divide-neutral-200/60 dark:divide-neutral-800/60 font-mono-numbers text-xs">
            {laps.map((lap) => {
              const isFastest = laps.length > 1 && lap.splitTimeMs === minSplit;
              const isSlowest = laps.length > 1 && lap.splitTimeMs === maxSplit;
              const split = formatStopwatchTime(lap.splitTimeMs).formattedString;
              const total = formatStopwatchTime(lap.totalTimeMs).formattedString;

              return (
                <div
                  key={lap.lapNumber}
                  className={`py-2 px-1 flex items-center justify-between transition-colors ${
                    isFastest
                      ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                      : isSlowest
                      ? 'text-rose-500 dark:text-rose-400'
                      : 'text-neutral-700 dark:text-neutral-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="opacity-60 text-[11px]">#{lap.lapNumber}</span>
                    {isFastest && <span className="text-[10px] uppercase font-bold tracking-wider">Fastest</span>}
                    {isSlowest && <span className="text-[10px] uppercase font-bold tracking-wider">Slowest</span>}
                  </div>
                  <div className="flex items-center gap-6">
                    <span className="font-medium">+{split}</span>
                    <span className="opacity-70">{total}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
