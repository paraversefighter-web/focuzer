import React from 'react';
import { X, Volume2, Moon, Sliders, Play, RotateCcw, Clock } from 'lucide-react';
import { TimerSettings, ThemeId } from '../types';
import { THEMES, ThemeConfig, TIMER_THEMES } from '../utils/theme';
import { playChime } from '../utils/audio';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: TimerSettings;
  onSave: (newSettings: TimerSettings) => void;
  onResetDefaults: () => void;
  theme: ThemeConfig;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSave,
  onResetDefaults,
  theme,
}) => {
  if (!isOpen) return null;

  const handleChange = <K extends keyof TimerSettings>(key: K, value: TimerSettings[K]) => {
    onSave({
      ...settings,
      [key]: value,
    });
  };

  const handleTestChime = () => {
    playChime(settings.chimeVolume);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
      <div
        id="study-settings-modal"
        className={`w-full max-w-lg p-6 sm:p-7 rounded-3xl border shadow-2xl transition-all ${theme.bg} ${theme.border} max-h-[90vh] overflow-y-auto`}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-inherit">
          <div className="flex items-center gap-2">
            <Sliders className={`w-5 h-5 ${theme.text}`} />
            <h2 className={`text-base sm:text-lg font-semibold ${theme.text}`}>Timer Settings</h2>
          </div>
          <button
            id="close-settings-btn"
            onClick={onClose}
            className={`p-1.5 rounded-full ${theme.surfaceHover} ${theme.muted} hover:${theme.text} cursor-pointer`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6 text-xs sm:text-sm">
          {/* Section: Time Durations (Minutes) */}
          <div>
            <h3 className={`text-xs font-semibold uppercase tracking-wider mb-3 ${theme.muted}`}>
              Durations (Minutes)
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {/* Focus */}
              <div className={`p-3 rounded-2xl border ${theme.surface} ${theme.border}`}>
                <label className={`block text-[11px] font-medium mb-1.5 ${theme.muted}`}>
                  Deep Focus
                </label>
                <div className="flex items-center gap-1">
                  <input
                    id="settings-focus-duration-input"
                    type="number"
                    min="1"
                    max="1440"
                    value={settings.focusDuration}
                    onChange={(e) => handleChange('focusDuration', Math.max(1, parseInt(e.target.value) || 25))}
                    className={`w-full text-base sm:text-lg font-mono-numbers font-semibold bg-transparent outline-none ${theme.text}`}
                  />
                  <span className={`text-[11px] ${theme.subtle}`}>min</span>
                </div>
              </div>

              {/* Short Break */}
              <div className={`p-3 rounded-2xl border ${theme.surface} ${theme.border}`}>
                <label className={`block text-[11px] font-medium mb-1.5 ${theme.muted}`}>
                  Short Break
                </label>
                <div className="flex items-center gap-1">
                  <input
                    id="settings-short-break-input"
                    type="number"
                    min="1"
                    max="60"
                    value={settings.shortBreakDuration}
                    onChange={(e) => handleChange('shortBreakDuration', Math.max(1, parseInt(e.target.value) || 5))}
                    className={`w-full text-base sm:text-lg font-mono-numbers font-semibold bg-transparent outline-none ${theme.text}`}
                  />
                  <span className={`text-[11px] ${theme.subtle}`}>min</span>
                </div>
              </div>

              {/* Long Break */}
              <div className={`p-3 rounded-2xl border ${theme.surface} ${theme.border}`}>
                <label className={`block text-[11px] font-medium mb-1.5 ${theme.muted}`}>
                  Long Break
                </label>
                <div className="flex items-center gap-1">
                  <input
                    id="settings-long-break-input"
                    type="number"
                    min="1"
                    max="90"
                    value={settings.longBreakDuration}
                    onChange={(e) => handleChange('longBreakDuration', Math.max(1, parseInt(e.target.value) || 15))}
                    className={`w-full text-base sm:text-lg font-mono-numbers font-semibold bg-transparent outline-none ${theme.text}`}
                  />
                  <span className={`text-[11px] ${theme.subtle}`}>min</span>
                </div>
              </div>
            </div>

            {/* Long Break Interval */}
            <div className={`mt-3 p-3 rounded-2xl border flex items-center justify-between ${theme.surface} ${theme.border}`}>
              <div>
                <span className={`font-medium ${theme.text}`}>Long Break Interval</span>
                <p className={`text-[11px] ${theme.muted}`}>Trigger long break every N focus cycles</p>
              </div>
              <div className="flex items-center gap-1">
                <input
                  id="settings-long-break-interval-input"
                  type="number"
                  min="1"
                  max="12"
                  value={settings.longBreakInterval}
                  onChange={(e) => handleChange('longBreakInterval', Math.max(1, parseInt(e.target.value) || 4))}
                  className={`w-12 text-center text-sm font-mono-numbers font-semibold p-1 rounded-lg border ${theme.border} ${theme.text}`}
                />
              </div>
            </div>
          </div>

          {/* Section: Automation */}
          <div>
            <h3 className={`text-xs font-semibold uppercase tracking-wider mb-3 ${theme.muted}`}>
              Automation & Smart Adaptation
            </h3>
            <div className={`p-4 rounded-2xl border space-y-3 ${theme.surface} ${theme.border}`}>
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className={`font-medium ${theme.text}`}>Smart Habit Suggestions</span>
                  <p className={`text-[11px] ${theme.muted}`}>Learn your morning/afternoon focus routines and suggest intervals</p>
                </div>
                <input
                  id="settings-smart-suggestions-checkbox"
                  type="checkbox"
                  checked={settings.smartSuggestionsEnabled}
                  onChange={(e) => handleChange('smartSuggestionsEnabled', e.target.checked)}
                  className="w-4 h-4 rounded cursor-pointer accent-[#7D8471]"
                />
              </label>

              <div className="h-px bg-inherit opacity-40" />

              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className={`font-medium ${theme.text}`}>Adaptive Pomodoro</span>
                  <p className={`text-[11px] ${theme.muted}`}>Suggest shorter 15-min intervals when struggling to finish 25 min</p>
                </div>
                <input
                  id="settings-adaptive-pomodoro-checkbox"
                  type="checkbox"
                  checked={settings.adaptivePomodoroEnabled}
                  onChange={(e) => handleChange('adaptivePomodoroEnabled', e.target.checked)}
                  className="w-4 h-4 rounded cursor-pointer accent-[#7D8471]"
                />
              </label>

              <div className="h-px bg-inherit opacity-40" />

              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className={`font-medium ${theme.text}`}>Auto-Apply Morning Routine</span>
                  <p className={`text-[11px] ${theme.muted}`}>Automatically set learned morning duration upon arrival</p>
                </div>
                <input
                  id="settings-autoapply-morning-checkbox"
                  type="checkbox"
                  checked={settings.autoApplySmartHabit}
                  onChange={(e) => handleChange('autoApplySmartHabit', e.target.checked)}
                  className="w-4 h-4 rounded cursor-pointer accent-[#7D8471]"
                />
              </label>

              <div className="h-px bg-inherit opacity-40" />

              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className={`font-medium ${theme.text}`}>Auto-start Breaks</span>
                  <p className={`text-[11px] ${theme.muted}`}>Start break timer automatically when focus ends</p>
                </div>
                <input
                  id="settings-autostart-breaks-checkbox"
                  type="checkbox"
                  checked={settings.autoStartBreaks}
                  onChange={(e) => handleChange('autoStartBreaks', e.target.checked)}
                  className="w-4 h-4 rounded cursor-pointer accent-[#7D8471]"
                />
              </label>

              <div className="h-px bg-inherit opacity-40" />

              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className={`font-medium ${theme.text}`}>Auto-start Focus</span>
                  <p className={`text-[11px] ${theme.muted}`}>Start focus timer automatically when break ends</p>
                </div>
                <input
                  id="settings-autostart-focus-checkbox"
                  type="checkbox"
                  checked={settings.autoStartFocus}
                  onChange={(e) => handleChange('autoStartFocus', e.target.checked)}
                  className="w-4 h-4 rounded cursor-pointer accent-[#7D8471]"
                />
              </label>

              <div className="h-px bg-inherit opacity-40" />

              {/* Breathing Cue Setting */}
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className={`font-medium ${theme.text}`}>Mindful Breathing Cue (3s)</span>
                  <p className={`text-[11px] ${theme.muted}`}>
                    Calm 3-second breathing animation when starting focus to settle your mind
                  </p>
                </div>
                <input
                  id="settings-breathing-cue-checkbox"
                  type="checkbox"
                  checked={settings.breathingCueEnabled}
                  onChange={(e) => handleChange('breathingCueEnabled', e.target.checked)}
                  className="w-4 h-4 rounded cursor-pointer accent-[#7D8471]"
                />
              </label>

              <div className="h-px bg-inherit opacity-40" />

              {/* Pre-Session Ritual Checklist Setting */}
              <label className="flex items-center justify-between cursor-pointer">
                <div>
                  <span className={`font-medium ${theme.text}`}>Pre-Session Focus Ritual</span>
                  <p className={`text-[11px] ${theme.muted}`}>
                    Quick 3-item ritual popup (phone down, water ready, tabs closed) before starting focus
                  </p>
                </div>
                <input
                  id="settings-pre-session-ritual-checkbox"
                  type="checkbox"
                  checked={settings.preSessionRitualEnabled ?? true}
                  onChange={(e) => handleChange('preSessionRitualEnabled', e.target.checked)}
                  className="w-4 h-4 rounded cursor-pointer accent-[#7D8471]"
                />
              </label>
            </div>
          </div>

          {/* Section: Clock Display & Animation */}
          <div>
            <h3 className={`text-xs font-semibold uppercase tracking-wider mb-3 ${theme.muted}`}>
              Clock Display & Animation
            </h3>
            <div className={`p-4 rounded-2xl border space-y-3.5 ${theme.surface} ${theme.border}`}>
              <div>
                <label className={`block text-[11px] font-medium mb-2 ${theme.muted}`}>
                  Timer Visual Interface
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    id="settings-clock-style-flip"
                    onClick={() => handleChange('clockStyle', 'flip')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      settings.clockStyle === 'flip' || !settings.clockStyle
                        ? `ring-2 ring-current font-semibold ${theme.text} ${theme.border}`
                        : `${theme.muted} hover:${theme.text} border-transparent bg-black/5 dark:bg-white/5`
                    }`}
                  >
                    <div className="text-xs font-bold">Retro Flip Clock</div>
                    <div className={`text-[10px] mt-0.5 ${theme.subtle}`}>3D split-flap mechanical flip</div>
                  </button>
                  <button
                    type="button"
                    id="settings-clock-style-ring"
                    onClick={() => handleChange('clockStyle', 'ring')}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      settings.clockStyle === 'ring'
                        ? `ring-2 ring-current font-semibold ${theme.text} ${theme.border}`
                        : `${theme.muted} hover:${theme.text} border-transparent bg-black/5 dark:bg-white/5`
                    }`}
                  >
                    <div className="text-xs font-bold">Minimal Circular Ring</div>
                    <div className={`text-[10px] mt-0.5 ${theme.subtle}`}>Smooth radial progress gauge</div>
                  </button>
                </div>
              </div>

              {/* Mechanical Flip Sound */}
              <label className="flex items-center justify-between cursor-pointer pt-2 border-t border-inherit/40">
                <div>
                  <span className={`block font-medium ${theme.text}`}>Mechanical Flip Audio</span>
                  <span className={`block text-[11px] ${theme.subtle}`}>
                    Tactile leaf-drop click sound on each second/minute flip
                  </span>
                </div>
                <input
                  id="settings-flip-sound-toggle"
                  type="checkbox"
                  checked={settings.flipSoundEnabled ?? true}
                  onChange={(e) => handleChange('flipSoundEnabled', e.target.checked)}
                  className="w-4 h-4 rounded cursor-pointer accent-[#7D8471]"
                />
              </label>
            </div>
          </div>

          {/* Section: Sound & Chime */}
          <div>
            <h3 className={`text-xs font-semibold uppercase tracking-wider mb-3 ${theme.muted}`}>
              Completion Sound & Chime
            </h3>
            <div className={`p-4 rounded-2xl border space-y-3 ${theme.surface} ${theme.border}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Volume2 className={`w-4 h-4 ${theme.muted}`} />
                  <span className={`font-medium ${theme.text}`}>Zen Singing Bowl Bell</span>
                </div>
                <button
                  id="settings-test-chime-btn"
                  onClick={handleTestChime}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border cursor-pointer ${theme.surfaceHover} ${theme.border} ${theme.text}`}
                >
                  <Play className="w-3 h-3 fill-current" />
                  <span>Preview Chime</span>
                </button>
              </div>

              <div className="pt-1">
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className={theme.muted}>Chime Volume</span>
                  <span className={`font-mono-numbers ${theme.text}`}>
                    {Math.round(settings.chimeVolume * 100)}%
                  </span>
                </div>
                <input
                  id="settings-chime-volume-slider"
                  type="range"
                  min="0.1"
                  max="1"
                  step="0.05"
                  value={settings.chimeVolume}
                  onChange={(e) => handleChange('chimeVolume', parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-neutral-300 dark:bg-neutral-700 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Section: Theme Packs */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className={`text-xs font-semibold uppercase tracking-wider ${theme.muted}`}>
                Theme Packs & Visual Moods
              </h3>
              <span className={`text-[11px] ${theme.subtle}`}>Changes background & circle color</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto pr-1">
              {(
                [
                  'coffee',
                  'greenery',
                  'cosmic-black',
                  'morning-glow',
                  'matcha',
                  'nordic-sky',
                  'lavender',
                  'cherry-blossom',
                  'sand',
                  'mono',
                  'library',
                  'minimal-dark',
                  'forest',
                  'ocean',
                ] as ThemeId[]
              ).map((themeKey) => {
                const t = THEMES[themeKey];
                const isSelected = settings.theme === themeKey || (themeKey === 'minimal-dark' && settings.theme === 'charcoal');
                return (
                  <button
                    key={themeKey}
                    id={`settings-theme-btn-${themeKey}`}
                    onClick={() => handleChange('theme', themeKey)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? `ring-2 ring-current ${t.surface} ${t.border}`
                        : `${theme.surface} ${theme.muted} hover:${theme.text} ${theme.border}`
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold truncate">{t.name}</span>
                      {isSelected && <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>}
                    </div>
                    <p className={`text-[10px] line-clamp-1 mb-2.5 ${theme.subtle}`}>
                      {t.mood}
                    </p>
                    <div className="flex items-center gap-1.5 pt-1 border-t border-inherit/40">
                      <div
                        className="w-3.5 h-3.5 rounded-full border border-black/20"
                        style={{ backgroundColor: t.swatches.bg }}
                        title="Background"
                      />
                      <div
                        className="w-3.5 h-3.5 rounded-full border border-black/20"
                        style={{ backgroundColor: t.swatches.circle }}
                        title="Circle ring"
                      />
                      <div
                        className="w-3.5 h-3.5 rounded-full border border-black/20"
                        style={{ backgroundColor: t.swatches.accent }}
                        title="Accent"
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section: Timer & Floating Clock Theme (Directly Connected) */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${theme.muted}`}>
                  Timer & Floating Clock Theme
                </h3>
              </div>
              <span className="text-[11px] text-emerald-500 font-medium">Connected to Floating Mini Timer</span>
            </div>
            <p className={`text-[11px] mb-2.5 ${theme.subtle}`}>
              Directly sets the colorway of the 3D retro split-flap mechanical flip cards and the floating timer window.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-56 overflow-y-auto pr-1">
              {(
                [
                  'coffee',
                  'greenery',
                  'cosmic-black',
                  'morning-glow',
                  'matcha',
                  'nordic-sky',
                  'lavender',
                  'cherry-blossom',
                  'sand',
                  'mono',
                  'library',
                  'minimal-dark',
                  'forest',
                  'ocean',
                ] as ThemeId[]
              ).map((themeKey) => {
                const timerConf = TIMER_THEMES[themeKey];
                const activeTimerKey = settings.timerTheme || settings.theme;
                const isSelected = activeTimerKey === themeKey;
                return (
                  <button
                    key={themeKey}
                    id={`settings-timer-theme-btn-${themeKey}`}
                    onClick={() => handleChange('timerTheme', themeKey)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? `ring-2 ring-emerald-500 font-semibold ${theme.text} ${theme.border} bg-emerald-500/10`
                        : `${theme.surface} ${theme.muted} hover:${theme.text} ${theme.border}`
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-medium truncate">{timerConf.name}</span>
                      {isSelected && <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>}
                    </div>
                    <div className="flex items-center gap-2">
                      <div
                        className="w-4 h-4 rounded-md border border-black/30 shadow-xs flex items-center justify-center"
                        style={{ backgroundColor: timerConf.swatches.card }}
                        title="Card Frame"
                      >
                        <div
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: timerConf.swatches.digit }}
                        />
                      </div>
                      <span className="text-[10px] opacity-75 font-mono">
                        {timerConf.isLight ? 'Light' : 'Dark'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-7 pt-4 border-t border-inherit flex items-center justify-between">
          <button
            id="settings-reset-defaults-btn"
            onClick={onResetDefaults}
            className={`flex items-center gap-1.5 text-xs ${theme.muted} hover:${theme.text} cursor-pointer`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to defaults</span>
          </button>

          <button
            id="settings-save-done-btn"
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
