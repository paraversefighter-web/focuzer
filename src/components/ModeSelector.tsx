import React from 'react';
import { TimerMode } from '../types';
import { ThemeConfig } from '../utils/theme';

interface ModeSelectorProps {
  currentMode: TimerMode;
  onSelectMode: (mode: TimerMode) => void;
  theme: ThemeConfig;
  isRunning: boolean;
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({
  currentMode,
  onSelectMode,
  theme,
}) => {
  const modes: { id: TimerMode; label: string; short: string }[] = [
    { id: 'focus', label: 'Deep Focus', short: 'Focus' },
    { id: 'shortBreak', label: 'Short Break', short: 'Short' },
    { id: 'longBreak', label: 'Long Break', short: 'Long' },
  ];

  return (
    <div
      id="timer-mode-selector"
      className={`inline-flex items-center p-1 rounded-full border transition-all duration-300 ${theme.surface} ${theme.border}`}
    >
      {modes.map((mode) => {
        const isActive = currentMode === mode.id;
        return (
          <button
            key={mode.id}
            id={`mode-btn-${mode.id}`}
            onClick={() => onSelectMode(mode.id)}
            className={`relative px-4 sm:px-5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer ${
              isActive
                ? `${theme.buttonPrimary} ${theme.buttonPrimaryText} shadow-sm`
                : `${theme.muted} hover:${theme.text} hover:opacity-100`
            }`}
          >
            <span className="relative z-10">{mode.label}</span>
          </button>
        );
      })}
    </div>
  );
};
