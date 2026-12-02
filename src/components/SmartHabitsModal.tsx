import React from 'react';
import {
  X,
  Sparkles,
  Sun,
  Sunset,
  Moon,
  Compass,
  CheckCircle2,
  AlertCircle,
  Play,
  RotateCcw,
  Flame,
  Clock,
} from 'lucide-react';
import { HabitAnalysis, FocusSession, FocusAttempt, TimerSettings } from '../types';
import { ThemeConfig } from '../utils/theme';
import { seedMorningHabitDemo, seedInterruptedStruggleDemo } from '../utils/adaptiveEngine';

interface SmartHabitsModalProps {
  isOpen: boolean;
  onClose: () => void;
  analysis: HabitAnalysis;
  sessions: FocusSession[];
  attempts: FocusAttempt[];
  settings: TimerSettings;
  onUpdateSettings: (newSettings: TimerSettings) => void;
  onSeedSession: (s: FocusSession) => void;
  onSeedAttempt: (a: FocusAttempt) => void;
  onClearAttempts: () => void;
  onApplyDuration: (minutes: number) => void;
  theme: ThemeConfig;
}

export const SmartHabitsModal: React.FC<SmartHabitsModalProps> = ({
  isOpen,
  onClose,
  analysis,
  sessions,
  attempts,
  settings,
  onUpdateSettings,
  onSeedSession,
  onSeedAttempt,
  onClearAttempts,
  onApplyDuration,
  theme,
}) => {
  if (!isOpen) return null;

  const handleSimulateMorningRoutine = () => {
    seedMorningHabitDemo(onSeedSession);
  };

  const handleSimulateStruggle = () => {
    seedInterruptedStruggleDemo(onSeedAttempt);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div
        id="smart-habits-modal"
        className={`w-full max-w-lg p-6 sm:p-7 rounded-3xl border shadow-2xl transition-all ${theme.bg} ${theme.border} max-h-[90vh] overflow-y-auto`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-inherit">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-xl bg-[#7D8471]/15 text-[#7D8471]">
              <Sparkles className="w-5 h-5 text-[#7D8471]" />
            </div>
            <div>
              <h2 className={`text-base sm:text-lg font-semibold ${theme.text}`}>
                Smart & Adaptive Engine
              </h2>
              <p className="text-[11px] opacity-60 font-serif italic">
                Rhythm learning & momentum adaptation
              </p>
            </div>
          </div>
          <button
            id="close-habits-modal-btn"
            onClick={onClose}
            className={`p-1.5 rounded-full ${theme.surfaceHover} ${theme.muted} hover:${theme.text} cursor-pointer`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6 text-xs sm:text-sm">
          {/* 1. SMART TIME-OF-DAY HABIT LEARNING */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Sun className="w-4 h-4 text-[#7D8471]" />
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${theme.text}`}>
                  1. Smart Session Suggestions
                </h3>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-[#7D8471]/15 text-[#4A4E44]">
                Habit Pattern
              </span>
            </div>
            <p className="text-[11px] opacity-70 mb-3 font-serif italic">
              When you do 25-minute sessions every morning, the app learns your natural rhythm and suggests that duration automatically.
            </p>

            {/* Time Slot Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-3">
              {/* Morning */}
              <div
                className={`p-3 rounded-2xl border transition-all ${
                  analysis.currentTimeOfDay === 'morning'
                    ? 'border-[#7D8471] bg-[#7D8471]/10'
                    : `${theme.surface} ${theme.border}`
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-semibold flex items-center gap-1">
                    <Sun className="w-3 h-3 text-amber-600" />
                    <span>Morning</span>
                  </span>
                  {analysis.currentTimeOfDay === 'morning' && (
                    <span className="text-[9px] uppercase tracking-wider font-bold text-[#7D8471]">
                      Now
                    </span>
                  )}
                </div>
                {analysis.morningPattern ? (
                  <div>
                    <div className="text-base sm:text-lg font-serif italic font-bold text-[#4A4E44]">
                      {analysis.morningPattern.duration} min
                    </div>
                    <div className="text-[10px] opacity-60">
                      {analysis.morningPattern.count} sessions • {analysis.morningPattern.percentage}% consistency
                    </div>
                  </div>
                ) : (
                  <div className="text-[10px] opacity-50 italic py-1">
                    Complete 2 morning sessions to learn habit
                  </div>
                )}
              </div>

              {/* Afternoon */}
              <div
                className={`p-3 rounded-2xl border transition-all ${
                  analysis.currentTimeOfDay === 'afternoon'
                    ? 'border-[#7D8471] bg-[#7D8471]/10'
                    : `${theme.surface} ${theme.border}`
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-semibold flex items-center gap-1">
                    <Sunset className="w-3 h-3 text-orange-500" />
                    <span>Afternoon</span>
                  </span>
                  {analysis.currentTimeOfDay === 'afternoon' && (
                    <span className="text-[9px] uppercase tracking-wider font-bold text-[#7D8471]">
                      Now
                    </span>
                  )}
                </div>
                {analysis.afternoonPattern ? (
                  <div>
                    <div className="text-base sm:text-lg font-serif italic font-bold text-[#4A4E44]">
                      {analysis.afternoonPattern.duration} min
                    </div>
                    <div className="text-[10px] opacity-60">
                      {analysis.afternoonPattern.count} sessions • {analysis.afternoonPattern.percentage}% consistency
                    </div>
                  </div>
                ) : (
                  <div className="text-[10px] opacity-50 italic py-1">
                    Default 25 min
                  </div>
                )}
              </div>

              {/* Evening */}
              <div
                className={`p-3 rounded-2xl border transition-all ${
                  analysis.currentTimeOfDay === 'evening'
                    ? 'border-[#7D8471] bg-[#7D8471]/10'
                    : `${theme.surface} ${theme.border}`
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-semibold flex items-center gap-1">
                    <Moon className="w-3 h-3 text-indigo-400" />
                    <span>Evening</span>
                  </span>
                  {analysis.currentTimeOfDay === 'evening' && (
                    <span className="text-[9px] uppercase tracking-wider font-bold text-[#7D8471]">
                      Now
                    </span>
                  )}
                </div>
                {analysis.eveningPattern ? (
                  <div>
                    <div className="text-base sm:text-lg font-serif italic font-bold text-[#4A4E44]">
                      {analysis.eveningPattern.duration} min
                    </div>
                    <div className="text-[10px] opacity-60">
                      {analysis.eveningPattern.count} sessions • {analysis.eveningPattern.percentage}% consistency
                    </div>
                  </div>
                ) : (
                  <div className="text-[10px] opacity-50 italic py-1">
                    Default 25 min
                  </div>
                )}
              </div>
            </div>

            {/* Quick Demo Simulator Button for Morning Routine */}
            <div className="flex items-center justify-between p-2.5 rounded-xl border border-dashed border-[#4A4E44]/20 bg-[#7D8471]/5">
              <span className="text-[11px] opacity-70">
                Want to test morning learning immediately?
              </span>
              <button
                id="simulate-morning-routine-btn"
                onClick={handleSimulateMorningRoutine}
                className="px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-[#7D8471] text-[#F9F7F2] hover:bg-[#6D7462] cursor-pointer"
              >
                Simulate 3 Morning 25m Sessions
              </button>
            </div>
          </div>

          <div className="h-px bg-inherit opacity-30" />

          {/* 2. ADAPTIVE POMODORO: MOMENTUM BUILDER */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#B89B72]" />
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${theme.text}`}>
                  2. Adaptive Pomodoro
                </h3>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-[#B89B72]/20 text-[#4A4E44]">
                Momentum Guard
              </span>
            </div>
            <p className="text-[11px] opacity-70 mb-3 font-serif italic">
              If you keep failing or resetting 25-minute sessions, the app automatically suggests shorter intervals (15 min) to remove friction and build momentum.
            </p>

            {/* Adaptive Status Card */}
            <div className={`p-4 rounded-2xl border mb-3 ${theme.surface} ${theme.border}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold">Current Momentum State</span>
                {analysis.consecutiveInterrupted >= 2 ? (
                  <span className="flex items-center gap-1 text-[11px] font-bold text-amber-700">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Friction Detected ({analysis.consecutiveInterrupted} interrupted)</span>
                  </span>
                ) : analysis.consecutiveCompleted >= 2 ? (
                  <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>High Flow ({analysis.consecutiveCompleted} completed)</span>
                  </span>
                ) : (
                  <span className="text-[11px] opacity-60">Stable Rhythm</span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 text-center my-2">
                <div className="p-2 rounded-xl bg-black/5">
                  <span className="text-[10px] uppercase opacity-50 block">Consecutive Interrupted</span>
                  <span className="text-lg font-mono-numbers font-bold">
                    {analysis.consecutiveInterrupted}
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-black/5">
                  <span className="text-[10px] uppercase opacity-50 block">Consecutive Completed</span>
                  <span className="text-lg font-mono-numbers font-bold">
                    {analysis.consecutiveCompleted}
                  </span>
                </div>
              </div>

              {analysis.adaptiveSuggestedDuration ? (
                <div className="mt-2 p-2.5 rounded-xl bg-[#B89B72]/20 border border-[#B89B72]/30 flex items-center justify-between">
                  <span className="text-xs font-serif italic">
                    Adaptive recommendation active: <span className="font-bold">{analysis.adaptiveSuggestedDuration} min</span>
                  </span>
                  <button
                    onClick={() => {
                      onApplyDuration(analysis.adaptiveSuggestedDuration!);
                      onClose();
                    }}
                    className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#B89B72] text-white hover:bg-[#A58860]"
                  >
                    Apply {analysis.adaptiveSuggestedDuration}m
                  </button>
                </div>
              ) : (
                <p className="text-[11px] opacity-60 mt-1">
                  Threshold: 2 interrupted sessions at ≥20m triggers 15m momentum suggestion.
                </p>
              )}
            </div>

            {/* Quick Demo Simulator Button for Adaptive Struggle */}
            <div className="flex items-center justify-between p-2.5 rounded-xl border border-dashed border-[#4A4E44]/20 bg-[#B89B72]/5">
              <span className="text-[11px] opacity-70">
                Want to test adaptive struggle immediately?
              </span>
              <button
                id="simulate-struggle-btn"
                onClick={handleSimulateStruggle}
                className="px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-[#B89B72] text-[#FAF8F5] hover:bg-[#A58860] cursor-pointer"
              >
                Simulate 2 Interrupted 25m Sessions
              </button>
            </div>
          </div>

          <div className="h-px bg-inherit opacity-30" />

          {/* 3. SETTINGS & AUTOMATION PREFERENCES */}
          <div>
            <h3 className={`text-xs font-semibold uppercase tracking-wider mb-2.5 ${theme.muted}`}>
              Automation Preferences
            </h3>
            <div className={`p-4 rounded-2xl border space-y-3 ${theme.surface} ${theme.border}`}>
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className={`font-medium ${theme.text}`}>Smart Session Suggestions</span>
                  <p className={`text-[11px] ${theme.muted}`}>
                    Show habit suggestion pills based on time-of-day history
                  </p>
                </div>
                <input
                  id="toggle-smart-suggestions-checkbox"
                  type="checkbox"
                  checked={settings.smartSuggestionsEnabled}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, smartSuggestionsEnabled: e.target.checked })
                  }
                  className="w-4 h-4 rounded cursor-pointer accent-[#7D8471]"
                />
              </label>

              <div className="h-px bg-inherit opacity-40" />

              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className={`font-medium ${theme.text}`}>Adaptive Pomodoro</span>
                  <p className={`text-[11px] ${theme.muted}`}>
                    Offer 15-min momentum suggestions after consecutive interrupted sessions
                  </p>
                </div>
                <input
                  id="toggle-adaptive-pomodoro-checkbox"
                  type="checkbox"
                  checked={settings.adaptivePomodoroEnabled}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, adaptivePomodoroEnabled: e.target.checked })
                  }
                  className="w-4 h-4 rounded cursor-pointer accent-[#7D8471]"
                />
              </label>

              <div className="h-px bg-inherit opacity-40" />

              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className={`font-medium ${theme.text}`}>Auto-Apply Morning Habit</span>
                  <p className={`text-[11px] ${theme.muted}`}>
                    Automatically set timer to your learned morning duration upon arrival
                  </p>
                </div>
                <input
                  id="toggle-auto-apply-habit-checkbox"
                  type="checkbox"
                  checked={settings.autoApplySmartHabit}
                  onChange={(e) =>
                    onUpdateSettings({ ...settings, autoApplySmartHabit: e.target.checked })
                  }
                  className="w-4 h-4 rounded cursor-pointer accent-[#7D8471]"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-inherit flex items-center justify-between">
          <button
            id="clear-adaptive-attempts-btn"
            onClick={onClearAttempts}
            className={`flex items-center gap-1.5 text-xs opacity-60 hover:opacity-100 cursor-pointer ${theme.text}`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Clear Adaptive History</span>
          </button>

          <button
            id="close-habits-done-btn"
            onClick={onClose}
            className={`px-5 py-2 rounded-full text-xs font-semibold shadow-xs cursor-pointer ${theme.buttonPrimary} ${theme.buttonPrimaryText}`}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
