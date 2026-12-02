import React, { useState } from 'react';
import { Palette, X, Check, Sun, Moon, Clock, Sparkles } from 'lucide-react';
import { ThemeId } from '../types';
import { THEMES, ThemeConfig, TIMER_THEMES, TimerThemeConfig } from '../utils/theme';

interface ThemePacksModalProps {
  currentTheme: ThemeId;
  onSelectTheme: (theme: ThemeId) => void;
  currentTimerTheme?: ThemeId;
  onSelectTimerTheme?: (theme: ThemeId) => void;
  initialTab?: 'app' | 'timer';
  onClose: () => void;
  activeThemeConfig: ThemeConfig;
}

type FilterCategory = 'all' | 'bright' | 'dark';
type ModalTab = 'app' | 'timer';

export const ThemePacksModal: React.FC<ThemePacksModalProps> = ({
  currentTheme,
  onSelectTheme,
  currentTimerTheme,
  onSelectTimerTheme,
  initialTab = 'app',
  onClose,
  activeThemeConfig,
}) => {
  const [activeTab, setActiveTab] = useState<ModalTab>(initialTab);
  const [filter, setFilter] = useState<FilterCategory>('all');

  const selectedTimerThemeKey = currentTimerTheme || currentTheme || 'minimal-dark';

  // All available theme IDs
  const allThemeList: ThemeId[] = [
    // Requested special themes
    'coffee',
    'greenery',
    'cosmic-black',
    // Requested bright themes
    'morning-glow',
    'matcha',
    'nordic-sky',
    'lavender',
    'cherry-blossom',
    'sand',
    'mono',
    'library',
    // Classic dark themes
    'minimal-dark',
    'forest',
    'ocean',
  ];

  const filteredThemes = allThemeList.filter((id) => {
    const t = THEMES[id];
    if (filter === 'bright') return t.category === 'bright';
    if (filter === 'dark') return t.category === 'dark';
    return true;
  });

  const brightCount = allThemeList.filter((id) => THEMES[id].category === 'bright').length;
  const darkCount = allThemeList.filter((id) => THEMES[id].category === 'dark').length;

  return (
    <div
      id="theme-packs-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div
        id="theme-packs-modal-panel"
        className={`w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl p-5 sm:p-6 shadow-2xl border transition-all ${activeThemeConfig.bg} ${activeThemeConfig.text} ${activeThemeConfig.border}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-inherit/40 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className={`p-2 rounded-xl ${activeThemeConfig.surface}`}>
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-tight">Visual Themes & Atmosphere</h2>
              <p className={`text-xs ${activeThemeConfig.muted}`}>
                Customize app background moods and dedicated mechanical timer cards
              </p>
            </div>
          </div>
          <button
            id="theme-modal-close-btn"
            onClick={onClose}
            className={`p-2 rounded-full hover:opacity-70 transition-all cursor-pointer ${activeThemeConfig.surfaceHover}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Primary Tabs: App Atmosphere vs Timer & Floating Clock */}
        <div className="flex items-center gap-2 pt-3 pb-2 shrink-0 border-b border-inherit/20">
          <button
            id="tab-app-theme"
            onClick={() => setActiveTab('app')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'app'
                ? `${activeThemeConfig.surface} ${activeThemeConfig.text} shadow-xs border ${activeThemeConfig.border}`
                : `${activeThemeConfig.muted} hover:${activeThemeConfig.text} opacity-70 hover:opacity-100`
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>App Atmosphere ({THEMES[currentTheme]?.name || 'Theme'})</span>
          </button>

          <button
            id="tab-timer-theme"
            onClick={() => setActiveTab('timer')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'timer'
                ? `${activeThemeConfig.surface} ${activeThemeConfig.text} shadow-xs border ${activeThemeConfig.border}`
                : `${activeThemeConfig.muted} hover:${activeThemeConfig.text} opacity-70 hover:opacity-100`
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span>Timer & Floating Clock</span>
            <span className="hidden sm:inline text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-500 font-bold uppercase tracking-wider">
              Connected
            </span>
          </button>
        </div>

        {/* Tab Subtitle / Context Banner */}
        <div className="py-2 shrink-0 flex items-center justify-between text-[11px]">
          {activeTab === 'app' ? (
            <span className={activeThemeConfig.muted}>
              Changes whole app background, sidebars, dials, and atmospheric colors
            </span>
          ) : (
            <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Directly synchronizes the 3D Retro Flip Clock & the Floating Timer Window</span>
            </div>
          )}
        </div>

        {/* Category Filter Pills (All / Bright / Dark) */}
        <div className="flex items-center gap-1.5 pb-2.5 shrink-0">
          <button
            onClick={() => setFilter('all')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              filter === 'all'
                ? `${activeThemeConfig.surface} ${activeThemeConfig.text} border ${activeThemeConfig.border}`
                : `${activeThemeConfig.muted} hover:${activeThemeConfig.text}`
            }`}
          >
            All ({allThemeList.length})
          </button>

          <button
            onClick={() => setFilter('bright')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${
              filter === 'bright'
                ? `${activeThemeConfig.surface} ${activeThemeConfig.text} border ${activeThemeConfig.border}`
                : `${activeThemeConfig.muted} hover:${activeThemeConfig.text}`
            }`}
          >
            <Sun className="w-3 h-3 text-amber-500" />
            <span>Bright ({brightCount})</span>
          </button>

          <button
            onClick={() => setFilter('dark')}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${
              filter === 'dark'
                ? `${activeThemeConfig.surface} ${activeThemeConfig.text} border ${activeThemeConfig.border}`
                : `${activeThemeConfig.muted} hover:${activeThemeConfig.text}`
            }`}
          >
            <Moon className="w-3 h-3 text-indigo-400" />
            <span>Dark ({darkCount})</span>
          </button>
        </div>

        {/* ------------------------------------------- */}
        {/* VIEW 1: APP BACKGROUND & ATMOSPHERE THEMES  */}
        {/* ------------------------------------------- */}
        {activeTab === 'app' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto pr-1 flex-1 min-h-0 py-1">
            {filteredThemes.map((id) => {
              const t = THEMES[id];
              const isSelected = currentTheme === id || (id === 'minimal-dark' && currentTheme === 'charcoal');

              return (
                <button
                  key={id}
                  id={`theme-pack-btn-${id}`}
                  onClick={() => onSelectTheme(id)}
                  className={`flex flex-col text-left p-4 rounded-2xl border transition-all duration-200 cursor-pointer relative group ${
                    isSelected
                      ? `ring-2 ring-current shadow-md ${t.surface} ${t.border}`
                      : `hover:scale-[1.01] ${t.surface}/60 ${t.border} opacity-85 hover:opacity-100`
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <div className="flex items-center gap-2 truncate">
                      <span className={`text-sm font-semibold tracking-tight ${t.text} truncate`}>
                        {t.name}
                      </span>
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded-md font-medium uppercase tracking-wider ${
                          t.category === 'bright'
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                            : 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400'
                        }`}
                      >
                        {t.category === 'bright' ? 'Light' : 'Dark'}
                      </span>
                    </div>

                    {isSelected ? (
                      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500 text-white shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    ) : (
                      <span className="w-3.5 h-3.5 rounded-full border border-current opacity-25 group-hover:opacity-60 shrink-0" />
                    )}
                  </div>

                  <p className={`text-[11px] mb-3 leading-relaxed ${t.muted} line-clamp-2`}>
                    {t.mood}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-inherit/30 w-full mt-auto">
                    <div className="flex items-center gap-1.5">
                      <div
                        className="w-4 h-4 rounded-full border border-black/20 shadow-xs"
                        style={{ backgroundColor: t.swatches.bg }}
                        title={`Background: ${t.swatches.bg}`}
                      />
                      <div
                        className="w-4 h-4 rounded-full border border-black/20 shadow-xs"
                        style={{ backgroundColor: t.swatches.circle }}
                        title={`Ring: ${t.swatches.circle}`}
                      />
                      <div
                        className="w-4 h-4 rounded-full border border-black/20 shadow-xs"
                        style={{ backgroundColor: t.swatches.accent }}
                        title={`Accent: ${t.swatches.accent}`}
                      />
                    </div>
                    <span className={`text-[10px] ${t.subtle}`}>
                      {t.category === 'dark' ? 'Dark mode' : 'Light mode'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* ------------------------------------------- */}
        {/* VIEW 2: DEDICATED TIMER & FLOATING CLOCK THEMES */}
        {/* ------------------------------------------- */}
        {activeTab === 'timer' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto pr-1 flex-1 min-h-0 py-1">
            {filteredThemes.map((id) => {
              const timerConfig: TimerThemeConfig = TIMER_THEMES[id];
              const isSelected = selectedTimerThemeKey === id;

              return (
                <button
                  key={id}
                  id={`timer-theme-btn-${id}`}
                  onClick={() => {
                    if (onSelectTimerTheme) onSelectTimerTheme(id);
                  }}
                  className={`flex flex-col text-left p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer relative group ${
                    isSelected
                      ? `ring-2 ring-emerald-500 shadow-md ${activeThemeConfig.surface} ${activeThemeConfig.border}`
                      : `hover:scale-[1.01] ${activeThemeConfig.surface}/50 ${activeThemeConfig.border} opacity-85 hover:opacity-100`
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold tracking-tight">
                        {timerConfig.name}
                      </span>
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded-md font-medium uppercase tracking-wider ${
                          timerConfig.isLight
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                            : 'bg-neutral-500/20 text-neutral-300'
                        }`}
                      >
                        {timerConfig.isLight ? 'Light Cards' : 'Dark Cards'}
                      </span>
                    </div>

                    {isSelected ? (
                      <span className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500 text-white shrink-0">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    ) : (
                      <span className="w-3.5 h-3.5 rounded-full border border-current opacity-25 group-hover:opacity-60 shrink-0" />
                    )}
                  </div>

                  {/* Live Flip Card Mini Preview */}
                  <div
                    style={{ backgroundColor: timerConfig.windowBg }}
                    className={`w-full p-2.5 rounded-xl border ${timerConfig.windowBorder} flex items-center justify-center gap-2 mb-2 shadow-inner`}
                  >
                    {/* Mini Card 1 */}
                    <div
                      style={{ backgroundColor: timerConfig.cardFrameBg }}
                      className={`w-14 h-10 rounded-md border ${timerConfig.cardBorder} relative overflow-hidden flex flex-col items-center justify-center shadow-xs`}
                    >
                      <div className={`w-full h-1/2 bg-gradient-to-b ${timerConfig.cardTopGradient} border-b border-black/40`} />
                      <div className={`w-full h-1/2 bg-gradient-to-b ${timerConfig.cardBottomGradient}`} />
                      <span
                        style={{ color: timerConfig.digitColor }}
                        className="absolute inset-0 flex items-center justify-center font-['Oswald',sans-serif] font-bold text-lg leading-none"
                      >
                        25
                      </span>
                      <div
                        style={{ backgroundColor: timerConfig.seamColor }}
                        className="absolute top-1/2 inset-x-0 -translate-y-1/2 h-[1px]"
                      />
                    </div>

                    {/* Mini Colon */}
                    <span style={{ color: timerConfig.digitColor }} className="font-bold text-xs opacity-70">
                      :
                    </span>

                    {/* Mini Card 2 */}
                    <div
                      style={{ backgroundColor: timerConfig.cardFrameBg }}
                      className={`w-14 h-10 rounded-md border ${timerConfig.cardBorder} relative overflow-hidden flex flex-col items-center justify-center shadow-xs`}
                    >
                      <div className={`w-full h-1/2 bg-gradient-to-b ${timerConfig.cardTopGradient} border-b border-black/40`} />
                      <div className={`w-full h-1/2 bg-gradient-to-b ${timerConfig.cardBottomGradient}`} />
                      <span
                        style={{ color: timerConfig.digitColor }}
                        className="absolute inset-0 flex items-center justify-center font-['Oswald',sans-serif] font-bold text-lg leading-none"
                      >
                        00
                      </span>
                      <div
                        style={{ backgroundColor: timerConfig.seamColor }}
                        className="absolute top-1/2 inset-x-0 -translate-y-1/2 h-[1px]"
                      />
                    </div>
                  </div>

                  {/* Swatches Footer */}
                  <div className="flex items-center justify-between pt-1 text-[10px] opacity-75">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono">Card:</span>
                      <div
                        className="w-3.5 h-3.5 rounded-full border border-black/20"
                        style={{ backgroundColor: timerConfig.swatches.card }}
                        title="Card Frame"
                      />
                      <span className="text-[10px] font-mono ml-1">Digit:</span>
                      <div
                        className="w-3.5 h-3.5 rounded-full border border-black/20"
                        style={{ backgroundColor: timerConfig.swatches.digit }}
                        title="Digit Color"
                      />
                    </div>
                    <span className="text-emerald-500 font-medium">Syncs with Floating</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Footer */}
        <div className="pt-3 border-t border-inherit/30 flex items-center justify-between shrink-0 text-xs">
          <span className={activeThemeConfig.muted}>
            {activeTab === 'timer'
              ? `Active Timer Theme: ${TIMER_THEMES[selectedTimerThemeKey]?.name}`
              : `Active App Theme: ${THEMES[currentTheme]?.name}`}
          </span>
          <button
            id="theme-packs-done-btn"
            onClick={onClose}
            className={`px-5 py-2 rounded-xl font-semibold border transition-all cursor-pointer ${activeThemeConfig.surface} ${activeThemeConfig.border} ${activeThemeConfig.surfaceHover}`}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
