import React, { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Columns2,
  Rows2,
  Palette,
  Check,
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Monitor,
} from 'lucide-react';
import { TimerMode, ThemeId } from '../types';
import { TimerThemeConfig, TIMER_THEMES, getTimerTheme } from '../utils/theme';

interface DocumentPiPPortalProps {
  pipWindow: Window;
  onClose: () => void;
  timeLeft: number;
  totalDuration: number;
  mode: TimerMode;
  isRunning: boolean;
  onToggleTimer?: () => void;
  onResetTimer?: () => void;
  onSkipTimer?: () => void;
  task?: string;
  timerTheme?: TimerThemeConfig;
  onSelectTimerTheme?: (themeId: ThemeId) => void;
}

const ALL_TIMER_THEME_KEYS: ThemeId[] = [
  'coffee',
  'greenery',
  'cosmic-black',
  'morning-glow',
  'matcha',
  'nordic-sky',
  'lavender',
  'cherry-blossom',
  'minimal-dark',
  'sand',
  'mono',
  'library',
  'forest',
  'ocean',
];

interface PiPFlipCardProps {
  value: string;
  topLabel?: string;
  bottomLeftLabel?: string;
  bottomRightLabel?: string;
  timerTheme?: TimerThemeConfig;
  pipWindow?: Window;
}

