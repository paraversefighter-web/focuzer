import React from 'react';
import { Users, Play, X, Sparkles } from 'lucide-react';
import { ThemeConfig } from '../utils/theme';

interface SimultaneousFocusPromptModalProps {
  initiatorName: string;
  durationMinutes: number;
  onAccept: (durationMinutes: number) => void;
  onDecline: () => void;
  theme: ThemeConfig;
}

export const SimultaneousFocusPromptModal: React.FC<SimultaneousFocusPromptModalProps> = ({
  initiatorName,
  durationMinutes,
  onAccept,
  onDecline,
  theme,
}) => {
  return (
    <div
      id="simultaneous-focus-prompt-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        id="simultaneous-focus-prompt-content"
        className={`w-full max-w-sm p-6 rounded-3xl border shadow-2xl text-center space-y-4 animate-in zoom-in-95 duration-200 ${theme.surface} ${theme.border} ${theme.text}`}
      >
        <div className="w-12 h-12 rounded-2xl bg-[#7D8471]/20 text-[#7D8471] flex items-center justify-center mx-auto">
          <Users className="w-6 h-6 animate-pulse" />
        </div>

        <div className="space-y-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7D8471]">
            Co-Focus Invitation
          </span>
          <h3 className="text-base font-semibold">
            {initiatorName} started a session!
          </h3>
          <p className="text-xs opacity-75">
            Would you like to sync your timer for a simultaneous <strong>{durationMinutes}-minute</strong> focus session?
          </p>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            onClick={onDecline}
            className={`flex-1 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${theme.border} ${theme.surfaceHover} ${theme.muted} hover:${theme.text}`}
          >
            Maybe Later
          </button>
          <button
            onClick={() => onAccept(durationMinutes)}
            className="flex-1 py-2.5 rounded-xl bg-[#7D8471] text-white text-xs font-semibold hover:bg-[#6e7463] cursor-pointer shadow-sm transition-all flex items-center justify-center gap-1.5"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Join Now</span>
          </button>
        </div>
      </div>
    </div>
  );
};
