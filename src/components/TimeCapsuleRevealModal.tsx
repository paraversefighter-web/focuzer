import React, { useState } from 'react';
import { Sparkles, Calendar, Clock, CheckCircle2, RotateCcw, ArrowRight, X, HeartHandshake, Target } from 'lucide-react';
import { TimeCapsuleNote, CapsuleAnswer } from '../types';
import { ThemeConfig } from '../utils/theme';
import { playChime, playSoftClick } from '../utils/audio';

interface TimeCapsuleRevealModalProps {
  capsule: TimeCapsuleNote;
  onAnswer: (capsuleId: string, answer: CapsuleAnswer, reflection?: string, reSealDays?: number) => void;
  onSetAsCurrentTask?: (taskText: string) => void;
  onClose: () => void;
  theme: ThemeConfig;
}

export const TimeCapsuleRevealModal: React.FC<TimeCapsuleRevealModalProps> = ({
  capsule,
  onAnswer,
  onSetAsCurrentTask,
  onClose,
  theme,
}) => {
  const [selectedAnswer, setSelectedAnswer] = useState<CapsuleAnswer>('completed');
  const [reflection, setReflection] = useState<string>('');
  const [reSealDays, setReSealDays] = useState<number>(7);
  const [isConfirmed, setIsConfirmed] = useState<boolean>(false);

  const createdDate = new Date(capsule.createdAt);
  const formattedCreatedDate = createdDate.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  // Calculate elapsed days
  const elapsedDays = Math.max(
    1,
    Math.round((Date.now() - createdDate.getTime()) / (1000 * 60 * 60 * 24))
  );

  const handleSelectAnswer = (ans: CapsuleAnswer) => {
    setSelectedAnswer(ans);
    playSoftClick(0.12);
    if (ans === 'completed') {
      playChime(0.5);
    }
  };

  const handleConfirm = () => {
    playSoftClick(0.15);
    if (selectedAnswer === 'completed') {
      playChime(0.6);
    }
    setIsConfirmed(true);
    setTimeout(() => {
      onAnswer(
        capsule.id,
        selectedAnswer,
        reflection.trim() || undefined,
        selectedAnswer === 'in_progress' ? reSealDays : undefined
      );
      onClose();
    }, 400);
  };

  const handleApplyAsTodayTask = () => {
    if (onSetAsCurrentTask) {
      onSetAsCurrentTask(capsule.note);
      playSoftClick(0.15);
    }
  };

  return (
    <div
      id="time-capsule-reveal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-in fade-in duration-300"
    >
      <div
        id="time-capsule-reveal-dialog"
        className={`w-full max-w-lg rounded-3xl p-6 sm:p-7 shadow-2xl border transition-all ${theme.bg} ${theme.text} ${theme.border} flex flex-col relative overflow-hidden`}
      >
        {/* Subtle Decorative Ambient Glow */}
        <div className="absolute -top-16 -right-16 w-36 h-36 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-[#7D8471]/15 rounded-full blur-2xl pointer-events-none" />

        {/* Top Header */}
        <div className="flex items-center justify-between pb-4 border-b border-inherit mb-5 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-500 dark:text-amber-400 flex items-center justify-center text-xl shadow-xs">
              ⏳
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/20">
                  Time Capsule Unlocked
                </span>
                <span className={`text-xs ${theme.muted}`}>
                  {elapsedDays} {elapsedDays === 1 ? 'day' : 'days'} ago
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold tracking-tight mt-0.5">
                A Message from Your Past Self
              </h2>
            </div>
          </div>

          <button
            id="time-capsule-reveal-close-btn"
            onClick={onClose}
            className={`p-2 rounded-full hover:opacity-70 transition-all cursor-pointer ${theme.surfaceHover} ${theme.muted}`}
            title="Close for now"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* The Central Note Card — Exactly matching user specification */}
        <div
          id="time-capsule-quote-card"
          className="relative p-5 sm:p-6 rounded-2xl border bg-amber-500/5 dark:bg-amber-950/20 border-amber-500/30 text-left mb-6 shadow-sm overflow-hidden"
        >
          <div className="flex items-center justify-between text-xs text-amber-600/80 dark:text-amber-400/80 mb-2.5">
            <span className="flex items-center gap-1.5 font-mono text-[11px]">
              <Calendar className="w-3.5 h-3.5" />
              <span>Sealed on {formattedCreatedDate}</span>
            </span>
            {capsule.associatedTask && (
              <span className="truncate max-w-[170px] opacity-75 font-mono text-[10px]">
                Session: {capsule.associatedTask}
              </span>
            )}
          </div>

          {/* The Prompt Reveal Text */}
          <div className="space-y-1 my-2">
            <p className="text-xs uppercase tracking-wider font-semibold text-neutral-500 dark:text-neutral-400">
              Past you asked:
            </p>
            <div className="text-lg sm:text-xl font-serif italic font-medium text-neutral-800 dark:text-neutral-100 leading-relaxed pl-2 border-l-2 border-amber-500/60">
              &ldquo;Past you said: <span className="font-semibold text-amber-600 dark:text-amber-300 not-italic">{capsule.note}</span>. Did you?&rdquo;
            </div>
          </div>
        </div>

        {/* Answer Options */}
        <div className="space-y-3 mb-5">
          <label className={`text-xs font-semibold block ${theme.muted}`}>
            How did it go?
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {/* Yes, I did! */}
            <button
              type="button"
              id="capsule-answer-yes-btn"
              onClick={() => handleSelectAnswer('completed')}
              className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                selectedAnswer === 'completed'
                  ? 'bg-emerald-500/20 border-emerald-500 text-emerald-600 dark:text-emerald-400 shadow-xs ring-1 ring-emerald-500/30 font-semibold'
                  : `${theme.surface} ${theme.border} ${theme.muted} hover:${theme.text}`
              }`}
            >
              <div className="flex items-center gap-1 text-sm font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Yes, I did! 🎉</span>
              </div>
              <span className="text-[11px] opacity-75">Goal achieved</span>
            </button>

            {/* Still working on it */}
            <button
              type="button"
              id="capsule-answer-progress-btn"
              onClick={() => handleSelectAnswer('in_progress')}
              className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                selectedAnswer === 'in_progress'
                  ? 'bg-blue-500/20 border-blue-500 text-blue-600 dark:text-blue-400 shadow-xs ring-1 ring-blue-500/30 font-semibold'
                  : `${theme.surface} ${theme.border} ${theme.muted} hover:${theme.text}`
              }`}
            >
              <div className="flex items-center gap-1 text-sm font-bold">
                <RotateCcw className="w-4 h-4 text-blue-500" />
                <span>Still at it 🔄</span>
              </div>
              <span className="text-[11px] opacity-75">In progress</span>
            </button>

            {/* Not yet */}
            <button
              type="button"
              id="capsule-answer-no-btn"
              onClick={() => handleSelectAnswer('missed')}
              className={`p-3 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                selectedAnswer === 'missed'
                  ? 'bg-amber-500/20 border-amber-500 text-amber-600 dark:text-amber-400 shadow-xs ring-1 ring-amber-500/30 font-semibold'
                  : `${theme.surface} ${theme.border} ${theme.muted} hover:${theme.text}`
              }`}
            >
              <div className="flex items-center gap-1 text-sm font-bold">
                <HeartHandshake className="w-4 h-4 text-amber-500" />
                <span>Not yet ⏳</span>
              </div>
              <span className="text-[11px] opacity-75">Ready to restart</span>
            </button>
          </div>
        </div>

        {/* Sub-actions based on selection */}
        {selectedAnswer === 'in_progress' && (
          <div className={`p-3 rounded-xl border mb-4 text-xs flex items-center justify-between ${theme.surface} ${theme.border}`}>
            <span className={theme.muted}>Re-seal for another:</span>
            <div className="flex items-center gap-1.5">
              {[3, 7, 14].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setReSealDays(d)}
                  className={`px-2 py-0.5 rounded-lg text-xs font-medium border cursor-pointer ${
                    reSealDays === d
                      ? 'bg-blue-500/20 border-blue-500 text-blue-500'
                      : `${theme.border} ${theme.muted}`
                  }`}
                >
                  {d} days
                </button>
              ))}
            </div>
          </div>
        )}

        {selectedAnswer === 'missed' && onSetAsCurrentTask && (
          <div className="mb-4">
            <button
              type="button"
              id="capsule-apply-intention-btn"
              onClick={handleApplyAsTodayTask}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-semibold transition-all cursor-pointer"
            >
              <Target className="w-3.5 h-3.5 text-amber-500" />
              <span>Make &quot;{capsule.note}&quot; today&apos;s focus intention now</span>
            </button>
          </div>
        )}

        {/* Optional Reflection */}
        <div className="space-y-1.5 mb-5">
          <label htmlFor="capsule-reflection-input" className={`text-xs font-semibold block ${theme.muted}`}>
            Note to yourself (Optional reflection)
          </label>
          <input
            id="capsule-reflection-input"
            type="text"
            value={reflection}
            onChange={(e) => setReflection(e.target.value)}
            placeholder="e.g. Completed all 40 questions! Felt great to stay disciplined."
            className={`w-full px-3.5 py-2 text-xs rounded-xl border outline-none transition-all ${theme.surface} ${theme.border} ${theme.text} focus:ring-1 focus:ring-current placeholder:${theme.subtle}`}
          />
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-inherit">
          <button
            type="button"
            onClick={onClose}
            className={`px-4 py-2 rounded-xl text-xs font-medium cursor-pointer ${theme.surfaceHover} ${theme.muted}`}
          >
            Remind me later
          </button>
          <button
            type="button"
            id="time-capsule-save-response-btn"
            onClick={handleConfirm}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100 transition-all shadow-sm cursor-pointer"
          >
            <span>Save & Archive</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