const PiPFlipCard: React.FC<PiPFlipCardProps> = ({
  value,
  topLabel,
  bottomLeftLabel,
  bottomRightLabel,
  timerTheme,
  pipWindow,
}) => {
  const [currentVal, setCurrentVal] = useState<string>(value);
  const [prevVal, setPrevVal] = useState<string>(value);
  const [isFlipping, setIsFlipping] = useState<boolean>(false);
  const timeoutRef = useRef<number | null>(null);

  const t = timerTheme || getTimerTheme('minimal-dark');

  // Use the pipWindow context for setTimeout if available to prevent background tab timer throttling
  useEffect(() => {
    if (value !== currentVal) {
      setPrevVal(currentVal);
      setCurrentVal(value);
      setIsFlipping(true);

      const targetWindow = pipWindow && !pipWindow.closed ? pipWindow : window;

      if (timeoutRef.current) {
        targetWindow.clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = targetWindow.setTimeout(() => {
        setIsFlipping(false);
        setPrevVal(value);
      }, 390);
    }
  }, [value, currentVal, pipWindow]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        const targetWindow = pipWindow && !pipWindow.closed ? pipWindow : window;
        targetWindow.clearTimeout(timeoutRef.current);
      }
    };
  }, [pipWindow]);

  return (
    <div
      style={{ backgroundColor: t.cardFrameBg }}
      className={`relative w-full h-full perspective-1000 select-none overflow-hidden rounded-2xl border ${t.cardBorder} ${
        t.isLight
          ? 'shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_10px_22px_rgba(0,0,0,0.1)]'
          : 'shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_12px_28px_rgba(0,0,0,0.65)]'
      } flex flex-col transition-colors duration-200`}
    >
      {/* 1. STATIC TOP HALF */}
      <div
        className={`relative w-full h-1/2 overflow-hidden rounded-t-2xl bg-gradient-to-b ${t.cardTopGradient} border-b ${
          t.isLight ? 'border-black/10' : 'border-black/80'
        }`}
      >
        {topLabel && (
          <div
            className={`absolute top-2 left-0 right-0 text-[10px] font-medium tracking-normal text-center z-10 select-none px-2 truncate ${t.topLabelColor}`}
          >
            {topLabel}
          </div>
        )}
        <div className="absolute inset-0 h-[200%] top-0 flex items-center justify-center pointer-events-none">
          <span
            style={{ color: t.digitColor }}
            className={`font-['Oswald','Bebas_Neue',sans-serif] font-bold tracking-tight leading-none text-[64px] sm:text-[76px] md:text-[88px] select-none ${
              t.digitShadow || 'drop-shadow-sm'
            }`}
          >
            {currentVal}
          </span>
        </div>
        <div
          className={`absolute inset-0 bg-gradient-to-b ${
            t.isLight ? 'from-white/[0.25]' : 'from-white/[0.06]'
          } to-transparent pointer-events-none`}
        />
      </div>

      {/* 2. STATIC BOTTOM HALF */}
      <div
        className={`relative w-full h-1/2 overflow-hidden rounded-b-2xl bg-gradient-to-b ${t.cardBottomGradient} border-t ${
          t.isLight ? 'border-black/5' : 'border-white/[0.04]'
        }`}
      >
        <div className="absolute inset-0 h-[200%] -top-[100%] flex items-center justify-center pointer-events-none">
          <span
            style={{ color: t.digitColor }}
            className={`font-['Oswald','Bebas_Neue',sans-serif] font-bold tracking-tight leading-none text-[64px] sm:text-[76px] md:text-[88px] select-none ${
              t.digitShadow || 'drop-shadow-sm'
            }`}
          >
            {isFlipping ? prevVal : currentVal}
          </span>
        </div>

        {/* Bottom Labels */}
        {(bottomLeftLabel || bottomRightLabel) && (
          <div
            className={`absolute bottom-2 left-2.5 right-2.5 flex justify-between items-center text-[10px] font-bold tracking-wider z-10 select-none ${t.bottomLabelColor}`}
          >
            <span>{bottomLeftLabel || ''}</span>
            <span>{bottomRightLabel || ''}</span>
          </div>
        )}
        {/* Static bottom flap shadow near crease */}
        <div
          className={`absolute top-0 left-0 right-0 h-3 bg-gradient-to-b ${
            t.isLight ? 'from-black/15' : 'from-black/50'
          } to-transparent pointer-events-none`}
        />
        {/* Contact shadow from falling top flap */}
        {isFlipping && (
          <div className="absolute top-0 left-0 right-0 h-full bg-gradient-to-b from-black/50 via-black/20 to-transparent animate-contact-shadow pointer-events-none" />
        )}
      </div>

      {/* 3. FLIPPING TOP LEAF */}
      {isFlipping && (
        <div
          key={`top-${currentVal}`}
          className={`absolute top-0 left-0 w-full h-1/2 overflow-hidden rounded-t-2xl bg-gradient-to-b ${t.cardTopGradient} border-b ${
            t.isLight ? 'border-black/15' : 'border-black/90'
          } animate-flip-top z-20`}
        >
          {topLabel && (
            <div
              className={`absolute top-2 left-0 right-0 text-[10px] font-medium tracking-normal text-center z-10 select-none px-2 truncate ${t.topLabelColor}`}
            >
              {topLabel}
            </div>
          )}
          <div className="absolute inset-0 h-[200%] top-0 flex items-center justify-center pointer-events-none">
            <span
              style={{ color: t.digitColor }}
              className={`font-['Oswald','Bebas_Neue',sans-serif] font-bold tracking-tight leading-none text-[64px] sm:text-[76px] md:text-[88px] select-none ${
                t.digitShadow || ''
              }`}
            >
              {prevVal}
            </span>
          </div>
          <div
            className={`absolute inset-0 bg-gradient-to-b ${
              t.isLight ? 'from-white/[0.25]' : 'from-white/[0.06]'
            } to-transparent pointer-events-none`}
          />
          <div
            className={`absolute inset-0 bg-gradient-to-b from-transparent ${
              t.isLight ? 'to-black/35' : 'to-black/85'
            } animate-flip-shadow-in pointer-events-none`}
          />
          {/* Subtle leaf cut border */}
          <div className="absolute bottom-0 inset-x-0 h-[1px] bg-white/10 pointer-events-none" />
        </div>
      )}

      {/* 4. FLIPPING BOTTOM LEAF (With mechanical bounce) */}
      {isFlipping && (
        <div
          key={`bottom-${currentVal}`}
          className={`absolute bottom-0 left-0 w-full h-1/2 overflow-hidden rounded-b-2xl bg-gradient-to-b ${t.cardBottomGradient} border-t ${
            t.isLight ? 'border-black/5' : 'border-white/[0.04]'
          } animate-flip-bottom z-20`}
        >
          <div className="absolute inset-0 h-[200%] -top-[100%] flex items-center justify-center pointer-events-none">
            <span
              style={{ color: t.digitColor }}
              className={`font-['Oswald','Bebas_Neue',sans-serif] font-bold tracking-tight leading-none text-[64px] sm:text-[76px] md:text-[88px] select-none ${
                t.digitShadow || ''
              }`}
            >
              {currentVal}
            </span>
          </div>
          {(bottomLeftLabel || bottomRightLabel) && (
            <div
              className={`absolute bottom-2 left-2.5 right-2.5 flex justify-between items-center text-[10px] font-bold tracking-wider z-10 select-none ${t.bottomLabelColor}`}
            >
              <span>{bottomLeftLabel || ''}</span>
              <span>{bottomRightLabel || ''}</span>
            </div>
          )}
          <div
            className={`absolute inset-0 bg-gradient-to-b ${
              t.isLight ? 'from-black/30' : 'from-black/80'
            } to-transparent animate-flip-shadow-out pointer-events-none`}
          />
          {/* Specular sheen flash when bottom leaf slaps into place */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-white/10 to-transparent animate-flip-sheen pointer-events-none" />
          <div className="absolute top-0 inset-x-0 h-[1px] bg-black/40 pointer-events-none" />
        </div>
      )}

      {/* 5. MECHANICAL SEAM & NOTCHES WITH AXLE PINS */}
      <div
        style={{ backgroundColor: t.seamColor }}
        className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-[1.5px] z-30 pointer-events-none shadow-[0_1px_1px_rgba(255,255,255,0.08),inset_0_1px_1px_rgba(0,0,0,0.6)]"
      />
      <div
        style={{ backgroundColor: t.notchColor }}
        className="absolute left-0 top-1/2 -translate-y-1/2 w-2 sm:w-2.5 h-4 sm:h-5 rounded-r-sm z-30 flex items-center justify-center pointer-events-none shadow-sm border-r border-y border-white/10"
      >
        <div className="w-1 h-1 rounded-full bg-neutral-900/70 dark:bg-neutral-950/90 border border-white/20 shadow-inner" />
      </div>
      <div
        style={{ backgroundColor: t.notchColor }}
        className="absolute right-0 top-1/2 -translate-y-1/2 w-2 sm:w-2.5 h-4 sm:h-5 rounded-l-sm z-30 flex items-center justify-center pointer-events-none shadow-sm border-l border-y border-white/10"
      >
        <div className="w-1 h-1 rounded-full bg-neutral-900/70 dark:bg-neutral-950/90 border border-white/20 shadow-inner" />
      </div>
    </div>
  );
};

