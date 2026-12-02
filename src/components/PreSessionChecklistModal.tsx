import React, { useState, useEffect } from 'react';
import { Smartphone, Droplets, Laptop, Check, ArrowRight, Sparkles, X } from 'lucide-react';
import { ThemeConfig } from '../utils/theme';

interface PreSessionChecklistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmStart: () => void;
  theme: ThemeConfig;
  task?: string;
  focusMinutes: number;
}

export const PreSessionChecklistModal: React.FC<PreSessionChecklistModalProps> = ({
  isOpen,
  onClose,
  onConfirmStart,
  theme,
  task,
  focusMinutes,
}) => {
  const [checkedPhone, setCheckedPhone] = useState(true);
  const [checkedWater, setCheckedWater] = useState(true);
  const [checkedTabs, setCheckedTabs] = useState(true);

  // Keyboard shortcut listener (Enter or Space to quick start)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        onConfirmStart();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onConfirmStart, onClose]);

  if (!isOpen) return null;

  const allChecked = checkedPhone && checkedWater && checkedTabs;

  return (
    <div
      id="pre-session-checklist-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        className={`w-full max-w-md rounded-3xl p-6 shadow-2xl border ${theme.border} ${theme.surface} relative overflow-hidden transition-all`}
      >
        {/* Subtle background glow */}
        <div className="absolute -top-20 -right-20 w-44 h-44 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header with Close */}
        <div className="flex items-start justify-between mb-4 relative z-10">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className={`text-lg font-bold tracking-tight ${theme.text}`}>
                Focus Ritual
              </h3>
              <p className={`text-xs ${theme.muted}`}>
                {focusMinutes} min session {task ? `• "${task}"` : ''}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className={`p-1.5 rounded-full border transition-all cursor-pointer ${theme.border} ${theme.surfaceHover} ${theme.muted} hover:${theme.text}`}
            title="Dismiss checklist"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3 Quick Ritual Items */}
        <div className="space-y-2.5 my-5 relative z-10">
          {/* Item 1: Phone */}
          <button
            type="button"
            onClick={() => setCheckedPhone((prev) => !prev)}
            className={`w-full flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
              checkedPhone
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-950 dark:text-emerald-200 shadow-xs'
                : `${theme.surfaceHover} ${theme.border} ${theme.muted}`
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded-xl transition-colors ${
                  checkedPhone
                    ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                    : 'bg-black/5 dark:bg-white/5 opacity-60'
                }`}
              >
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold">Phone face down?</div>
                <div className="text-[11px] opacity-75">Out of sight or in Do Not Disturb</div>
              </div>
            </div>
            <div
              className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all ${
                checkedPhone
                  ? 'bg-emerald-500 border-emerald-500 text-white shadow-xs'
                  : 'border-neutral-300 dark:border-neutral-700 bg-transparent'
              }`}
            >
              {checkedPhone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </div>
          </button>

          {/* Item 2: Water */}
          <button
            type="button"
            onClick={() => setCheckedWater((prev) => !prev)}
            className={`w-full flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
              checkedWater
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-950 dark:text-emerald-200 shadow-xs'
                : `${theme.surfaceHover} ${theme.border} ${theme.muted}`
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded-xl transition-colors ${
                  checkedWater
                    ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                    : 'bg-black/5 dark:bg-white/5 opacity-60'
                }`}
              >
                <Droplets className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold">Water nearby?</div>
                <div className="text-[11px] opacity-75">Hydration glass or bottle filled</div>
              </div>
            </div>
            <div
              className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all ${
                checkedWater
                  ? 'bg-emerald-500 border-emerald-500 text-white shadow-xs'
                  : 'border-neutral-300 dark:border-neutral-700 bg-transparent'
              }`}
            >
              {checkedWater && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </div>
          </button>

          {/* Item 3: Tabs */}
          <button
            type="button"
            onClick={() => setCheckedTabs((prev) => !prev)}
            className={`w-full flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
              checkedTabs
                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-950 dark:text-emerald-200 shadow-xs'
                : `${theme.surfaceHover} ${theme.border} ${theme.muted}`
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`p-2 rounded-xl transition-colors ${
                  checkedTabs
                    ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                    : 'bg-black/5 dark:bg-white/5 opacity-60'
                }`}
              >
                <Laptop className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm font-semibold">Distracting tabs closed?</div>
                <div className="text-[11px] opacity-75">Social media & messaging muted</div>
              </div>
            </div>
            <div
              className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all ${
                checkedTabs
                  ? 'bg-emerald-500 border-emerald-500 text-white shadow-xs'
                  : 'border-neutral-300 dark:border-neutral-700 bg-transparent'
              }`}
            >
              {checkedTabs && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </div>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-2 relative z-10">
          <button
            id="start-focus-ritual-btn"
            onClick={onConfirmStart}
            className={`flex-1 py-3 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${theme.buttonPrimary} ${theme.buttonPrimaryText} shadow-md hover:scale-[1.01] active:scale-[0.99]`}
          >
            <span>{allChecked ? 'Ready to Focus' : 'Start Anyway'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className={`py-3 px-4 rounded-2xl border text-xs font-semibold transition-all cursor-pointer ${theme.border} ${theme.surfaceHover} ${theme.muted} hover:${theme.text}`}
          >
            Skip
          </button>
        </div>
      </div>
    </div>
  );
};
