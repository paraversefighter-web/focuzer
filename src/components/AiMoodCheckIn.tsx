import React, { useState, useEffect } from 'react';
import { Sparkles, X, RefreshCw, Compass, ArrowRight, Smile, Lightbulb } from 'lucide-react';
import { ThemeConfig } from '../utils/theme';
import { AiMoodCheckInResult } from '../types';
import { fetchMoodTip } from '../utils/aiClient';

interface AiMoodCheckInProps {
  theme: ThemeConfig;
  task: string;
  focusDuration: number;
  isRunning: boolean;
  activeTip: AiMoodCheckInResult | null;
  onTipGenerated: (tip: AiMoodCheckInResult | null) => void;
}

const QUICK_MOODS = [
  { label: 'Tired & low energy', emoji: '😴' },
  { label: 'Anxious / overwhelmed', emoji: '😰' },
  { label: 'Distracted & scrolling', emoji: '🌪️' },
  { label: 'Laser focused & pumped', emoji: '⚡' },
  { label: 'Calm & grounded', emoji: '🧘' },
  { label: 'Dreading starting', emoji: '🧱' },
];

export const AiMoodCheckIn: React.FC<AiMoodCheckInProps> = ({
  theme,
  task,
  focusDuration,
  isRunning,
  activeTip,
  onTipGenerated,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [moodInput, setMoodInput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // If there's an active tip during a running session, show the compact focus anchor
  if (isRunning && activeTip) {
    return (
      <div className="w-full max-w-xl mx-auto mb-4 animate-in fade-in slide-in-from-bottom-2">
        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-gradient-to-r from-amber-500/10 via-emerald-500/10 to-indigo-500/10 border border-amber-500/25 text-xs">
          <div className="w-5 h-5 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Compass className="w-3 h-3" />
          </div>
          <div className="flex-1 min-w-0">
            <span className="font-semibold text-[11px] text-amber-700 dark:text-amber-300 mr-1.5">
              Focus Mantra:
            </span>
            <span className="italic opacity-90 truncate">"{activeTip.tip}"</span>
          </div>
          <button
            onClick={() => onTipGenerated(null)}
            className="p-1 rounded-md hover:bg-black/10 dark:hover:bg-white/10 opacity-50 hover:opacity-100 transition-opacity cursor-pointer shrink-0"
            title="Dismiss focus tip"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  }

  // If timer is running and no active tip, keep UI uncluttered
  if (isRunning) {
    return null;
  }

  const handleGetTip = async (customMood?: string) => {
    const textToSubmit = (customMood ?? moodInput).trim();
    if (!textToSubmit) return;

    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchMoodTip(textToSubmit, task, focusDuration);
      onTipGenerated(result);
      setIsOpen(true);
    } catch {
      setError('Unable to fetch tip right now. Using offline wisdom.');
      // Offline fallback
      onTipGenerated({
        mood: textToSubmit,
        tip: 'Lower the bar for the first 8 minutes: read or outline at a gentle pace with hydration close by.',
        timestamp: new Date().toISOString(),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleGetTip();
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto mb-4">
      {/* Active Tip Card Display */}
      {activeTip ? (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-amber-500/12 via-emerald-500/8 to-indigo-500/12 border border-amber-500/30 text-xs shadow-xs animate-in fade-in slide-in-from-top-1">
          <div className="flex items-start justify-between gap-3 mb-1.5">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
              </span>
              <div>
                <span className="font-bold text-xs">AI Focus Tip</span>
                <span className={`ml-2 text-[10px] ${theme.muted}`}>
                  for feeling: <span className="font-medium italic">"{activeTip.mood}"</span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => handleGetTip(activeTip.mood)}
                disabled={isLoading}
                title="Regenerate tip"
                className="p-1 rounded-md hover:bg-black/10 dark:hover:bg-white/10 opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={() => {
                  onTipGenerated(null);
                  setIsOpen(false);
                }}
                title="Close"
                className="p-1 rounded-md hover:bg-black/10 dark:hover:bg-white/10 opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <p className="text-sm font-medium leading-relaxed pl-8 pr-2 text-neutral-800 dark:text-neutral-100">
            "{activeTip.tip}"
          </p>

          <div className="mt-2.5 pl-8 flex items-center gap-2 text-[10px]">
            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 font-semibold">
              Active Focus Anchor
            </span>
            <span className={theme.muted}>Will stay with you during the timer</span>
          </div>
        </div>
      ) : isOpen ? (
        /* Expanded Input Drawer */
        <div className={`p-4 rounded-2xl border ${theme.surface} ${theme.border} shadow-sm animate-in fade-in slide-in-from-top-2`}>
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span className="text-xs font-bold uppercase tracking-wider">
                AI Mood Check-In
              </span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className={`p-1 rounded-md hover:bg-black/5 dark:hover:bg-white/5 ${theme.muted} hover:${theme.text} cursor-pointer`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className={`text-xs ${theme.muted} mb-3`}>
            Type one line about how you're feeling before starting — AI gives a 1-line personalized focus tip based on it.
          </p>

          <div className="flex items-center gap-2 mb-3">
            <input
              id="ai-mood-checkin-input"
              type="text"
              value={moodInput}
              onChange={(e) => setMoodInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. Brain is a bit fried from meetings, tired but determined..."
              className={`flex-1 px-3.5 py-2 rounded-xl text-xs border ${theme.border} bg-black/5 dark:bg-white/5 focus:outline-hidden focus:ring-1 focus:ring-amber-500`}
              autoFocus
            />
            <button
              id="ai-mood-checkin-submit-btn"
              onClick={() => handleGetTip()}
              disabled={isLoading || !moodInput.trim()}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white dark:text-neutral-900 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Thinking...</span>
                </>
              ) : (
                <>
                  <span>Get Tip</span>
                  <ArrowRight className="w-3 h-3" />
                </>
              )}
            </button>
          </div>

          {/* Quick Feeling Pills */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className={`text-[10px] font-medium mr-1 ${theme.muted}`}>Quick select:</span>
            {QUICK_MOODS.map((item) => (
              <button
                key={item.label}
                onClick={() => {
                  setMoodInput(item.label);
                  handleGetTip(item.label);
                }}
                className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all cursor-pointer flex items-center gap-1 bg-black/5 dark:bg-white/5 ${theme.border} hover:bg-amber-500/15 hover:border-amber-500/30`}
              >
                <span>{item.emoji}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          {error && <p className="text-red-500 text-[11px] mt-2">{error}</p>}
        </div>
      ) : (
        /* Collapsed Trigger Pill */
        <div className="flex items-center justify-center">
          <button
            id="ai-mood-checkin-open-btn"
            onClick={() => setIsOpen(true)}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer bg-gradient-to-r from-amber-500/10 to-indigo-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 hover:scale-[1.01]`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Mood Check-In: How are you feeling right now?</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold">
              AI Tip
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
