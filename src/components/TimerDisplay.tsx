import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
  PictureInPicture2,
  Palette,
  Monitor,
  ExternalLink,
  Clock,
} from 'lucide-react';
import { TimerMode } from '../types';
import { ThemeConfig, TimerThemeConfig } from '../utils/theme';
import { BreathingCueOverlay } from './BreathingCueOverlay';
import { FlipClock } from './FlipClock';

interface TimerDisplayProps {
  mode: TimerMode;
  timeLeft: number; // in seconds
  totalDuration: number; // in seconds
  isRunning: boolean;
  onToggle: () => void;
  onReset: () => void;
  onSkip: () => void;
  onAddMinutes: (mins: number) => void;
  onOpenCustomDurationModal?: () => void;
  theme: ThemeConfig;
  timerTheme?: TimerThemeConfig;
  onOpenTimerThemeModal?: () => void;
  isZenMode: boolean;
  isBreathingActive?: boolean;
  onBreathingComplete?: () => void;
  onBreathingCancel?: () => void;
  soundEnabled?: boolean;
  clockStyle?: 'flip' | 'ring';
  onToggleClockStyle?: (style: 'flip' | 'ring') => void;
  flipSoundEnabled?: boolean;
  onToggleFlipSound?: () => void;
  onToggleFloating?: () => void;
  isFloatingOpen?: boolean;
  onOpenIndependentWindow?: () => void;
  isIndependentWindowActive?: boolean;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  mode,
  timeLeft,
  totalDuration,
  isRunning,
  onToggle,
  onReset,
  onSkip,
  onAddMinutes,
  onOpenCustomDurationModal,
  theme,
  timerTheme,
  onOpenTimerThemeModal,
  isZenMode,
  isBreathingActive = false,
  onBreathingComplete = () => {},
  onBreathingCancel = () => {},
  soundEnabled = true,
  clockStyle = 'flip',
  onToggleClockStyle,
  flipSoundEnabled = true,
  onToggleFlipSound,
  onToggleFloating,
  isFloatingOpen = false,
  onOpenIndependentWindow,
  isIndependentWindowActive = false,
}) => {
  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;
  const formattedTime =
    hours > 0
      ? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
      : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  // Progress ratio (0 to 1)
  const progressRatio = totalDuration > 0 ? timeLeft / totalDuration : 0;
  const progressPercent = Math.round((1 - progressRatio) * 100);

  const radius = 135;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progressRatio);

  const isBreak = mode !== 'focus';
  const progressColorClass = isBreak ? theme.ringProgressBreak : theme.ringProgress;

  return (
    <div
      id="timer-display-container"
      className="flex flex-col items-center justify-center relative select-none w-full max-w-2xl mx-auto"
    >
      {/* Clock Style Switcher Pills (Top bar) */}
      {!isZenMode && onToggleClockStyle && (
        <div className="flex items-center gap-2 mb-4">
          <div
            className={`flex items-center p-0.5 rounded-full border text-[11px] font-medium transition-all ${theme.surface} ${theme.border}`}
          >
            <button
              id="clock-style-flip-btn"
              onClick={() => onToggleClockStyle('flip')}
              className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                clockStyle === 'flip'
                  ? `${theme.buttonPrimary} ${theme.buttonPrimaryText} shadow-xs font-semibold`
                  : `${theme.muted} hover:${theme.text}`
              }`}
            >
              Retro Flip Clock
            </button>
            <button
              id="clock-style-ring-btn"
              onClick={() => onToggleClockStyle('ring')}
              className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                clockStyle === 'ring'
                  ? `${theme.buttonPrimary} ${theme.buttonPrimaryText} shadow-xs font-semibold`
                  : `${theme.muted} hover:${theme.text}`
              }`}
            >
              Minimal Ring
            </button>
          </div>

          {/* Mechanical Flip Sound Toggle (When in Flip Clock mode) */}
          {clockStyle === 'flip' && onToggleFlipSound && (
            <button
              id="flip-sound-toggle-btn"
              onClick={onToggleFlipSound}
              title={flipSoundEnabled ? 'Mute mechanical flip clicks' : 'Enable mechanical flip clicks'}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] font-medium transition-all cursor-pointer ${
                flipSoundEnabled
                  ? `${theme.surface} ${theme.border} text-emerald-600 dark:text-emerald-400`
                  : `${theme.surface} ${theme.border} ${theme.muted} opacity-70 hover:opacity-100`
              }`}
            >
              {flipSoundEnabled ? (
                <>
                  <Volume2 className="w-3 h-3" />
                  <span className="hidden sm:inline">Flip Sound On</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3 h-3" />
                  <span className="hidden sm:inline">Flip Sound Off</span>
                </>
              )}
            </button>
          )}

          {/* Detach to Independent Window (Move to 2nd Screen / Monitor) */}
          {onOpenIndependentWindow && (
            <button
              id="clock-detach-2nd-screen-btn"
              onClick={onOpenIndependentWindow}
              title={
                isIndependentWindowActive
                  ? 'Independent window active (Click to dock back)'
                  : 'Detach independent window (Move to second monitor or anywhere on desktop)'
              }
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-semibold transition-all cursor-pointer ${
                isIndependentWindowActive
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-600 dark:text-emerald-400 shadow-xs'
                  : `${theme.surface} ${theme.border} ${theme.muted} hover:${theme.text}`
              }`}
            >
              <Monitor className="w-3.5 h-3.5 text-emerald-500" />
              <span>{isIndependentWindowActive ? '2nd Screen Active' : 'Detach to 2nd Screen'}</span>
              <ExternalLink className="w-2.5 h-2.5 opacity-60" />
            </button>
          )}

          {/* Floating In-Page Mini Window Toggle Button */}
          {onToggleFloating && (
            <button
              id="clock-float-toggle-btn"
              onClick={onToggleFloating}
              title={isFloatingOpen ? 'Dock in-page timer back' : 'Float mini timer inside page'}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-medium transition-all cursor-pointer ${
                isFloatingOpen && !isIndependentWindowActive
                  ? 'bg-[#7D8471]/20 border-[#7D8471]/50 text-[#7D8471] dark:text-[#a8af9b]'
                  : `${theme.surface} ${theme.border} ${theme.muted} hover:${theme.text}`
              }`}
            >
              <PictureInPicture2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">In-Page Mini</span>
            </button>
          )}

          {/* Dedicated Timer Theme Button (Connected to Flip Clock & Floating Timer) */}
          {clockStyle === 'flip' && onOpenTimerThemeModal && (
            <button
              id="timer-theme-selector-btn"
              onClick={onOpenTimerThemeModal}
              title={`Change Timer Theme (Currently: ${timerTheme?.name || 'Theme'}) • Affects both Flip Clock & Floating Timer`}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-medium transition-all cursor-pointer ${theme.surface} ${theme.border} ${theme.muted} hover:${theme.text}`}
            >
              <div
                className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                style={{ backgroundColor: timerTheme?.swatches.card || '#212124' }}
              />
              <span className="hidden sm:inline">Timer: {timerTheme?.name || 'Theme'}</span>
              <span className="sm:hidden">Theme</span>
            </button>
          )}
        </div>
      )}

      {/* Main Clock Stage */}
      <div className="relative w-full flex flex-col items-center justify-center">
        {/* Breathing Animation Cue Overlay */}
        {isBreathingActive && (
          <BreathingCueOverlay
            onComplete={onBreathingComplete}
            onCancel={onBreathingCancel}
            theme={theme}
            soundEnabled={soundEnabled}
          />
        )}

        {/* ---------------------------------------------------- */}
        {/* OPTION A: RETRO SPLIT-FLAP FLIP CLOCK (As Requested) */}
        {/* ---------------------------------------------------- */}
        {clockStyle === 'flip' ? (
          <div className="flex flex-col items-center w-full my-2">
            {/* Session Info & Subtle Progress */}
            <div className="flex items-center justify-between w-full max-w-md px-4 mb-3">
              <span
                className={`text-xs uppercase tracking-[0.25em] font-semibold opacity-60 ${theme.text}`}
              >
                {mode === 'focus'
                  ? 'Deep Work Session'
                  : mode === 'shortBreak'
                  ? 'Short Rest'
                  : 'Long Rest'}
              </span>

              {/* Progress Percentage Badge */}
              <span
                className={`text-[11px] font-mono-numbers px-2 py-0.5 rounded-md ${theme.surface} ${theme.border} border opacity-70 ${theme.text}`}
              >
                {progressPercent}% done
              </span>
            </div>

            {/* Subtle Progress Bar */}
            <div className="w-full max-w-md h-1.5 rounded-full bg-neutral-200/40 dark:bg-neutral-800/60 overflow-hidden mb-6">
              <div
                className={`h-full transition-all duration-1000 ease-linear rounded-full ${
                  isBreak ? 'bg-amber-500/80' : 'bg-[#7D8471]'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Split Flap Clock with 3D Flip Animation */}
            <div className="py-2">
              <FlipClock
                timeLeft={timeLeft}
                isRunning={isRunning}
                soundEnabled={soundEnabled}
                mechanicalSoundEnabled={flipSoundEnabled}
                timerTheme={timerTheme}
              />
            </div>

            {/* Inline Quick Add Time buttons */}
            {!isZenMode && (
              <div className="flex items-center gap-2 mt-4 opacity-80 hover:opacity-100 transition-opacity">
                <button
                  id="timer-add-1m-btn"
                  onClick={() => onAddMinutes(1)}
                  title="Add 1 minute"
                  className={`px-3 py-1 rounded-full text-xs font-mono-numbers border uppercase tracking-wider transition-all cursor-pointer ${theme.border} ${theme.surface} ${theme.surfaceHover} ${theme.text}`}
                >
                  +1 min
                </button>
                <button
                  id="timer-add-5m-btn"
                  onClick={() => onAddMinutes(5)}
                  title="Add 5 minutes"
                  className={`px-3 py-1 rounded-full text-xs font-mono-numbers border uppercase tracking-wider transition-all cursor-pointer ${theme.border} ${theme.surface} ${theme.surfaceHover} ${theme.text}`}
                >
                  +5 min
                </button>
                {onOpenCustomDurationModal && (
                  <button
                    id="timer-custom-duration-btn"
                    onClick={onOpenCustomDurationModal}
                    title="Set or Add custom hours, minutes & seconds directly (e.g. 8-10 hours)"
                    className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all cursor-pointer ${theme.border} ${theme.surface} ${theme.surfaceHover} text-emerald-600 dark:text-emerald-400 hover:scale-105 active:scale-95 shadow-2xs`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Set Time (H:M:S)</span>
                  </button>
                )}
              </div>
            )}
          </div>
        ) : (
          /* ---------------------------------------------------- */
          /* OPTION B: MINIMAL CIRCULAR PROGRESS GAUGE            */
          /* ---------------------------------------------------- */
          <div className="relative w-[300px] h-[300px] sm:w-[350px] sm:h-[350px] flex items-center justify-center">
            <svg
              className="w-full h-full transform -rotate-90 origin-center drop-shadow-sm"
              viewBox="0 0 320 320"
            >
              {/* Background Track Ring */}
              <circle
                cx="160"
                cy="160"
                r={radius}
                className={`${theme.ringTrack} transition-colors duration-500`}
                strokeWidth="5"
                fill="transparent"
              />
              {/* Dynamic Progress Ring */}
              <circle
                cx="160"
                cy="160"
                r={radius}
                className={`${progressColorClass} transition-all duration-1000 ease-linear`}
                strokeWidth="6"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>

            {/* Center Content: Countdown & Status */}
            <div
              className={`absolute inset-0 flex flex-col items-center justify-center text-center p-6 ${
                isRunning ? 'animate-breathe' : ''
              }`}
            >
              {/* Mode label */}
              <span
                className={`text-xs uppercase tracking-[0.35em] font-medium mb-1 transition-colors duration-300 opacity-60 ${theme.text}`}
              >
                {mode === 'focus' ? 'Deep Work Session' : mode === 'shortBreak' ? 'Short Rest' : 'Long Rest'}
              </span>

              {/* Large Numerical Display */}
              <div
                id="timer-time-text"
                className={`font-serif italic font-light ${
                  hours > 0 ? 'text-4xl sm:text-5xl md:text-[64px]' : 'text-6xl sm:text-7xl md:text-[80px]'
                } leading-none tracking-tight transition-colors duration-300 ${theme.text}`}
              >
                {formattedTime}
              </div>

              {/* Inline Quick Add Time buttons */}
              {!isZenMode && (
                <div className="flex items-center gap-1.5 mt-2.5 opacity-80 hover:opacity-100 transition-opacity">
                  <button
                    id="timer-add-1m-btn"
                    onClick={() => onAddMinutes(1)}
                    title="Add 1 minute"
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono-numbers border uppercase tracking-wider transition-all cursor-pointer ${theme.border} ${theme.surface} ${theme.surfaceHover} ${theme.text}`}
                  >
                    +1m
                  </button>
                  <button
                    id="timer-add-5m-btn"
                    onClick={() => onAddMinutes(5)}
                    title="Add 5 minutes"
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono-numbers border uppercase tracking-wider transition-all cursor-pointer ${theme.border} ${theme.surface} ${theme.surfaceHover} ${theme.text}`}
                  >
                    +5m
                  </button>
                  {onOpenCustomDurationModal && (
                    <button
                      id="timer-custom-duration-ring-btn"
                      onClick={onOpenCustomDurationModal}
                      title="Set or Add custom hours, minutes & seconds directly"
                      className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border transition-all cursor-pointer ${theme.border} ${theme.surface} ${theme.surfaceHover} text-emerald-600 dark:text-emerald-400 hover:scale-105 active:scale-95 shadow-2xs`}
                    >
                      <Clock className="w-3 h-3" />
                      <span>Custom</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Primary Action Controls (Start / Pause, Reset, Skip) */}
      <div id="timer-controls-group" className="flex items-center gap-6 sm:gap-10 mt-6 sm:mt-8">
        {/* Reset Button */}
        <button
          id="timer-reset-btn"
          onClick={onReset}
          title="Reset timer (R)"
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full border flex items-center justify-center transition-all duration-200 cursor-pointer ${theme.border} ${theme.surfaceHover} ${theme.text} hover:opacity-100 active:scale-95`}
        >
          <RotateCcw className="w-5 h-5" strokeWidth={1.75} />
        </button>

        {/* Play / Pause Primary Button */}
        <button
          id="timer-toggle-btn"
          onClick={onToggle}
          title={isRunning ? 'Pause (Space)' : 'Start (Space)'}
          className={`px-10 sm:px-14 py-4 rounded-full flex items-center justify-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-widest shadow-xl transition-all duration-200 cursor-pointer ${theme.buttonPrimary} ${theme.buttonPrimaryText} active:scale-95`}
        >
          {isRunning ? (
            <>
              <Pause className="w-4 h-4 fill-current" />
              <span>Pause Focus</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current ml-0.5" />
              <span>Start Focus</span>
            </>
          )}
        </button>

        {/* Skip / Next Mode Button */}
        <button
          id="timer-skip-btn"
          onClick={onSkip}
          title="Skip session (S)"
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full border flex items-center justify-center transition-all duration-200 cursor-pointer ${theme.border} ${theme.surfaceHover} ${theme.text} hover:opacity-100 active:scale-95`}
        >
          <SkipForward className="w-5 h-5" strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
};
