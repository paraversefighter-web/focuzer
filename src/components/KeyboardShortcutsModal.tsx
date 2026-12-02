import React from 'react';
import { X, Command } from 'lucide-react';
import { ThemeConfig } from '../utils/theme';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: ThemeConfig;
}

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({
  isOpen,
  onClose,
  theme,
}) => {
  if (!isOpen) return null;

  const shortcuts = [
    { key: 'Space', desc: 'Start or Pause the timer / stopwatch' },
    { key: 'T', desc: 'Switch to Pomodoro Focus Timer' },
    { key: 'W', desc: 'Switch to Stopwatch' },
    { key: 'L', desc: 'Switch to Study Alarms' },
    { key: 'R', desc: 'Reset current timer' },
    { key: 'S', desc: 'Skip to next session / break' },
    { key: 'P', desc: 'Detach independent window (move to 2nd screen)' },
    { key: 'Z', desc: 'Toggle Zen Mode (minimal focus view)' },
    { key: 'F', desc: 'Toggle Fullscreen' },
    { key: 'M', desc: 'Toggle / Mute ambient sound' },
    { key: 'C', desc: 'Time Capsule: Note to future self (7-day vault)' },
    { key: 'H', desc: 'Past tasks & study notes history (exact date & time)' },
    { key: 'D', desc: 'Focus DNA: 30-day neural fingerprint & pattern' },
    { key: 'A', desc: 'AI Session Debrief & weekly work summary' },
    { key: '?', desc: 'Show this shortcuts guide' },
    { key: 'Esc', desc: 'Close dialogs or exit Zen Mode' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div
        id="study-shortcuts-modal"
        className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl transition-all ${theme.bg} ${theme.border}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-inherit">
          <div className="flex items-center gap-2">
            <Command className={`w-5 h-5 ${theme.text}`} />
            <h3 className={`text-base font-semibold ${theme.text}`}>Keyboard Shortcuts</h3>
          </div>
          <button
            id="close-shortcuts-modal-btn"
            onClick={onClose}
            className={`p-1 rounded-full ${theme.surfaceHover} ${theme.muted} hover:${theme.text} cursor-pointer`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Shortcuts List */}
        <div className="space-y-2.5">
          {shortcuts.map((sc, i) => (
            <div
              key={i}
              className={`flex items-center justify-between p-2.5 rounded-xl border text-xs ${theme.surface} ${theme.border}`}
            >
              <span className={theme.text}>{sc.desc}</span>
              <kbd
                className={`font-mono-numbers px-2.5 py-1 rounded-md border font-semibold text-[11px] shadow-xs ${theme.badge} ${theme.border}`}
              >
                {sc.key}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
