import React from 'react';
import { Sparkles, Sun, Compass, ArrowRight, X, Info, Zap } from 'lucide-react';
import { SmartSuggestion } from '../types';
import { ThemeConfig } from '../utils/theme';

interface SmartSuggestionBannerProps {
  suggestion: SmartSuggestion | null;
  onApply: (durationMinutes: number) => void;
  onDismiss: (suggestionId: string) => void;
  onOpenHabitsInspector: () => void;
  theme: ThemeConfig;
}

export const SmartSuggestionBanner: React.FC<SmartSuggestionBannerProps> = ({
  suggestion,
  onApply,
  onDismiss,
  onOpenHabitsInspector,
  theme,
}) => {
  if (!suggestion) return null;

  const isAdaptive = suggestion.type === 'adaptive_momentum';
  const isLevelUp = suggestion.type === 'momentum_level_up';
  const isMorning = suggestion.timeOfDay === 'morning';

  return (
    <div
      id="smart-suggestion-banner"
      className={`w-full max-w-lg mx-auto mb-6 px-4 py-3.5 rounded-2xl border transition-all duration-300 shadow-xs backdrop-blur-xs ${
        isAdaptive
          ? 'bg-[#B89B72]/15 border-[#B89B72]/30'
          : 'bg-[#7D8471]/10 border-[#7D8471]/25'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        {/* Leading Icon & Text */}
        <div className="flex items-start gap-3 min-w-0">
          <div
            className={`p-1.5 rounded-xl shrink-0 mt-0.5 ${
              isAdaptive
                ? 'bg-[#B89B72]/25 text-[#4A4E44]'
                : 'bg-[#7D8471]/20 text-[#4A4E44]'
            }`}
          >
            {isAdaptive ? (
              <Compass className="w-4 h-4 text-[#4A4E44]" />
            ) : isLevelUp ? (
              <Zap className="w-4 h-4 text-[#7D8471]" />
            ) : isMorning ? (
              <Sun className="w-4 h-4 text-[#7D8471]" />
            ) : (
              <Sparkles className="w-4 h-4 text-[#7D8471]" />
            )}
          </div>

          <div className="min-w-0">
            {/* Badge & Subtitle */}
            <div className="flex items-center gap-2 mb-0.5">
              <span
                className={`text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${
                  isAdaptive
                    ? 'bg-[#B89B72]/30 text-[#4A4E44]'
                    : 'bg-[#7D8471]/20 text-[#4A4E44]'
                }`}
              >
                {suggestion.badge}
              </span>
              <span className="text-[10px] font-medium tracking-wide uppercase opacity-50">
                {suggestion.subtitle}
              </span>
            </div>

            {/* Title & Body */}
            <h4 className="text-xs sm:text-sm font-semibold tracking-tight leading-snug">
              {suggestion.title}
            </h4>
            <p className="mt-1 text-xs opacity-80 font-serif italic leading-relaxed">
              {suggestion.description}
            </p>
          </div>
        </div>

        {/* Dismiss Button */}
        <button
          id="smart-suggestion-dismiss-btn"
          onClick={() => onDismiss(suggestion.id)}
          title="Dismiss suggestion"
          className="p-1 rounded-full opacity-40 hover:opacity-100 transition-opacity cursor-pointer shrink-0"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Action Footer */}
      <div className="mt-3 pt-2.5 border-t border-inherit/40 flex items-center justify-between gap-3 text-xs">
        <button
          id="smart-suggestion-insights-btn"
          onClick={onOpenHabitsInspector}
          className="flex items-center gap-1.5 opacity-60 hover:opacity-100 transition-opacity cursor-pointer text-[11px]"
        >
          <Info className="w-3 h-3 text-[#7D8471]" />
          <span>Why this was suggested</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            id="smart-suggestion-dismiss-text-btn"
            onClick={() => onDismiss(suggestion.id)}
            className="px-2.5 py-1 rounded-full text-[11px] opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
          >
            Keep {suggestion.previousMinutes ? `${suggestion.previousMinutes}m` : 'current'}
          </button>

          <button
            id="smart-suggestion-apply-btn"
            onClick={() => onApply(suggestion.suggestedMinutes)}
            className={`px-3.5 py-1 rounded-full font-semibold text-[11px] uppercase tracking-wider flex items-center gap-1 shadow-xs transition-all cursor-pointer active:scale-95 ${
              isAdaptive
                ? 'bg-[#B89B72] hover:bg-[#A58860] text-[#FAF8F5]'
                : 'bg-[#7D8471] hover:bg-[#6D7462] text-[#F9F7F2]'
            }`}
          >
            <span>{suggestion.actionText}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
