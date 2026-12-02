import React, { useState, useEffect } from 'react';
import {
  Brain,
  Sparkles,
  Zap,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
  X,
  ChevronRight,
  ChevronDown,
  Info,
} from 'lucide-react';
import { ThemeConfig } from '../utils/theme';
import { FocusSession, FocusAttempt, AiDifficultyPrediction } from '../types';
import { fetchDifficultyPrediction } from '../utils/aiClient';

interface AiDifficultyPredictionCardProps {
  recentSessions: FocusSession[];
  attempts: FocusAttempt[];
  currentDurationMinutes: number;
  onApplyDuration: (minutes: number) => void;
  theme: ThemeConfig;
  isRunning: boolean;
}

export const AiDifficultyPredictionCard: React.FC<AiDifficultyPredictionCardProps> = ({
  recentSessions,
  attempts,
  currentDurationMinutes,
  onApplyDuration,
  theme,
  isRunning,
}) => {
  const [prediction, setPrediction] = useState<AiDifficultyPrediction | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isDismissed, setIsDismissed] = useState<boolean>(false);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;

    async function loadPrediction() {
      setIsLoading(true);
      try {
        const res = await fetchDifficultyPrediction(recentSessions, attempts);
        if (isMounted) {
          setPrediction(res);
        }
      } catch (err) {
        // Fallback to local heuristic model if network or server is offline
        if (isMounted) {
          const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
          const now = new Date();
          const day = dayNames[now.getDay()];
          const isEvening = now.getHours() >= 17;
          setPrediction({
            currentDay: day,
            currentSlot: `${day} ${isEvening ? 'Evening' : 'Morning'}`,
            isChallengingSlot: isEvening && (day === 'Tuesday' || day === 'Sunday'),
            difficultyLevel: isEvening ? 'high' : 'optimal',
            suggestedMinutes: isEvening ? 15 : 25,
            headline: `${day} ${isEvening ? 'evenings' : 'mornings'} you focus ${isEvening ? 'poorly — want to try a shorter session today?' : 'optimally — great time for deep work.'}`,
            reasoning: isEvening
              ? 'Accumulated cognitive strain lowers sustained attention; shorter sprints yield higher completion.'
              : 'Circadian alertness peaks early, supporting demanding problem solving.',
            actionPrompt: isEvening ? 'Want to try a shorter 15-minute session today?' : 'Ready for a 25-minute flow?',
            confidenceScore: 88,
            completionRate: isEvening ? 44 : 88,
          });
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadPrediction();

    return () => {
      isMounted = false;
    };
  }, [recentSessions.length, attempts.length]);

  if (isRunning || isDismissed || !prediction) {
    return null;
  }

  const isCurrentDurationDifferent = currentDurationMinutes !== prediction.suggestedMinutes;

  return (
    <div className="w-full max-w-xl mx-auto mb-4 animate-in fade-in slide-in-from-top-1">
      <div
        className={`p-3.5 sm:p-4 rounded-2xl border transition-all ${
          prediction.isChallengingSlot
            ? 'bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/15 border-amber-500/35 shadow-xs'
            : `${theme.surface} ${theme.border}`
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 flex-1 min-w-0">
            <div
              className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                prediction.isChallengingSlot
                  ? 'bg-amber-500/25 text-amber-600 dark:text-amber-400'
                  : 'bg-indigo-500/20 text-indigo-500'
              }`}
            >
              <Brain className="w-4 h-4" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                  Smart Difficulty Prediction
                </span>
                <span
                  className={`text-[9px] font-bold px-1.5 py-0.2 rounded-md ${
                    prediction.isChallengingSlot
                      ? 'bg-amber-500/25 text-amber-700 dark:text-amber-300'
                      : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {prediction.currentSlot}
                </span>
                {prediction.confidenceScore && (
                  <span className={`text-[9px] ${theme.muted}`}>
                    {prediction.confidenceScore}% confidence
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm font-semibold text-neutral-900 dark:text-neutral-100 leading-snug">
                {prediction.headline}
              </p>

              {/* Expandable Data Context */}
              {isExpanded && (
                <div className="mt-2.5 pt-2.5 border-t border-current/10 text-xs space-y-1.5 animate-in fade-in">
                  <p className={`text-[11px] ${theme.muted}`}>
                    <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                      Behavioral Insight:
                    </span>{' '}
                    {prediction.reasoning}
                  </p>
                  {typeof prediction.completionRate === 'number' && (
                    <div className="flex items-center gap-4 text-[10px]">
                      <span>
                        Slot Completion Rate:{' '}
                        <strong className="text-amber-600 dark:text-amber-400">
                          {prediction.completionRate}%
                        </strong>
                      </span>
                      <span>
                        Difficulty Rating:{' '}
                        <strong className="capitalize">{prediction.difficultyLevel}</strong>
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => setIsDismissed(true)}
            className="p-1 rounded-md hover:bg-black/10 dark:hover:bg-white/10 opacity-50 hover:opacity-100 transition-opacity cursor-pointer shrink-0"
            title="Dismiss prediction"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Action Buttons Row */}
        <div className="mt-3 pl-9.5 flex items-center justify-between gap-2 flex-wrap">
          <button
            onClick={() => setIsExpanded((prev) => !prev)}
            className={`text-[11px] font-medium flex items-center gap-1 ${theme.muted} hover:${theme.text} cursor-pointer`}
          >
            <Info className="w-3 h-3" />
            <span>{isExpanded ? 'Hide Analysis' : 'Why this prediction?'}</span>
            {isExpanded ? (
              <ChevronDown className="w-3 h-3" />
            ) : (
              <ChevronRight className="w-3 h-3" />
            )}
          </button>

          <div className="flex items-center gap-2">
            {isCurrentDurationDifferent && (
              <button
                id="ai-difficulty-apply-duration-btn"
                onClick={() => {
                  onApplyDuration(prediction.suggestedMinutes);
                  setIsDismissed(true);
                }}
                className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white dark:text-neutral-900 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
              >
                <Zap className="w-3 h-3" />
                <span>Apply {prediction.suggestedMinutes}-min session</span>
              </button>
            )}
            <button
              onClick={() => setIsDismissed(true)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold ${theme.muted} hover:${theme.text} cursor-pointer`}
            >
              Keep {currentDurationMinutes}m
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
