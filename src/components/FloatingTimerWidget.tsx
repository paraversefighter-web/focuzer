import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Columns2,
  Rows2,
  MoveDiagonal2,
  Palette,
  Check,
  ExternalLink,
  Monitor,
  Play,
  Pause,
  RotateCcw,
  SkipForward,
} from 'lucide-react';
import { TimerMode, ThemeId } from '../types';
import { ThemeConfig, TimerThemeConfig, TIMER_THEMES, getTimerTheme } from '../utils/theme';

interface FloatingTimerWidgetProps {
  isOpen: boolean;
  onClose: () => void;
  onExpand: () => void;
  timeLeft: number;
  totalDuration: number;
  mode: TimerMode;
  isRunning: boolean;
  onToggleTimer?: () => void;
  onResetTimer?: () => void;
  onSkipTimer?: () => void;
  task?: string;
  theme?: ThemeConfig;
  timerTheme?: TimerThemeConfig;
  onSelectTimerTheme?: (themeId: ThemeId) => void;
  onRequestNativePiP?: () => void;
  isNativePiPActive?: boolean;
}

const STORAGE_KEY_POS = 'study_timer_floating_pos_v4';
const STORAGE_KEY_SIZE = 'study_timer_floating_size_v4';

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

interface FlipLeafCardProps {
  value: string;
  topLabel?: string;
  bottomLeftLabel?: string;
  bottomRightLabel?: string;
  fontSizeClass?: string;
  timerTheme?: TimerThemeConfig;
}

