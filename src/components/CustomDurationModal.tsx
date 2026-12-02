import React, { useState, useEffect } from 'react';
import {
  X,
  Clock,
  Plus,
  RotateCcw,
  Check,
  ChevronUp,
  ChevronDown,
  Sparkles,
  Zap,
} from 'lucide-react';
import { ThemeConfig } from '../utils/theme';
import { playSoftClick } from '../utils/audio';

interface CustomDurationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSetDuration: (totalSeconds: number) => void;
  onAddDuration: (totalSeconds: number) => void;
  currentTimeLeft: number; // in seconds
  theme: ThemeConfig;
}

export const CustomDurationModal: React.FC<CustomDurationModalProps> = ({
  isOpen,
  onClose,
  onSetDuration,
  onAddDuration,
  currentTimeLeft,
  theme,
}) => {
  const [tab, setTab] = useState<'set' | 'add'>('set');
  const [hours, setHours] = useState<number>(8); // Default to 8 hours as requested
  const [minutes, setMinutes] = useState<number>(0);
  const [seconds, setSeconds] = useState<number>(0);

  // When modal opens, initialize inputs sensibly
  useEffect(() => {
    if (isOpen) {
      if (tab === 'add') {
        setHours(1);
        setMinutes(0);
        setSeconds(0);
      } else {
        // If current timer is long, default to it, else default to 8h
        if (currentTimeLeft >= 3600) {
          setHours(Math.floor(currentTimeLeft / 3600));
          setMinutes(Math.floor((currentTimeLeft % 3600) / 60));
          setSeconds(currentTimeLeft % 60);
        } else {
          setHours(8);
          setMinutes(0);
          setSeconds(0);
        }
      }
    }
  }, [isOpen, tab, currentTimeLeft]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalInputSeconds = hours * 3600 + minutes * 60 + seconds;
  const isZero = totalInputSeconds === 0;

  // Format helper
  const formatHms = (h: number, m: number, s: number) => {
    const parts: string[] = [];
    if (h > 0) parts.push(`${h} hr${h > 1 ? 's' : ''}`);
    if (m > 0 || (h === 0 && s === 0)) parts.push(`${m} min${m !== 1 ? 's' : ''}`);
    if (s > 0) parts.push(`${s} sec`);
    return parts.join(' ');
  };

  const handleApply = () => {
    if (isZero) return;
    playSoftClick(0.2);
    if (tab === 'set') {
      onSetDuration(totalInputSeconds);
    } else {
      onAddDuration(totalInputSeconds);
    }
    onClose();
  };

  const setPreset = (h: number, m: number, s = 0) => {
    playSoftClick(0.1);
    setHours(h);
    setMinutes(m);
    setSeconds(s);
  };

  const adjustHours = (delta: number) => {
    playSoftClick(0.1);
    setHours((prev) => Math.max(0, Math.min(99, prev + delta)));
  };

  const adjustMinutes = (delta: number) => {
    playSoftClick(0.1);
    setMinutes((prev) => Math.max(0, Math.min(59, prev + delta)));
  };

  const adjustSeconds = (delta: number) => {
    playSoftClick(0.1);
    setSeconds((prev) => Math.max(0, Math.min(59, prev + delta)));
  };

  const currentHours = Math.floor(currentTimeLeft / 3600);
  const currentMinutes = Math.floor((currentTimeLeft % 3600) / 60);
  const currentSecs = currentTimeLeft % 60;

  const projectedTotalSeconds = tab === 'add' ? currentTimeLeft + totalInputSeconds : totalInputSeconds;
  const projectedHours = Math.floor(projectedTotalSeconds / 3600);
  const projectedMinutes = Math.floor((projectedTotalSeconds % 3600) / 60);
  const projectedSecs = projectedTotalSeconds % 60;

  return (
    <div
      id="custom-duration-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="custom-duration-modal-content"
        className={`w-full max-w-lg rounded-3xl border shadow-2xl p-6 sm:p-7 relative overflow-hidden transition-all transform scale-100 ${theme.surface} ${theme.border} ${theme.text}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-black/10 dark:border-white/10 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight">Custom Timer Duration</h2>
              <p className={`text-xs ${theme.muted}`}>
                Set hours, minutes & seconds directly or add to active timer
              </p>
            </div>
          </div>
          <button
            id="close-custom-duration-modal-btn"
            onClick={onClose}
            className={`w-8 h-8 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${theme.border} ${theme.surfaceHover} ${theme.muted} hover:${theme.text}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Switcher: "Set Timer Duration" vs "Add to Current Timer" */}
        <div className="flex rounded-xl p-1 bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 mb-6">
          <button
            type="button"
            id="custom-mode-set-tab"
            onClick={() => {
              playSoftClick(0.1);
              setTab('set');
            }}
            className={`flex-1 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === 'set'
                ? `${theme.buttonPrimary} ${theme.buttonPrimaryText} shadow-xs`
                : `${theme.muted} hover:${theme.text}`
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Set Timer Directly</span>
          </button>

          <button
            type="button"
            id="custom-mode-add-tab"
            onClick={() => {
              playSoftClick(0.1);
              setTab('add');
            }}
            className={`flex-1 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              tab === 'add'
                ? `${theme.buttonPrimary} ${theme.buttonPrimaryText} shadow-xs`
                : `${theme.muted} hover:${theme.text}`
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add to Active Timer</span>
          </button>
        </div>

        {/* Quick One-Tap Long Duration Presets (specifically 8h, 10h, etc.) */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <span className={`text-[11px] font-bold uppercase tracking-wider ${theme.muted}`}>
              Quick Presets
            </span>
            <span className={`text-[10px] ${theme.subtle}`}>One-click setup</span>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-6 gap-1.5">
            {[
              { label: '25m', h: 0, m: 25, s: 0 },
              { label: '45m', h: 0, m: 45, s: 0 },
              { label: '1 Hour', h: 1, m: 0, s: 0 },
              { label: '2 Hours', h: 2, m: 0, s: 0 },
              { label: '4 Hours', h: 4, m: 0, s: 0 },
              { label: '6 Hours', h: 6, m: 0, s: 0 },
              { label: '8 Hours', h: 8, m: 0, s: 0, highlight: true },
              { label: '10 Hours', h: 10, m: 0, s: 0, highlight: true },
              { label: '12 Hours', h: 12, m: 0, s: 0 },
              { label: '1h 30m', h: 1, m: 30, s: 0 },
              { label: '3 Hours', h: 3, m: 0, s: 0 },
              { label: '24 Hours', h: 24, m: 0, s: 0 },
            ].map((p) => {
              const isSelected = hours === p.h && minutes === p.m && seconds === p.s;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setPreset(p.h, p.m, p.s)}
                  className={`py-1.5 px-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer text-center ${
                    isSelected
                      ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-600 dark:text-emerald-400 shadow-xs'
                      : p.highlight
                      ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 hover:border-emerald-500/50'
                      : `${theme.surfaceHover} ${theme.border} ${theme.muted} hover:${theme.text}`
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3 Interactive Inputs: HOURS : MINUTES : SECONDS */}
        <div className="bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl p-4 sm:p-5 mb-5">
          <div className="grid grid-cols-3 gap-3 sm:gap-4 items-center">
            {/* 1. HOURS INPUT */}
            <div className="flex flex-col items-center">
              <span className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${theme.muted}`}>
                Hours
              </span>

              {/* Quick Stepper + Button */}
              <button
                type="button"
                onClick={() => adjustHours(1)}
                className={`w-full py-1 rounded-t-xl border border-b-0 flex items-center justify-center transition-colors cursor-pointer ${theme.border} ${theme.surfaceHover} ${theme.muted} hover:${theme.text}`}
                title="Add 1 hour"
              >
                <ChevronUp className="w-4 h-4" />
              </button>

              <div className="relative w-full">
                <input
                  id="custom-duration-hours-input"
                  type="number"
                  min="0"
                  max="99"
                  value={hours}
                  onChange={(e) => {
                    const v = parseInt(e.target.value, 10);
                    setHours(isNaN(v) ? 0 : Math.max(0, Math.min(99, v)));
                  }}
                  className={`w-full text-center text-3xl sm:text-4xl font-mono-numbers font-bold py-2 border rounded-none outline-none focus:ring-2 focus:ring-emerald-500/40 ${theme.surface} ${theme.border} ${theme.text}`}
                />
              </div>

              {/* Quick Stepper - Button */}
              <button
                type="button"
                onClick={() => adjustHours(-1)}
                className={`w-full py-1 rounded-b-xl border border-t-0 flex items-center justify-center transition-colors cursor-pointer ${theme.border} ${theme.surfaceHover} ${theme.muted} hover:${theme.text}`}
                title="Subtract 1 hour"
              >
                <ChevronDown className="w-4 h-4" />
              </button>

              {/* Quick Jump Buttons for Hours */}
              <div className="flex items-center gap-1 mt-2">
                <button
                  type="button"
                  onClick={() => adjustHours(1)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono-numbers border ${theme.border} ${theme.muted} hover:${theme.text} cursor-pointer`}
                >
                  +1h
                </button>
                <button
                  type="button"
                  onClick={() => adjustHours(5)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono-numbers border ${theme.border} ${theme.muted} hover:${theme.text} cursor-pointer`}
                >
                  +5h
                </button>
                <button
                  type="button"
                  onClick={() => setHours(8)}
                  className="px-1.5 py-0.5 rounded text-[10px] font-mono-numbers border border-emerald-500/40 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 cursor-pointer font-bold"
                >
                  8h
                </button>
              </div>
            </div>

            {/* 2. MINUTES INPUT */}
            <div className="flex flex-col items-center">
              <span className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${theme.muted}`}>
                Minutes
              </span>

              {/* Quick Stepper + Button */}
              <button
                type="button"
                onClick={() => adjustMinutes(5)}
                className={`w-full py-1 rounded-t-xl border border-b-0 flex items-center justify-center transition-colors cursor-pointer ${theme.border} ${theme.surfaceHover} ${theme.muted} hover:${theme.text}`}
                title="Add 5 minutes"
              >
                <ChevronUp className="w-4 h-4" />
              </button>

              <div className="relative w-full">
                <input
                  id="custom-duration-minutes-input"
                  type="number"
                  min="0"
                  max="59"
                  value={minutes}
                  onChange={(e) => {
                    const v = parseInt(e.target.value, 10);
                    setMinutes(isNaN(v) ? 0 : Math.max(0, Math.min(59, v)));
                  }}
                  className={`w-full text-center text-3xl sm:text-4xl font-mono-numbers font-bold py-2 border rounded-none outline-none focus:ring-2 focus:ring-emerald-500/40 ${theme.surface} ${theme.border} ${theme.text}`}
                />
              </div>

              {/* Quick Stepper - Button */}
              <button
                type="button"
                onClick={() => adjustMinutes(-5)}
                className={`w-full py-1 rounded-b-xl border border-t-0 flex items-center justify-center transition-colors cursor-pointer ${theme.border} ${theme.surfaceHover} ${theme.muted} hover:${theme.text}`}
                title="Subtract 5 minutes"
              >
                <ChevronDown className="w-4 h-4" />
              </button>

              {/* Quick Jump Buttons for Minutes */}
              <div className="flex items-center gap-1 mt-2">
                <button
                  type="button"
                  onClick={() => adjustMinutes(5)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono-numbers border ${theme.border} ${theme.muted} hover:${theme.text} cursor-pointer`}
                >
                  +5m
                </button>
                <button
                  type="button"
                  onClick={() => adjustMinutes(15)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono-numbers border ${theme.border} ${theme.muted} hover:${theme.text} cursor-pointer`}
                >
                  +15m
                </button>
                <button
                  type="button"
                  onClick={() => adjustMinutes(30)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono-numbers border ${theme.border} ${theme.muted} hover:${theme.text} cursor-pointer`}
                >
                  +30m
                </button>
              </div>
            </div>

            {/* 3. SECONDS INPUT */}
            <div className="flex flex-col items-center">
              <span className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${theme.muted}`}>
                Seconds
              </span>

              {/* Quick Stepper + Button */}
              <button
                type="button"
                onClick={() => adjustSeconds(10)}
                className={`w-full py-1 rounded-t-xl border border-b-0 flex items-center justify-center transition-colors cursor-pointer ${theme.border} ${theme.surfaceHover} ${theme.muted} hover:${theme.text}`}
                title="Add 10 seconds"
              >
                <ChevronUp className="w-4 h-4" />
              </button>

              <div className="relative w-full">
                <input
                  id="custom-duration-seconds-input"
                  type="number"
                  min="0"
                  max="59"
                  value={seconds}
                  onChange={(e) => {
                    const v = parseInt(e.target.value, 10);
                    setSeconds(isNaN(v) ? 0 : Math.max(0, Math.min(59, v)));
                  }}
                  className={`w-full text-center text-3xl sm:text-4xl font-mono-numbers font-bold py-2 border rounded-none outline-none focus:ring-2 focus:ring-emerald-500/40 ${theme.surface} ${theme.border} ${theme.text}`}
                />
              </div>

              {/* Quick Stepper - Button */}
              <button
                type="button"
                onClick={() => adjustSeconds(-10)}
                className={`w-full py-1 rounded-b-xl border border-t-0 flex items-center justify-center transition-colors cursor-pointer ${theme.border} ${theme.surfaceHover} ${theme.muted} hover:${theme.text}`}
                title="Subtract 10 seconds"
              >
                <ChevronDown className="w-4 h-4" />
              </button>

              {/* Quick Jump Buttons for Seconds */}
              <div className="flex items-center gap-1 mt-2">
                <button
                  type="button"
                  onClick={() => adjustSeconds(10)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono-numbers border ${theme.border} ${theme.muted} hover:${theme.text} cursor-pointer`}
                >
                  +10s
                </button>
                <button
                  type="button"
                  onClick={() => adjustSeconds(30)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono-numbers border ${theme.border} ${theme.muted} hover:${theme.text} cursor-pointer`}
                >
                  +30s
                </button>
                <button
                  type="button"
                  onClick={() => setSeconds(0)}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-mono-numbers border ${theme.border} ${theme.muted} hover:${theme.text} cursor-pointer`}
                >
                  :00
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Live Calculation & Preview Box */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 mb-6 text-xs">
          <div>
            <span className={`block font-semibold ${theme.text}`}>
              {tab === 'set' ? 'Selected Duration:' : 'Adding to Active Timer:'}
            </span>
            <span className="font-mono-numbers text-sm font-bold text-emerald-600 dark:text-emerald-400">
              {formatHms(hours, minutes, seconds) || '0 sec'}
            </span>
            <span className={`ml-2 text-[11px] ${theme.subtle}`}>
              ({Math.round((totalInputSeconds / 60) * 10) / 10} minutes total)
            </span>
          </div>

          {tab === 'add' && (
            <div className="sm:text-right border-t sm:border-t-0 pt-2 sm:pt-0 border-black/10 dark:border-white/10">
              <span className={`block text-[11px] ${theme.muted}`}>Projected Time Remaining:</span>
              <span className="font-mono-numbers font-bold text-sm">
                {formatHms(projectedHours, projectedMinutes, projectedSecs)}
              </span>
            </div>
          )}
        </div>

        {/* Modal Action Buttons */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            id="custom-duration-reset-inputs-btn"
            onClick={() => {
              playSoftClick(0.1);
              setHours(0);
              setMinutes(0);
              setSeconds(0);
            }}
            className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${theme.border} ${theme.surfaceHover} ${theme.muted} hover:${theme.text}`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              id="custom-duration-cancel-btn"
              onClick={onClose}
              className={`px-4 py-2.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${theme.border} ${theme.surfaceHover} ${theme.muted} hover:${theme.text}`}
            >
              Cancel
            </button>

            <button
              type="button"
              id="custom-duration-apply-btn"
              onClick={handleApply}
              disabled={isZero}
              className={`px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-lg transition-all cursor-pointer flex items-center gap-2 ${
                isZero
                  ? 'opacity-40 cursor-not-allowed bg-neutral-500 text-white'
                  : `${theme.buttonPrimary} ${theme.buttonPrimaryText} hover:brightness-110 active:scale-95`
              }`}
            >
              <Check className="w-4 h-4" />
              <span>
                {tab === 'set'
                  ? `Set Timer (${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')})`
                  : `Add +${formatHms(hours, minutes, seconds)}`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
