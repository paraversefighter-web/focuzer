import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  X,
  CheckCircle2,
  Copy,
  Check,
  Calendar,
  Clock,
  ArrowRight,
  TrendingUp,
  Share2,
} from 'lucide-react';
import { ThemeConfig } from '../utils/theme';
import { FocusSession, AiSessionDebriefResult } from '../types';
import { fetchSessionDebrief } from '../utils/aiClient';
import confetti from 'canvas-confetti';

interface AiSessionDebriefModalProps {
  isOpen: boolean;
  onClose: () => void;
  lastSession: {
    task?: string;
    durationMinutes: number;
    date: string;
  };
  recentSessions: FocusSession[];
  theme: ThemeConfig;
  onSaveToNotes?: (summaryText: string) => void;
}

export const AiSessionDebriefModal: React.FC<AiSessionDebriefModalProps> = ({
  isOpen,
  onClose,
  lastSession,
  recentSessions,
  theme,
  onSaveToNotes,
}) => {
  const [accomplishmentInput, setAccomplishmentInput] = useState<string>(
    lastSession.task || 'Finished focus sprint'
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [debriefResult, setDebriefResult] = useState<AiSessionDebriefResult | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setAccomplishmentInput(lastSession.task || 'Completed focus block');
      setDebriefResult(null);
      setCopied(false);
      setError(null);

      // Light confetti celebration
      try {
        confetti({
          particleCount: 35,
          spread: 50,
          origin: { y: 0.6 },
          colors: ['#F59E0B', '#10B981', '#6366F1'],
        });
      } catch {
        // ignore
      }
    }
  }, [isOpen, lastSession]);

  if (!isOpen) return null;

  const handleGenerateDebrief = async () => {
    if (!accomplishmentInput.trim()) return;

    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchSessionDebrief(accomplishmentInput, lastSession, recentSessions);
      setDebriefResult(result);
    } catch {
      setError('Unable to reach AI service right now. Generated local weekly summary.');
      // Local fallback
      const hours = (
        (recentSessions.reduce((acc, s) => acc + s.durationMinutes, 0) + lastSession.durationMinutes) /
        60
      ).toFixed(1);
      setDebriefResult({
        accomplishment: accomplishmentInput,
        acknowledgment: `Great work finishing ${accomplishmentInput} in this ${lastSession.durationMinutes}-minute focus block.`,
        weeklySummaryBullets: [
          `✓ Latest: ${accomplishmentInput} (${lastSession.durationMinutes}m focus)`,
          `• Maintained disciplined deep work momentum this week`,
          `• Total focus accumulated: ~${hours} hours across recent study sessions`,
        ],
        statsHeadline: `${hours} hours logged across study sessions this week`,
        timestamp: new Date().toISOString(),
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopySummary = () => {
    if (!debriefResult) return;
    const textToCopy = `📋 Weekly Focus & Study Summary\n${debriefResult.statsHeadline}\n\nLatest Accomplishment:\n✓ ${debriefResult.accomplishment}\n\nKey Achievements & Focus Deliverables:\n${debriefResult.weeklySummaryBullets.join('\n')}`;

    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className={`w-full max-w-lg rounded-3xl border ${theme.surface} ${theme.border} p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto`}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className={`absolute top-5 right-5 p-2 rounded-full hover:bg-black/5 dark:hover:bg-white/5 ${theme.muted} hover:${theme.text} transition-colors cursor-pointer`}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold">AI Session Debrief</h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                Session Done +{lastSession.durationMinutes}m
              </span>
            </div>
            <p className={`text-xs ${theme.muted}`}>
              Auto-summarizing your achievements and weekly deliverables into clean bullet points
            </p>
          </div>
        </div>

        {/* Accomplishment Prompt */}
        {!debriefResult ? (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-dashed border-amber-500/40">
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2 text-amber-700 dark:text-amber-400">
                What did you accomplish during this session?
              </label>
              <textarea
                id="ai-session-debrief-accomplishment-input"
                rows={3}
                value={accomplishmentInput}
                onChange={(e) => setAccomplishmentInput(e.target.value)}
                placeholder="e.g. Completed Chapter 4 review, solved 3 hard dynamic programming problems, and drafted introduction..."
                className={`w-full p-3 rounded-xl text-xs border ${theme.border} bg-white/50 dark:bg-black/20 focus:outline-hidden focus:ring-1 focus:ring-amber-500 resize-none`}
                autoFocus
              />
              <p className={`text-[11px] ${theme.muted} mt-1.5`}>
                Type what you completed or refined. AI will combine this with your week's history.
              </p>
            </div>

            {error && <p className="text-red-500 text-xs">{error}</p>}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={onClose}
                className={`px-4 py-2 rounded-xl text-xs font-semibold ${theme.muted} hover:${theme.text} cursor-pointer`}
              >
                Skip Debrief
              </button>
              <button
                id="ai-session-debrief-generate-btn"
                onClick={handleGenerateDebrief}
                disabled={isLoading || !accomplishmentInput.trim()}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white dark:text-neutral-900 font-bold text-xs flex items-center gap-2 transition-all cursor-pointer shadow-xs"
              >
                {isLoading ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>Analyzing & Summarizing...</span>
                  </>
                ) : (
                  <>
                    <span>Summarize Week's Work</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* Results View */
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
            {/* Coach Acknowledgment */}
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30">
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-semibold text-xs mb-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>Coach Debrief</span>
              </div>
              <p className="text-xs font-medium italic opacity-95">
                "{debriefResult.acknowledgment}"
              </p>
            </div>

            {/* Weekly Auto-Summary Card */}
            <div className="p-4 rounded-2xl bg-black/5 dark:bg-white/5 border border-current/10">
              <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-current/10">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Weekly Work Summary
                  </span>
                </div>
                <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  {debriefResult.statsHeadline}
                </span>
              </div>

              <div className="space-y-2 my-3">
                {debriefResult.weeklySummaryBullets.map((bullet, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 text-xs font-medium text-neutral-800 dark:text-neutral-200"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                    <span className="leading-relaxed">{bullet}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-2">
              <button
                id="ai-session-debrief-copy-btn"
                onClick={handleCopySummary}
                className="w-full sm:w-auto px-4 py-2 rounded-xl border border-current/20 hover:bg-black/5 dark:hover:bg-white/5 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-emerald-600 dark:text-emerald-400">Copied to Clipboard!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Weekly Summary</span>
                  </>
                )}
              </button>

              <button
                id="ai-session-debrief-close-btn"
                onClick={onClose}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white dark:text-neutral-900 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
              >
                <span>Done & Enjoy Break</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