const FlipLeafCard: React.FC<FlipLeafCardProps> = ({
  value,
  topLabel,
  bottomLeftLabel,
  bottomRightLabel,
  timerTheme,
}) => {
  const [currentVal, setCurrentVal] = useState<string>(value);
  const [prevVal, setPrevVal] = useState<string>(value);
  const [isFlipping, setIsFlipping] = useState<boolean>(false);
  const timeoutRef = useRef<number | null>(null);

  const t = timerTheme || getTimerTheme('minimal-dark');

  useEffect(() => {
    if (value !== currentVal) {
      setPrevVal(currentVal);
      setCurrentVal(value);
      setIsFlipping(true);

      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }

      timeoutRef.current = window.setTimeout(() => {
        setIsFlipping(false);
        setPrevVal(value);
      }, 390);
    }
  }, [value, currentVal]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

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
            className={`absolute top-2 left-0 right-0 text-[10px] sm:text-[11px] font-medium tracking-normal text-center z-10 select-none px-2 truncate ${t.topLabelColor}`}
          >
            {topLabel}
          </div>
        )}
        <div className="absolute inset-0 h-[200%] top-0 flex items-center justify-center pointer-events-none">
          <span
            style={{ color: t.digitColor }}
            className={`font-['Oswald','Bebas_Neue',sans-serif] font-bold tracking-tight leading-none text-[64px] sm:text-[82px] md:text-[94px] select-none ${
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
            className={`font-['Oswald','Bebas_Neue',sans-serif] font-bold tracking-tight leading-none text-[64px] sm:text-[82px] md:text-[94px] select-none ${
              t.digitShadow || 'drop-shadow-sm'
            }`}
          >
            {isFlipping ? prevVal : currentVal}
          </span>
        </div>

        {/* Bottom Labels */}
        {(bottomLeftLabel || bottomRightLabel) && (
          <div
            className={`absolute bottom-2 left-2.5 right-2.5 flex justify-between items-center text-[10px] sm:text-[11px] font-bold tracking-wider z-10 select-none ${t.bottomLabelColor}`}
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
              className={`absolute top-2 left-0 right-0 text-[10px] sm:text-[11px] font-medium tracking-normal text-center z-10 select-none px-2 truncate ${t.topLabelColor}`}
            >
              {topLabel}
            </div>
          )}
          <div className="absolute inset-0 h-[200%] top-0 flex items-center justify-center pointer-events-none">
            <span
              style={{ color: t.digitColor }}
              className={`font-['Oswald','Bebas_Neue',sans-serif] font-bold tracking-tight leading-none text-[64px] sm:text-[82px] md:text-[94px] select-none ${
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
              className={`font-['Oswald','Bebas_Neue',sans-serif] font-bold tracking-tight leading-none text-[64px] sm:text-[82px] md:text-[94px] select-none ${
                t.digitShadow || ''
              }`}
            >
              {currentVal}
            </span>
          </div>
          {(bottomLeftLabel || bottomRightLabel) && (
            <div
              className={`absolute bottom-2 left-2.5 right-2.5 flex justify-between items-center text-[10px] sm:text-[11px] font-bold tracking-wider z-10 select-none ${t.bottomLabelColor}`}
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

export const FloatingTimerWidget: React.FC<FloatingTimerWidgetProps> = ({
  isOpen,
  onClose,
  onExpand,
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
  onRequestNativePiP,
  isNativePiPActive,
}) => {
  const activeTimerTheme = timerTheme || getTimerTheme('minimal-dark');

  // Theme Picker Popover in Floating Window
  const [isThemePickerOpen, setIsThemePickerOpen] = useState(false);

  // Dimensions & Reshape state (saved in localStorage)
  const [size, setSize] = useState<{ width: number; height: number }>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SIZE);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.width === 'number' && typeof parsed.height === 'number') {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return { width: 350, height: 230 };
  });

  // Position state (saved in localStorage)
  const [position, setPosition] = useState<{ x: number; y: number }>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_POS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.x === 'number' && typeof parsed.y === 'number') {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    const defaultX = typeof window !== 'undefined' ? Math.max(20, window.innerWidth - 380) : 100;
    const defaultY = typeof window !== 'undefined' ? Math.max(20, window.innerHeight - 280) : 100;
    return { x: defaultX, y: defaultY };
  });

  const isDraggingRef = useRef(false);
  const dragStartOffsetRef = useRef({ x: 0, y: 0 });

  const isResizingRef = useRef(false);
  const resizeStartRef = useRef({ startX: 0, startY: 0, startW: 0, startH: 0 });

  const widgetRef = useRef<HTMLDivElement>(null);
  const sizeRef = useRef(size);
  sizeRef.current = size;
  const positionRef = useRef(position);
  positionRef.current = position;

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

  // Quick reshape presets
  const isVertical = size.width < size.height * 1.15;

  const toggleReshape = () => {
    if (isVertical) {
      const newSize = { width: 350, height: 230 };
      setSize(newSize);
      try {
        localStorage.setItem(STORAGE_KEY_SIZE, JSON.stringify(newSize));
      } catch {
        // ignore
      }
    } else {
      const newSize = { width: 230, height: 350 };
      setSize(newSize);
      try {
        localStorage.setItem(STORAGE_KEY_SIZE, JSON.stringify(newSize));
      } catch {
        // ignore
      }
    }
  };

  // Drag logic
  const handleDragStart = (clientX: number, clientY: number) => {
    isDraggingRef.current = true;
    dragStartOffsetRef.current = {
      x: clientX - position.x,
      y: clientY - position.y,
    };
  };

  // Resize logic
  const handleResizeStart = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    e.preventDefault();
    isResizingRef.current = true;
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    resizeStartRef.current = {
      startX: clientX,
      startY: clientY,
      startW: size.width,
      startH: size.height,
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingRef.current) {
        const curSize = sizeRef.current;
        const newX = Math.max(10, Math.min(window.innerWidth - curSize.width - 10, e.clientX - dragStartOffsetRef.current.x));
        const newY = Math.max(10, Math.min(window.innerHeight - curSize.height - 10, e.clientY - dragStartOffsetRef.current.y));
        setPosition({ x: newX, y: newY });
      } else if (isResizingRef.current) {
        const deltaX = e.clientX - resizeStartRef.current.startX;
        const deltaY = e.clientY - resizeStartRef.current.startY;
        const newW = Math.max(200, Math.min(650, resizeStartRef.current.startW + deltaX));
        const newH = Math.max(160, Math.min(650, resizeStartRef.current.startH + deltaY));
        setSize({ width: newW, height: newH });
      }
    };

    const handleMouseUp = () => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        try {
          localStorage.setItem(STORAGE_KEY_POS, JSON.stringify(positionRef.current));
        } catch {
          // ignore
        }
      }
      if (isResizingRef.current) {
        isResizingRef.current = false;
        try {
          localStorage.setItem(STORAGE_KEY_SIZE, JSON.stringify(sizeRef.current));
        } catch {
          // ignore
        }
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!e.touches[0]) return;
      if (isDraggingRef.current) {
        const curSize = sizeRef.current;
        const newX = Math.max(10, Math.min(window.innerWidth - curSize.width - 10, e.touches[0].clientX - dragStartOffsetRef.current.x));
        const newY = Math.max(10, Math.min(window.innerHeight - curSize.height - 10, e.touches[0].clientY - dragStartOffsetRef.current.y));
        setPosition({ x: newX, y: newY });
      } else if (isResizingRef.current) {
        const deltaX = e.touches[0].clientX - resizeStartRef.current.startX;
        const deltaY = e.touches[0].clientY - resizeStartRef.current.startY;
        const newW = Math.max(200, Math.min(650, resizeStartRef.current.startW + deltaX));
        const newH = Math.max(160, Math.min(650, resizeStartRef.current.startH + deltaY));
        setSize({ width: newW, height: newH });
      }
    };

    const handleTouchEnd = () => {
      if (isDraggingRef.current) {
        isDraggingRef.current = false;
        try {
          localStorage.setItem(STORAGE_KEY_POS, JSON.stringify(positionRef.current));
        } catch {
          // ignore
        }
      }
      if (isResizingRef.current) {
        isResizingRef.current = false;
        try {
          localStorage.setItem(STORAGE_KEY_SIZE, JSON.stringify(sizeRef.current));
        } catch {
          // ignore
        }
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);

  if (!isOpen) return null;

  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;
  const hoursStr = String(hours).padStart(2, '0');
  const minutesStr = String(minutes).padStart(2, '0');
  const secondsStr = String(seconds).padStart(2, '0');

  return (
    <div
      ref={widgetRef}
      id="floating-always-on-top-timer"
      style={{
        transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        width: `${size.width}px`,
        height: `${size.height}px`,
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 99999,
      }}
      className="select-none transition-opacity duration-200 opacity-95 hover:opacity-100"
    >
      {/* Themed Window Shell - Dynamic theme connection */}
      <div
        style={{ backgroundColor: activeTimerTheme.windowBg }}
        className={`w-full h-full p-3 rounded-2xl border ${activeTimerTheme.windowBorder} ${activeTimerTheme.windowText} shadow-[0_25px_60px_rgba(0,0,0,0.85)] relative flex flex-col justify-between overflow-hidden transition-colors duration-300`}
        onDoubleClick={onExpand}
      >
        {/* Minimal Header Handle Bar: Drag bar + Theme switcher + Reshape toggle + Close */}
        <div
          className="w-full flex items-center justify-between pb-1.5 cursor-grab active:cursor-grabbing shrink-0"
          onMouseDown={(e) => handleDragStart(e.clientX, e.clientY)}
          onTouchStart={(e) => {
            if (e.touches[0]) handleDragStart(e.touches[0].clientX, e.touches[0].clientY);
          }}
          title="Drag to reposition • Double-click to dock to main window"
        >
          {/* Subtle Drag Handle Indicator with Theme Label */}
          <div className="flex items-center gap-1.5 opacity-60 hover:opacity-100 transition-opacity pl-1">
            <div className="flex items-center gap-1">
              <div className="w-1 h-1 rounded-full bg-current opacity-70" />
              <div className="w-1 h-1 rounded-full bg-current opacity-70" />
              <div className="w-1 h-1 rounded-full bg-current opacity-70" />
            </div>
            <span className="text-[10px] font-medium tracking-wide uppercase opacity-75 truncate max-w-[90px]">
              {activeTimerTheme.name}
            </span>
          </div>

          {/* Action Icons: Detach to 2nd Screen, Theme Switcher, Reshape Mode & Close */}
          <div className="flex items-center gap-1.5" onMouseDown={(e) => e.stopPropagation()}>
            {/* Detach to Independent Window (Move to 2nd Screen) */}
            {onRequestNativePiP && (
              <button
                id="floating-detach-2nd-screen-btn"
                onClick={onRequestNativePiP}
                title="Detach to independent window (Move to second monitor / outside browser)"
                className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 text-[10px] font-semibold transition-colors cursor-pointer"
              >
                <Monitor className="w-3 h-3" />
                <span className="hidden sm:inline">2nd Screen</span>
                <ExternalLink className="w-2.5 h-2.5 opacity-70" />
              </button>
            )}

            {/* Direct Theme Switcher Button */}
            <button
              id="floating-theme-toggle-btn"
              onClick={() => setIsThemePickerOpen(!isThemePickerOpen)}
              title={`Switch Timer Theme (Currently: ${activeTimerTheme.name})`}
              className={`w-6 h-6 flex items-center justify-center rounded-md ${activeTimerTheme.windowBtnBg} ${activeTimerTheme.windowBtnHover} transition-colors cursor-pointer border border-current/20`}
            >
              <Palette className="w-3.5 h-3.5" />
            </button>

            {/* Quick Reshape Toggle (Horizontal ↔ Vertical Stacked) */}
            <button
              id="floating-reshape-btn"
              onClick={toggleReshape}
              title={isVertical ? 'Reshape to horizontal layout' : 'Reshape to vertical stacked layout'}
              className={`w-6 h-6 flex items-center justify-center rounded-md ${activeTimerTheme.windowBtnBg} ${activeTimerTheme.windowBtnHover} transition-colors cursor-pointer border border-current/20`}
            >
              {isVertical ? <Columns2 className="w-3.5 h-3.5" /> : <Rows2 className="w-3.5 h-3.5" />}
            </button>

            {/* Clean Close (Dock back to main app) */}
            <button
              id="floating-close-dock-btn"
              onClick={onClose}
              title="Dock back to main app"
              className={`w-6 h-6 flex items-center justify-center rounded-md ${activeTimerTheme.windowBtnBg} ${activeTimerTheme.windowBtnHover} transition-colors cursor-pointer border border-current/20`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Inline Theme Selection Tray (When theme button is clicked) */}
        {isThemePickerOpen && (
          <div
            className="absolute inset-x-2 top-10 bottom-2 z-50 rounded-xl p-3 flex flex-col backdrop-blur-md bg-black/90 text-white border border-white/20 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 shrink-0">
              <span className="text-xs font-bold tracking-tight">Select Timer Theme</span>
              <button
                onClick={() => setIsThemePickerOpen(false)}
                className="w-5 h-5 flex items-center justify-center rounded hover:bg-white/10 text-neutral-400 hover:text-white"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5 overflow-y-auto pr-1 flex-1">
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
                    className={`flex items-center gap-2 p-1.5 rounded-lg text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white/20 text-white font-semibold ring-1 ring-white/50'
                        : 'bg-white/5 text-neutral-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {/* Swatch preview */}
                    <div
                      className="w-4 h-4 rounded-full shrink-0 border border-white/20 flex items-center justify-center"
                      style={{ backgroundColor: item.swatches.card }}
                    >
                      <div
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ backgroundColor: item.swatches.digit }}
                      />
                    </div>
                    <span className="text-[11px] truncate">{item.name}</span>
                    {isSelected && <Check className="w-3 h-3 ml-auto text-emerald-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Clean Mechanical Split-Flap Timer Cards with True 3D Flip Animation */}
        <div
          className={`w-full flex-1 min-h-0 flex gap-2 items-center justify-center cursor-grab active:cursor-grabbing ${
            isVertical ? 'flex-col' : 'flex-row'
          }`}
          onMouseDown={(e) => handleDragStart(e.clientX, e.clientY)}
          onTouchStart={(e) => {
            if (e.touches[0]) handleDragStart(e.touches[0].clientX, e.touches[0].clientY);
          }}
        >
          {/* HOURS CARD (When duration >= 1 hour) */}
          {hours > 0 && (
            <div className="w-full h-full min-h-0 flex-1">
              <FlipLeafCard
                value={hoursStr}
                topLabel="HOURS"
                bottomLeftLabel={mode === 'focus' ? 'FOCUS' : 'REST'}
                timerTheme={activeTimerTheme}
              />
            </div>
          )}

          {/* MINUTES */}
          <div className="w-full h-full min-h-0 flex-1">
            <FlipLeafCard
              value={minutesStr}
              topLabel={hours > 0 ? 'MINS' : currentDateInfo.dateFormatted}
              bottomLeftLabel={hours > 0 ? currentDateInfo.ampm : (mode === 'focus' ? currentDateInfo.ampm : 'REST')}
              timerTheme={activeTimerTheme}
            />
          </div>

          {/* SECONDS */}
          <div className="w-full h-full min-h-0 flex-1">
            <FlipLeafCard
              value={secondsStr}
              topLabel={hours > 0 ? 'SECS' : currentDateInfo.dayName}
              bottomRightLabel={secondsStr}
              timerTheme={activeTimerTheme}
            />
          </div>
        </div>

        {/* Compact Controls & Status for Floating Widget */}
        <div
          className="w-full flex items-center justify-between mt-2 pt-1.5 border-t border-current/10 shrink-0 text-xs"
          onMouseDown={(e) => e.stopPropagation()}
        >
          {/* Mode Badge & Task */}
          <div className="flex items-center gap-1.5 min-w-0 overflow-hidden">
            <span
              className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                mode === 'focus' ? 'bg-blue-500/20 text-blue-400' : 'bg-emerald-500/20 text-emerald-400'
              }`}
            >
              {mode === 'focus' ? 'Focus' : 'Break'}
            </span>
            {task && (
              <span className="text-[10px] opacity-75 truncate max-w-[110px]" title={task}>
                {task}
              </span>
            )}
          </div>

          {/* Quick Play/Pause & Reset & Skip */}
          <div className="flex items-center gap-1 shrink-0 pr-4">
            {onResetTimer && (
              <button
                onClick={onResetTimer}
                title="Reset timer (R)"
                className={`w-5 h-5 flex items-center justify-center rounded ${activeTimerTheme.windowBtnBg} ${activeTimerTheme.windowBtnHover} transition-colors cursor-pointer text-current/70 hover:text-current`}
              >
                <RotateCcw className="w-2.5 h-2.5" />
              </button>
            )}

            {onToggleTimer && (
              <button
                onClick={onToggleTimer}
                title={isRunning ? 'Pause timer (Space)' : 'Start timer (Space)'}
                className={`h-5 px-2 flex items-center gap-1 rounded font-semibold text-[10px] ${
                  isRunning
                    ? `${activeTimerTheme.windowBtnBg} ${activeTimerTheme.windowBtnHover}`
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                } transition-colors cursor-pointer`}
              >
                {isRunning ? (
                  <>
                    <Pause className="w-2.5 h-2.5" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-2.5 h-2.5" />
                    <span>Start</span>
                  </>
                )}
              </button>
            )}

            {onSkipTimer && (
              <button
                onClick={onSkipTimer}
                title="Skip session (S)"
                className={`w-5 h-5 flex items-center justify-center rounded ${activeTimerTheme.windowBtnBg} ${activeTimerTheme.windowBtnHover} transition-colors cursor-pointer text-current/70 hover:text-current`}
              >
                <SkipForward className="w-2.5 h-2.5" />
              </button>
            )}
          </div>
        </div>

        {/* Bottom-Right Corner Drag-to-Resize Handle */}
        <div
          id="floating-resize-corner-handle"
          onMouseDown={handleResizeStart}
          onTouchStart={handleResizeStart}
          title="Click and drag to reshape & resize floating window"
          className="absolute bottom-1 right-1 w-4 h-4 cursor-nwse-resize flex items-center justify-center opacity-40 hover:opacity-100 transition-opacity select-none z-40"
        >
          <MoveDiagonal2 className="w-3 h-3 rotate-90" />
        </div>
      </div>
    </div>
  );
};
