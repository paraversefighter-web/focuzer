import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Calendar,
  Clock,
  Lock,
  Unlock,
  CheckCircle2,
  RotateCcw,
  HeartHandshake,
  Trash2,
  Plus,
  Play,
  History,
  Send,
  Target,
  Zap,
} from 'lucide-react';
import { TimeCapsuleNote, CapsuleAnswer } from '../types';
import { ThemeConfig } from '../utils/theme';
import { playChime, playSoftClick } from '../utils/audio';

interface TimeCapsuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  capsules: TimeCapsuleNote[];
  onSealNote: (note: string, days: number, associatedTask?: string) => void;
  onSimulateUnlock: (capsuleId: string) => void;
  onDeleteCapsule: (capsuleId: string) => void;
  currentTask?: string;
  theme: ThemeConfig;
  initialTab?: 'create' | 'vault' | 'archive';
}

export const TimeCapsuleModal: React.FC<TimeCapsuleModalProps> = ({
  isOpen,
  onClose,
  capsules,
  onSealNote,
  onSimulateUnlock,
  onDeleteCapsule,
  currentTask,
  theme,
  initialTab = 'create',
}) => {
  const [tab, setTab] = useState<'create' | 'vault' | 'archive'>(initialTab);
  const [noteText, setNoteText] = useState<string>('');
  const [days, setDays] = useState<number>(7);
  const [isSuccessSealed, setIsSuccessSealed] = useState<boolean>(false);

  if (!isOpen) return null;

  const sealedCapsules = capsules.filter((c) => c.status === 'sealed');
  const answeredCapsules = capsules.filter((c) => c.status === 'answered');

  const handleSeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;

    playChime(0.5);
    onSealNote(noteText.trim(), days, currentTask);
    setIsSuccessSealed(true);
    setNoteText('');

    setTimeout(() => {
      setIsSuccessSealed(false);
      setTab('vault');
    }, 1200);
  };

  const handleQuickPrompt = (prompt: string) => {
    setNoteText(prompt);
    playSoftClick(0.12);
  };

  const formatRemainingTime = (unlockAtStr: string) => {
    const diff = new Date(unlockAtStr).getTime() - Date.now();
    if (diff <= 0) return 'Ready to unlock!';
    const diffHours = Math.floor(diff / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);
    const remHours = diffHours % 24;

    if (diffDays > 0) {
      return `${diffDays}d ${remHours}h remaining`;
    }
    const diffMins = Math.floor(diff / (1000 * 60));
    if (diffHours > 0) {
      return `${diffHours}h ${diffMins % 60}m remaining`;
    }
    return `${diffMins} min remaining`;
  };

  return (
    <div
      id="time-capsule-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        id="time-capsule-modal-panel"
        className={`w-full max-w-lg rounded-3xl p-6 shadow-2xl border transition-all ${theme.bg} ${theme.text} ${theme.border} max-h-[88vh] flex flex-col`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-inherit mb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/25 shadow-xs">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-base font-bold tracking-tight">Time Capsule to Future Self</h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300">
                  7-Day Vault
                </span>
              </div>
              <p className={`text-xs ${theme.muted}`}>
                Write a note before your session — app reveals it after 7 days
              </p>
            </div>
          </div>
          <button
            id="time-capsule-close-btn"
            onClick={onClose}
            className={`p-2 rounded-full hover:opacity-70 transition-all cursor-pointer ${theme.surfaceHover}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 p-1 rounded-2xl bg-neutral-500/10 mb-4 shrink-0 text-xs font-medium">
          <button
            type="button"
            onClick={() => setTab('create')}
            className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === 'create'
                ? 'bg-white dark:bg-neutral-800 shadow-xs font-semibold text-current'
                : `${theme.muted} hover:text-current`
            }`}
          >
            <Send className="w-3.5 h-3.5" />
            <span>Seal Note</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('vault')}
            className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === 'vault'
                ? 'bg-white dark:bg-neutral-800 shadow-xs font-semibold text-current'
                : `${theme.muted} hover:text-current`
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Sealed Vault</span>
            {sealedCapsules.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500/20 text-amber-600 dark:text-amber-300 font-bold">
                {sealedCapsules.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setTab('archive')}
            className={`flex-1 py-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              tab === 'archive'
                ? 'bg-white dark:bg-neutral-800 shadow-xs font-semibold text-current'
                : `${theme.muted} hover:text-current`
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>Reflections</span>
            {answeredCapsules.length > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-neutral-500/20 font-bold">
                {answeredCapsules.length}
              </span>
            )}
          </button>
        </div>

        {/* Tab 1: Seal Note */}
        {tab === 'create' && (
          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {isSuccessSealed ? (
              <div className="p-8 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-center space-y-3 animate-in fade-in">
                <div className="w-12 h-12 rounded-full bg-amber-500/20 text-amber-500 flex items-center justify-center mx-auto text-2xl">
                  ⏳
                </div>
                <h3 className="text-base font-bold text-amber-700 dark:text-amber-300">
                  Note Sealed in Time Capsule!
                </h3>
                <p className={`text-xs ${theme.muted} max-w-xs mx-auto`}>
                  Your message is locked safely in the vault. The app will reveal it after {days} days when you open it.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSeal} className="space-y-4">
                {/* Current session link if active */}
                {currentTask && (
                  <div className={`p-3 rounded-2xl border text-xs flex items-center justify-between ${theme.surface} ${theme.border}`}>
                    <div className="flex items-center gap-2 min-w-0">
                      <Target className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span className="truncate">
                        Current study session: <span className="font-semibold italic">&ldquo;{currentTask}&rdquo;</span>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setNoteText(currentTask)}
                      className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 hover:underline shrink-0 ml-2 cursor-pointer"
                    >
                      Use as note
                    </button>
                  </div>
                )}

                {/* Main Note Textarea */}
                <div>
                  <label htmlFor="time-capsule-text" className={`text-xs font-semibold block mb-1.5 ${theme.muted}`}>
                    What does past-you want to ask your future self?
                  </label>
                  <textarea
                    id="time-capsule-text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="e.g. finish the DSA sheet, complete chapter 4 summary, submit project draft"
                    rows={3}
                    maxLength={240}
                    className={`w-full p-3.5 text-sm rounded-2xl border outline-none transition-all ${theme.surface} ${theme.border} ${theme.text} focus:ring-2 focus:ring-amber-500/40 placeholder:${theme.subtle}`}
                    autoFocus
                  />
                  <div className="flex items-center justify-between text-[11px] opacity-60 mt-1">
                    <span>App will ask: &ldquo;Past you said: {noteText ? `"${noteText}"` : '...'} Did you?&rdquo;</span>
                    <span>{noteText.length}/240</span>
                  </div>
                </div>

                {/* Quick Prompts */}
                <div>
                  <span className={`text-[11px] font-semibold block mb-1.5 ${theme.muted}`}>
                    Quick intention prompts:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'finish the DSA sheet',
                      'master dynamic programming graph patterns',
                      'complete chapter 4 and write notes',
                      'stick to 2 hours of deep focus daily',
                    ].map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => handleQuickPrompt(prompt)}
                        className={`text-[11px] px-2.5 py-1 rounded-xl border transition-all cursor-pointer ${theme.surface} ${theme.surfaceHover} ${theme.border} ${
                          noteText === prompt ? 'border-amber-500 text-amber-500 font-medium' : theme.muted
                        }`}
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Duration Picker */}
                <div>
                  <label className={`text-xs font-semibold block mb-1.5 ${theme.muted}`}>
                    Reveal in:
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { val: 7, label: '7 Days', badge: 'Recommended' },
                      { val: 3, label: '3 Days', badge: 'Quick' },
                      { val: 14, label: '14 Days', badge: 'Bi-weekly' },
                      { val: 30, label: '30 Days', badge: 'Monthly' },
                    ].map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => {
                          setDays(opt.val);
                          playSoftClick(0.12);
                        }}
                        className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                          days === opt.val
                            ? 'bg-amber-500/15 border-amber-500 text-amber-600 dark:text-amber-300 font-semibold shadow-xs'
                            : `${theme.surface} ${theme.border} ${theme.muted} hover:${theme.text}`
                        }`}
                      >
                        <div className="text-xs font-bold">{opt.label}</div>
                        <div className="text-[9px] opacity-75">{opt.badge}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Action Button */}
                <button
                  type="submit"
                  id="time-capsule-submit-seal-btn"
                  disabled={!noteText.trim()}
                  className={`w-full py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer ${
                    noteText.trim()
                      ? 'bg-amber-600 hover:bg-amber-500 text-white dark:bg-amber-500 dark:text-neutral-900'
                      : 'bg-neutral-300 dark:bg-neutral-800 opacity-50 cursor-not-allowed text-neutral-500'
                  }`}
                >
                  <Lock className="w-4 h-4" />
                  <span>Seal in Time Capsule for {days} Days</span>
                </button>
              </form>
            )}
          </div>
        )}

        {/* Tab 2: Sealed Vault */}
        {tab === 'vault' && (
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {sealedCapsules.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-neutral-500/10 flex items-center justify-center mx-auto text-xl opacity-60">
                  🔒
                </div>
                <h4 className="text-sm font-semibold">Your Time Capsule Vault is empty</h4>
                <p className={`text-xs ${theme.muted} max-w-xs mx-auto`}>
                  Write a note to your future self before your session. The app will lock it and reveal it after 7 days!
                </p>
                <button
                  type="button"
                  onClick={() => setTab('create')}
                  className="px-4 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-600 dark:text-amber-300 border border-amber-500/30 text-xs font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Write Note to Future Self</span>
                </button>
              </div>
            ) : (
              sealedCapsules.map((capsule) => (
                <div
                  key={capsule.id}
                  className={`p-4 rounded-2xl border transition-all ${theme.surface} ${theme.border} space-y-2.5`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 rounded-lg bg-amber-500/15 text-amber-500">
                        <Lock className="w-3.5 h-3.5" />
                      </span>
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                          {formatRemainingTime(capsule.unlockAt)}
                        </span>
                        <div className={`text-[10px] ${theme.muted}`}>
                          Sealed on {new Date(capsule.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    {/* Delete Capsule */}
                    <button
                      type="button"
                      onClick={() => onDeleteCapsule(capsule.id)}
                      className={`p-1.5 rounded-lg hover:text-red-500 cursor-pointer ${theme.surfaceHover} ${theme.muted}`}
                      title="Discard capsule"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Note Quote */}
                  <div className="p-3 rounded-xl bg-amber-500/5 dark:bg-amber-950/20 border border-amber-500/20 font-serif italic text-sm">
                    &ldquo;Past you said: <span className="font-semibold text-amber-600 dark:text-amber-300 not-italic">{capsule.note}</span>. Did you?&rdquo;
                  </div>

                  {/* Testing / Simulator Action */}
                  <div className="flex items-center justify-between pt-1 text-xs">
                    <span className={`text-[10px] ${theme.muted}`}>
                      Opens automatically when due
                    </span>
                    <button
                      type="button"
                      id={`capsule-test-reveal-${capsule.id}`}
                      onClick={() => onSimulateUnlock(capsule.id)}
                      className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-600 dark:text-amber-300 text-[11px] font-semibold transition-all cursor-pointer"
                      title="Simulate 7 days elapsed to test the reveal prompt immediately"
                    >
                      <Zap className="w-3 h-3 text-amber-500" />
                      <span>Simulate 7 Days (Unlock Now)</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 3: Past Reflections */}
        {tab === 'archive' && (
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {answeredCapsules.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-neutral-500/10 flex items-center justify-center mx-auto text-xl opacity-60">
                  📜
                </div>
                <h4 className="text-sm font-semibold">No past reflections yet</h4>
                <p className={`text-xs ${theme.muted} max-w-xs mx-auto`}>
                  When your 7-day capsules unlock, your reflections and achievements will be archived here!
                </p>
              </div>
            ) : (
              answeredCapsules.map((capsule) => (
                <div
                  key={capsule.id}
                  className={`p-4 rounded-2xl border ${theme.surface} ${theme.border} space-y-2`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className={`text-[10px] ${theme.muted}`}>
                      {new Date(capsule.createdAt).toLocaleDateString()} &rarr;{' '}
                      {capsule.answeredAt ? new Date(capsule.answeredAt).toLocaleDateString() : 'Answered'}
                    </span>
                    {capsule.answer === 'completed' && (
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Achieved 🎉</span>
                      </span>
                    )}
                    {capsule.answer === 'in_progress' && (
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-500/15 px-2 py-0.5 rounded-full">
                        <RotateCcw className="w-3 h-3" />
                        <span>In Progress 🔄</span>
                      </span>
                    )}
                    {capsule.answer === 'missed' && (
                      <span className="flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded-full">
                        <HeartHandshake className="w-3 h-3" />
                        <span>Reflected ⏳</span>
                      </span>
                    )}
                  </div>

                  <div className="font-serif text-sm">
                    &ldquo;{capsule.note}&rdquo;
                  </div>

                  {capsule.reflection && (
                    <div className={`p-2.5 rounded-xl bg-black/5 dark:bg-white/5 text-xs italic ${theme.muted}`}>
                      Reflection: &ldquo;{capsule.reflection}&rdquo;
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
