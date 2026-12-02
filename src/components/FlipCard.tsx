import React, { useState, useEffect, useRef } from 'react';
import { TimerThemeConfig, getTimerTheme } from '../utils/theme';

interface FlipCardProps {
  value: string; // 2-digit formatted string, e.g. "20", "46"
  label?: string; // Optional label e.g. "MINUTES", "SECONDS"
  animateOnChange?: boolean;
  timerTheme?: TimerThemeConfig;
  size?: 'normal' | 'compact';
}

export const FlipCard: React.FC<FlipCardProps> = ({
  value,
  label,
  animateOnChange = true,
  timerTheme,
  size = 'normal',
}) => {
  const [currentVal, setCurrentVal] = useState<string>(value);
  const [prevVal, setPrevVal] = useState<string>(value);
  const [isFlipping, setIsFlipping] = useState<boolean>(false);
  const animTimeoutRef = useRef<number | null>(null);

  const t = timerTheme || getTimerTheme('minimal-dark');
  const isCompact = size === 'compact';

  const containerSizeClass = isCompact
    ? 'w-[92px] h-[116px] xs:w-[108px] xs:h-[134px] sm:w-[138px] sm:h-[170px] md:w-[170px] md:h-[208px] lg:w-[192px] lg:h-[232px]'
    : 'w-[130px] h-[155px] xs:w-[145px] xs:h-[175px] sm:w-[180px] sm:h-[215px] md:w-[220px] md:h-[265px] lg:w-[245px] lg:h-[295px]';

  const digitTextClass = isCompact
    ? 'font-flip font-bold text-4xl xs:text-5xl sm:text-6xl md:text-7xl lg:text-[88px] tracking-tight antialiased select-none'
    : 'font-flip font-bold text-6xl xs:text-7xl sm:text-8xl md:text-[110px] lg:text-[124px] tracking-tight antialiased select-none';

  useEffect(() => {
    if (value !== currentVal) {
      if (animateOnChange) {
        setPrevVal(currentVal);
        setCurrentVal(value);
        setIsFlipping(true);

        if (animTimeoutRef.current) {
          window.clearTimeout(animTimeoutRef.current);
        }

        animTimeoutRef.current = window.setTimeout(() => {
          setIsFlipping(false);
          setPrevVal(value);
        }, 390);
      } else {
        setCurrentVal(value);
        setPrevVal(value);
        setIsFlipping(false);
      }
    }
  }, [value, currentVal, animateOnChange]);

  useEffect(() => {
    return () => {
      if (animTimeoutRef.current) {
        window.clearTimeout(animTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="flex flex-col items-center">
      {/* 3D Flip Card Container */}
      <div
        className={`relative perspective-1000 select-none ${containerSizeClass}`}
      >
        {/* Outer Shadow & Glow */}
        <div
          className={`absolute inset-0 rounded-[22px] sm:rounded-[28px] md:rounded-[34px] pointer-events-none ${
            t.isLight
              ? 'shadow-[0_16px_35px_rgba(0,0,0,0.12)]'
              : 'shadow-[0_20px_45px_rgba(0,0,0,0.65)]'
          }`}
        />

        {/* Outer Shell / Card Frame */}
        <div
          style={{ backgroundColor: t.cardFrameBg }}
          className={`relative w-full h-full rounded-[22px] sm:rounded-[28px] md:rounded-[34px] border ${t.cardBorder} overflow-hidden shadow-inner transition-colors duration-300`}
        >
          {/* ======================================================== */}
          {/* 1. STATIC TOP HALF (Always displays current new value)   */}
          {/* ======================================================== */}
          <div
            className={`absolute top-0 left-0 w-full h-1/2 overflow-hidden rounded-t-[21px] sm:rounded-t-[27px] md:rounded-t-[33px] bg-gradient-to-b ${t.cardTopGradient} border-b ${
              t.isLight ? 'border-black/10' : 'border-black/80'
            }`}
          >
            <div className="absolute inset-0 h-[200%] top-0 flex items-center justify-center">
              <span
                style={{ color: t.digitColor }}
                className={`${digitTextClass} ${t.digitShadow || 'drop-shadow-sm'}`}
              >
                {currentVal}
              </span>
            </div>
            {/* Top flap highlight */}
            <div
              className={`absolute inset-0 bg-gradient-to-b ${
                t.isLight ? 'from-white/[0.25]' : 'from-white/[0.07]'
              } to-transparent pointer-events-none`}
            />
          </div>

          {/* ======================================================== */}
          {/* 2. STATIC BOTTOM HALF (Shows previous value while flipping) */}
          {/* ======================================================== */}
          <div
            className={`absolute bottom-0 left-0 w-full h-1/2 overflow-hidden rounded-b-[21px] sm:rounded-b-[27px] md:rounded-b-[33px] bg-gradient-to-b ${t.cardBottomGradient} border-t ${
              t.isLight ? 'border-black/5' : 'border-white/[0.03]'
            }`}
          >
            <div className="absolute inset-0 h-[200%] -top-[100%] flex items-center justify-center">
              <span
                style={{ color: t.digitColor }}
                className={`${digitTextClass} ${t.digitShadow || 'drop-shadow-sm'}`}
              >
                {isFlipping ? prevVal : currentVal}
              </span>
            </div>
            {/* Bottom flap shadow near crease */}
            <div
              className={`absolute top-0 left-0 right-0 h-4 bg-gradient-to-b ${
                t.isLight ? 'from-black/15' : 'from-black/50'
              } to-transparent pointer-events-none`}
            />
            {/* Dynamic contact shadow from falling top flap */}
            {isFlipping && (
              <div className="absolute top-0 left-0 right-0 h-full bg-gradient-to-b from-black/50 via-black/20 to-transparent animate-contact-shadow pointer-events-none" />
            )}
          </div>

          {/* ======================================================== */}
          {/* 3. FLIPPING TOP LEAF (Rotates down from 0 to -90 deg)     */}
          {/* ======================================================== */}
          {isFlipping && (
            <div
              key={`top-${currentVal}`}
              className={`absolute top-0 left-0 w-full h-1/2 overflow-hidden rounded-t-[21px] sm:rounded-t-[27px] md:rounded-t-[33px] bg-gradient-to-b ${t.cardTopGradient} border-b ${
                t.isLight ? 'border-black/15' : 'border-black/90'
              } animate-flip-top z-10`}
            >
              <div className="absolute inset-0 h-[200%] top-0 flex items-center justify-center">
                <span
                  style={{ color: t.digitColor }}
                  className={`${digitTextClass} ${t.digitShadow || ''}`}
                >
                  {prevVal}
                </span>
              </div>
              <div
                className={`absolute inset-0 bg-gradient-to-b ${
                  t.isLight ? 'from-white/[0.25]' : 'from-white/[0.07]'
                } to-transparent pointer-events-none`}
              />
              <div
                className={`absolute inset-0 bg-gradient-to-b from-transparent ${
                  t.isLight ? 'to-black/40' : 'to-black/85'
                } animate-flip-shadow-in pointer-events-none`}
              />
              {/* Subtle plastic leaf edge border at cut line */}
              <div className="absolute bottom-0 inset-x-0 h-[1px] bg-white/10 pointer-events-none" />
            </div>
          )}

          {/* ======================================================== */}
          {/* 4. FLIPPING BOTTOM LEAF (Rotates in from 90 to 0 deg with bounce) */}
          {/* ======================================================== */}
          {isFlipping && (
            <div
              key={`bottom-${currentVal}`}
              className={`absolute bottom-0 left-0 w-full h-1/2 overflow-hidden rounded-b-[21px] sm:rounded-b-[27px] md:rounded-b-[33px] bg-gradient-to-b ${t.cardBottomGradient} border-t ${
                t.isLight ? 'border-black/5' : 'border-white/[0.03]'
              } animate-flip-bottom z-10`}
            >
              <div className="absolute inset-0 h-[200%] -top-[100%] flex items-center justify-center">
                <span
                  style={{ color: t.digitColor }}
                  className={`${digitTextClass} ${t.digitShadow || ''}`}
                >
                  {currentVal}
                </span>
              </div>
              {/* Emerging shadow from hinge */}
              <div
                className={`absolute inset-0 bg-gradient-to-b ${
                  t.isLight ? 'from-black/35' : 'from-black/80'
                } to-transparent animate-flip-shadow-out pointer-events-none`}
              />
              {/* Specular sheen flash when leaf slaps flat into ambient light */}
              <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-white/10 to-transparent animate-flip-sheen pointer-events-none" />
              {/* Subtle top edge border */}
              <div className="absolute top-0 inset-x-0 h-[1px] bg-black/40 pointer-events-none" />
            </div>
          )}

          {/* ======================================================== */}
          {/* 5. MECHANICAL HINGE SEAM & SIDE NOTCHES                   */}
          {/* ======================================================== */}
          {/* Recessed Horizontal Split Line */}
          <div
            style={{ backgroundColor: t.seamColor }}
            className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-[2px] z-20 pointer-events-none shadow-[0_1px_1px_rgba(255,255,255,0.08),inset_0_1px_2px_rgba(0,0,0,0.8)]"
          />

          {/* Left Side Mechanical Flap Notches & Metal Axle Pin */}
          <div
            style={{ backgroundColor: t.notchColor }}
            className="absolute left-0 top-1/2 -translate-y-1/2 w-2.5 sm:w-3 md:w-3.5 h-6 sm:h-7 md:h-9 rounded-r-md z-30 shadow-md border-r border-y border-white/10 flex items-center justify-center pointer-events-none"
            title="Hinge notch & axle pin"
          >
            <div className="w-1 sm:w-1.5 h-1 sm:h-1.5 rounded-full bg-neutral-900/60 dark:bg-neutral-950/80 border border-white/20 shadow-inner" />
          </div>

          {/* Right Side Mechanical Flap Notches & Metal Axle Pin */}
          <div
            style={{ backgroundColor: t.notchColor }}
            className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 sm:w-3 md:w-3.5 h-6 sm:h-7 md:h-9 rounded-l-md z-30 shadow-md border-l border-y border-white/10 flex items-center justify-center pointer-events-none"
            title="Hinge notch & axle pin"
          >
            <div className="w-1 sm:w-1.5 h-1 sm:h-1.5 rounded-full bg-neutral-900/60 dark:bg-neutral-950/80 border border-white/20 shadow-inner" />
          </div>
        </div>
      </div>

      {/* Optional Subtitle / Label */}
      {label && (
        <span
          className={`text-[10px] sm:text-xs font-semibold uppercase tracking-[0.25em] mt-3 ${t.topLabelColor}`}
        >
          {label}
        </span>
      )}
    </div>
  );
};