export const DocumentPiPPortal: React.FC<DocumentPiPPortalProps> = ({
  pipWindow,
  onClose,
  timeLeft,
  totalDuration,
  mode,
  isRunning,
  onToggleTimer,
  onResetTimer,
  onSkipTimer,
  task,
  timerTheme,
  onSelectTimerTheme,
}) => {
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const [isVertical, setIsVertical] = useState(false);
  const [isThemePickerOpen, setIsThemePickerOpen] = useState(false);

  const activeTimerTheme = timerTheme || getTimerTheme('minimal-dark');

  // Dynamic Date & Day of week
  const [currentDateInfo, setCurrentDateInfo] = useState(() => {
    const now = new Date();
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return {
      dateFormatted: `${months[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`,
      dayName: days[now.getDay()],
      ampm: now.getHours() >= 12 ? 'PM' : 'AM',
    };
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      setCurrentDateInfo({
        dateFormatted: `${months[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`,
        dayName: days[now.getDay()],
        ampm: now.getHours() >= 12 ? 'PM' : 'AM',
      });
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Sync window title with real-time countdown for 2nd screen taskbar / window bar
  useEffect(() => {
    if (pipWindow && !pipWindow.closed && pipWindow.document) {
      try {
        const hrs = Math.floor(timeLeft / 3600);
        const mins = Math.floor((timeLeft % 3600) / 60);
        const secs = timeLeft % 60;
        const formatted =
          hrs > 0
            ? `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
            : `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        const modeLabel = mode === 'focus' ? 'Focus' : 'Break';
        pipWindow.document.title = `(${formatted}) ${modeLabel} • 2nd Screen Timer`;
      } catch {}
    }
  }, [pipWindow, timeLeft, mode]);

  // Initialize PiP window DOM, fonts, and styles ONCE per pipWindow instance
  // Critical fix: Does NOT re-run on every second tick or onClose prop change, eliminating blackout / flicker!
  useEffect(() => {
    if (!pipWindow || pipWindow.closed) return;

    // 1. Inject custom 3D flip animation styles and fonts ONLY ONCE
    if (!pipWindow.document.getElementById('pip-injected-styles')) {
      const animStyle = pipWindow.document.createElement('style');
      animStyle.id = 'pip-injected-styles';
      animStyle.textContent = `
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Bebas+Neue&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');
        @keyframes flipTop {
          0% { transform: rotateX(0deg) translateZ(0.1px); }
          20% { transform: rotateX(-16deg) translateZ(0.6px); }
          50% { transform: rotateX(-50deg) translateZ(1.2px); }
          85% { transform: rotateX(-84deg) translateZ(0.6px); }
          100% { transform: rotateX(-90deg) translateZ(0px); }
        }
        @keyframes flipBottom {
          0% { transform: rotateX(90deg) translateZ(0.5px); }
          52% { transform: rotateX(0deg) translateZ(0px); }
          68% { transform: rotateX(-4.2deg) translateZ(0.9px); }
          82% { transform: rotateX(1.8deg) translateZ(0.3px); }
          92% { transform: rotateX(-0.6deg) translateZ(0.1px); }
          100% { transform: rotateX(0deg) translateZ(0px); }
        }
        @keyframes flipShadowIn {
          0% { opacity: 0; }
          25% { opacity: 0.18; }
          60% { opacity: 0.55; }
          100% { opacity: 0.92; }
        }
        @keyframes flipShadowOut {
          0% { opacity: 0.88; }
          45% { opacity: 0.18; }
          60% { opacity: 0; }
          100% { opacity: 0; }
        }
        @keyframes flipSheen {
          0%, 48% { opacity: 0; transform: translateY(-6px); }
          58% { opacity: 0.35; transform: translateY(0); }
          78% { opacity: 0.08; }
          100% { opacity: 0; }
        }
        @keyframes contactShadow {
          0% { opacity: 0; }
          45% { opacity: 0.5; }
          85%, 100% { opacity: 0; }
        }
        .perspective-1000 {
          perspective: 1000px;
          -webkit-perspective: 1000px;
          transform-style: preserve-3d;
          -webkit-transform-style: preserve-3d;
        }
        .animate-flip-top {
          transform-origin: bottom center;
          animation: flipTop 0.17s cubic-bezier(0.45, 0.05, 0.75, 0.25) forwards;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          transform-style: preserve-3d;
          -webkit-transform-style: preserve-3d;
          will-change: transform;
        }
        .animate-flip-bottom {
          transform-origin: top center;
          animation: flipBottom 0.22s cubic-bezier(0.2, 0.8, 0.3, 1) 0.16s forwards;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
          transform: rotateX(90deg);
          transform-style: preserve-3d;
          -webkit-transform-style: preserve-3d;
          will-change: transform;
        }
        .animate-flip-shadow-in {
          animation: flipShadowIn 0.17s ease-in forwards;
        }
        .animate-flip-shadow-out {
          animation: flipShadowOut 0.22s ease-out 0.16s forwards;
        }
        .animate-flip-sheen {
          animation: flipSheen 0.22s ease-out 0.16s forwards;
        }
        .animate-contact-shadow {
          animation: contactShadow 0.22s ease-in-out forwards;
        }
      `;
      pipWindow.document.head.appendChild(animStyle);
    }

    // 2. Clone stylesheets and styles from main document if not already present
    document.querySelectorAll('style').forEach((st, idx) => {
      try {
        const id = st.id || `parent-style-${idx}`;
        if (!pipWindow.document.getElementById(id)) {
          const newStyle = pipWindow.document.createElement('style');
          newStyle.id = id;
          newStyle.textContent = st.textContent;
          pipWindow.document.head.appendChild(newStyle);
        }
      } catch {}
    });

    document.querySelectorAll('link[rel="stylesheet"]').forEach((lk) => {
      try {
        const href = (lk as HTMLLinkElement).href;
        if (href && !pipWindow.document.querySelector(`link[href="${href}"]`)) {
          const newLink = pipWindow.document.createElement('link');
          newLink.rel = 'stylesheet';
          newLink.href = href;
          pipWindow.document.head.appendChild(newLink);
        }
      } catch {}
    });

    document.querySelectorAll('link[rel*="font"], link[href*="fonts"]').forEach((lk) => {
      try {
        const href = (lk as HTMLLinkElement).href;
        if (href && !pipWindow.document.querySelector(`link[href="${href}"]`)) {
          const newLink = pipWindow.document.createElement('link');
          newLink.rel = 'stylesheet';
          newLink.href = href;
          pipWindow.document.head.appendChild(newLink);
        }
      } catch {}
    });

    // 3. Reset documentElement and body margins to prevent scrollbars/jumping
    if (pipWindow.document.documentElement) {
      pipWindow.document.documentElement.style.margin = '0';
      pipWindow.document.documentElement.style.padding = '0';
      pipWindow.document.documentElement.style.width = '100%';
      pipWindow.document.documentElement.style.height = '100%';
      pipWindow.document.documentElement.style.overflow = 'hidden';
    }

    if (pipWindow.document.body) {
      pipWindow.document.body.style.margin = '0';
      pipWindow.document.body.style.padding = '0';
      pipWindow.document.body.style.width = '100%';
      pipWindow.document.body.style.height = '100%';
      pipWindow.document.body.style.backgroundColor = activeTimerTheme.windowBg;
      pipWindow.document.body.style.overflow = 'hidden';
      pipWindow.document.body.style.fontFamily = 'system-ui, -apple-system, sans-serif';
    }

    // 4. Create or reuse single persistent portal root
    let div = pipWindow.document.getElementById('pip-portal-root') as HTMLDivElement | null;
    if (!div) {
      div = pipWindow.document.createElement('div');
      div.id = 'pip-portal-root';
      div.style.width = '100%';
      div.style.height = '100%';
      div.style.overflow = 'hidden';
      pipWindow.document.body.appendChild(div);
    }
    setContainer(div);

    const handleUnload = () => {
      onCloseRef.current();
    };
    pipWindow.addEventListener('pagehide', handleUnload);
    pipWindow.addEventListener('beforeunload', handleUnload);
    pipWindow.addEventListener('unload', handleUnload);

    // Heartbeat check for when window is closed via OS controls
    const checkInterval = setInterval(() => {
      if (pipWindow.closed) {
        clearInterval(checkInterval);
        onCloseRef.current();
      }
    }, 500);

    return () => {
      clearInterval(checkInterval);
      try {
        pipWindow.removeEventListener('pagehide', handleUnload);
        pipWindow.removeEventListener('beforeunload', handleUnload);
        pipWindow.removeEventListener('unload', handleUnload);
      } catch {}
      try {
        if (!pipWindow.closed && div && div.parentNode) {
          div.parentNode.removeChild(div);
        }
      } catch {}
    };
  }, [pipWindow]);

  // Keep body background updated on theme changes without re-initializing portal or styles
  useEffect(() => {
    if (pipWindow && !pipWindow.closed && pipWindow.document && pipWindow.document.body) {
      pipWindow.document.body.style.backgroundColor = activeTimerTheme.windowBg;
    }
  }, [activeTimerTheme.windowBg, pipWindow]);

  if (!container) return null;

  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;
  const hoursStr = String(hours).padStart(2, '0');
  const minutesStr = String(minutes).padStart(2, '0');
  const secondsStr = String(seconds).padStart(2, '0');

  return createPortal(
    <div
      style={{
        width: '100%',
        height: '100%',
        padding: '10px',
        boxSizing: 'border-box',
        backgroundColor: activeTimerTheme.windowBg,
        color: activeTimerTheme.isLight ? '#18181b' : '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        overflow: 'hidden',
        position: 'relative',
        transition: 'background-color 0.3s ease',
      }}
    >
      {/* Header bar: Drag handle indicator + Theme selector + Reshape + Close */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '8px',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', opacity: 0.85 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '2px 6px',
              borderRadius: '4px',
              backgroundColor: 'rgba(34, 197, 94, 0.15)',
              color: '#4ade80',
              fontSize: '10px',
              fontWeight: 700,
            }}
          >
            <Monitor style={{ width: '11px', height: '11px' }} />
            <span>2nd Screen</span>
          </div>
          <span style={{ fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', opacity: 0.8 }}>
            {activeTimerTheme.name}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {/* Theme Switcher Button */}
          <button
            onClick={() => setIsThemePickerOpen((prev) => !prev)}
            title={`Switch Theme (Current: ${activeTimerTheme.name})`}
            style={{
              width: '24px',
              height: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '6px',
              backgroundColor: activeTimerTheme.isLight ? '#f4f4f5' : '#1e1e22',
              border: activeTimerTheme.isLight ? '1px solid #e4e4e7' : '1px solid #27272a',
              color: activeTimerTheme.isLight ? '#18181b' : '#a1a1aa',
              cursor: 'pointer',
            }}
          >
            <Palette style={{ width: '13px', height: '13px' }} />
          </button>

          {/* Reshape Toggle */}
          <button
            onClick={() => setIsVertical((prev) => !prev)}
            title={isVertical ? 'Reshape to horizontal layout' : 'Reshape to vertical stacked layout'}
            style={{
              width: '24px',
              height: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '6px',
              backgroundColor: activeTimerTheme.isLight ? '#f4f4f5' : '#1e1e22',
              border: activeTimerTheme.isLight ? '1px solid #e4e4e7' : '1px solid #27272a',
              color: activeTimerTheme.isLight ? '#18181b' : '#a1a1aa',
              cursor: 'pointer',
            }}
          >
            {isVertical ? <Columns2 style={{ width: '13px', height: '13px' }} /> : <Rows2 style={{ width: '13px', height: '13px' }} />}
          </button>

          {/* Close / Dock button */}
          <button
            onClick={onClose}
            title="Dock back to main window"
            style={{
              width: '24px',
              height: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '6px',
              backgroundColor: activeTimerTheme.isLight ? '#f4f4f5' : '#1e1e22',
              border: activeTimerTheme.isLight ? '1px solid #e4e4e7' : '1px solid #27272a',
              color: activeTimerTheme.isLight ? '#18181b' : '#a1a1aa',
              cursor: 'pointer',
            }}
          >
            <X style={{ width: '13px', height: '13px' }} />
          </button>
        </div>
      </div>

      {/* Theme Picker Grid Overlay (Inside PiP) */}
      {isThemePickerOpen && (
        <div
          style={{
            position: 'absolute',
            inset: '8px',
            top: '38px',
            zIndex: 50,
            borderRadius: '12px',
            padding: '10px',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: 'rgba(0, 0, 0, 0.94)',
            color: '#ffffff',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', paddingBottom: '6px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <span style={{ fontSize: '11px', fontWeight: 'bold' }}>Change Timer Theme</span>
            <button
              onClick={() => setIsThemePickerOpen(false)}
              style={{ background: 'none', border: 'none', color: '#a1a1aa', cursor: 'pointer', padding: 0 }}
            >
              <X style={{ width: '12px', height: '12px' }} />
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', overflowY: 'auto', flex: 1, paddingRight: '2px' }}>
            {ALL_TIMER_THEME_KEYS.map((key) => {
              const item = TIMER_THEMES[key];
              const isSelected = activeTimerTheme.id === key;
              return (
                <button
                  key={key}
                  onClick={() => {
                    if (onSelectTimerTheme) onSelectTimerTheme(key);
                    setIsThemePickerOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '6px',
                    borderRadius: '8px',
                    backgroundColor: isSelected ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.06)',
                    border: isSelected ? '1px solid rgba(255,255,255,0.5)' : '1px solid transparent',
                    color: '#ffffff',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <div
                    style={{
                      width: '14px',
                      height: '14px',
                      borderRadius: '50%',
                      backgroundColor: item.swatches.card,
                      border: '1px solid rgba(255,255,255,0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        width: '5px',
                        height: '5px',
                        borderRadius: '50%',
                        backgroundColor: item.swatches.digit,
                      }}
                    />
                  </div>
                  <span style={{ fontSize: '10px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.name}
                  </span>
                  {isSelected && <Check style={{ width: '10px', height: '10px', marginLeft: 'auto', color: '#4ade80' }} />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Split-Flap Mechanical Cards with 3D Flip Animation */}
      <div
        style={{
          width: '100%',
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: isVertical ? 'column' : 'row',
          gap: '8px',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Hours Card (When duration >= 1 hour) */}
        {hours > 0 && (
          <div style={{ width: '100%', height: '100%', minHeight: 0, flex: 1 }}>
            <PiPFlipCard
              value={hoursStr}
              topLabel="HOURS"
              bottomLeftLabel={mode === 'focus' ? 'FOCUS' : 'REST'}
              timerTheme={activeTimerTheme}
              pipWindow={pipWindow}
            />
          </div>
        )}

        {/* Minutes Card */}
        <div style={{ width: '100%', height: '100%', minHeight: 0, flex: 1 }}>
          <PiPFlipCard
            value={minutesStr}
            topLabel={hours > 0 ? 'MINS' : currentDateInfo.dateFormatted}
            bottomLeftLabel={hours > 0 ? currentDateInfo.ampm : (mode === 'focus' ? currentDateInfo.ampm : 'REST')}
            timerTheme={activeTimerTheme}
            pipWindow={pipWindow}
          />
        </div>

        {/* Seconds Card */}
        <div style={{ width: '100%', height: '100%', minHeight: 0, flex: 1 }}>
          <PiPFlipCard
            value={secondsStr}
            topLabel={hours > 0 ? 'SECS' : currentDateInfo.dayName}
            bottomRightLabel={secondsStr}
            timerTheme={activeTimerTheme}
            pipWindow={pipWindow}
          />
        </div>
      </div>

      {/* Compact Controls & Status for 2nd Screen Window */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginTop: '8px',
          paddingTop: '6px',
          borderTop: activeTimerTheme.isLight ? '1px solid rgba(0,0,0,0.08)' : '1px solid rgba(255,255,255,0.1)',
          flexShrink: 0,
        }}
      >
        {/* Mode & Task */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0, overflow: 'hidden' }}>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              padding: '2px 6px',
              borderRadius: '4px',
              backgroundColor: mode === 'focus' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(34, 197, 94, 0.15)',
              color: mode === 'focus' ? '#60a5fa' : '#4ade80',
              flexShrink: 0,
            }}
          >
            {mode === 'focus' ? 'Focus' : mode === 'shortBreak' ? 'Break' : 'Long Break'}
          </span>
          {task && (
            <span
              style={{
                fontSize: '11px',
                opacity: 0.75,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              title={task}
            >
              {task}
            </span>
          )}
        </div>

        {/* Play/Pause & Reset & Skip controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          {onResetTimer && (
            <button
              onClick={onResetTimer}
              title="Reset timer (R)"
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: activeTimerTheme.isLight ? '#f4f4f5' : '#1e1e22',
                border: activeTimerTheme.isLight ? '1px solid #e4e4e7' : '1px solid #27272a',
                color: activeTimerTheme.isLight ? '#52525b' : '#a1a1aa',
                cursor: 'pointer',
              }}
            >
              <RotateCcw style={{ width: '12px', height: '12px' }} />
            </button>
          )}

          {onToggleTimer && (
            <button
              onClick={onToggleTimer}
              title={isRunning ? 'Pause timer (Space)' : 'Start timer (Space)'}
              style={{
                height: '24px',
                padding: '0 10px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontSize: '11px',
                fontWeight: 600,
                backgroundColor: isRunning
                  ? (activeTimerTheme.isLight ? '#e4e4e7' : '#27272a')
                  : (activeTimerTheme.isLight ? '#18181b' : '#ffffff'),
                color: isRunning
                  ? (activeTimerTheme.isLight ? '#18181b' : '#ffffff')
                  : (activeTimerTheme.isLight ? '#ffffff' : '#09090b'),
                border: 'none',
                cursor: 'pointer',
              }}
            >
              {isRunning ? (
                <>
                  <Pause style={{ width: '11px', height: '11px' }} />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play style={{ width: '11px', height: '11px' }} />
                  <span>Start</span>
                </>
              )}
            </button>
          )}

          {onSkipTimer && (
            <button
              onClick={onSkipTimer}
              title="Skip to next (S)"
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: activeTimerTheme.isLight ? '#f4f4f5' : '#1e1e22',
                border: activeTimerTheme.isLight ? '1px solid #e4e4e7' : '1px solid #27272a',
                color: activeTimerTheme.isLight ? '#52525b' : '#a1a1aa',
                cursor: 'pointer',
              }}
            >
              <SkipForward style={{ width: '12px', height: '12px' }} />
            </button>
          )}
        </div>
      </div>
    </div>,
    container
  );
};
