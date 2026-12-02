import React, { useEffect, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { ThemeConfig } from '../utils/theme';
import { playBreathingTone } from '../utils/audio';

interface BreathingCueOverlayProps {
  onComplete: () => void;
  onCancel: () => void;
  theme: ThemeConfig;
  soundEnabled: boolean;
}

export const BreathingCueOverlay: React.FC<BreathingCueOverlayProps> = ({
  onComplete,
  onCancel,
  theme,
  soundEnabled,
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState(3);
  const [phase, setPhase] = useState<'inhale' | 'exhale'>('inhale');

  useEffect(() => {
    // Initial sound
    if (soundEnabled) {
      playBreathingTone('inhale', 0.2);
    }

    // Step down seconds
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setTimeout(onComplete, 300);
          return 0;
        }
        if (prev === 2) {
          setPhase('exhale');
          if (soundEnabled) {
            playBreathingTone('exhale', 0.2);
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [onComplete, soundEnabled]);

  // Keyboard escape or space to skip immediately
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        onComplete();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onComplete, onCancel]);

  return (
    <div
      id="breathing-cue-overlay"
      className="absolute inset-0 z-30 flex flex-col items-center justify-center rounded-3xl backdrop-blur-md bg-black/35 animate-in fade-in duration-300 select-none"
    >
      {/* Cancel / Skip button in corner */}
      <button
        id="breathing-cue-cancel-btn"
        onClick={onCancel}
        className="absolute top-3 right-3 p-2 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
        title="Cancel (Esc)"
      >
        <X className="w-4 h-4" />
      </button>

      {/* Breathing Sphere & Mandala */}
      <div className="relative w-48 h-48 flex items-center justify-center">
        {/* Outer pulsating aura */}
        <div
          className={`absolute rounded-full transition-all duration-1000 ease-in-out ${
            phase === 'inhale'
              ? 'w-44 h-44 opacity-30 scale-110'
              : 'w-28 h-28 opacity-15 scale-95'
          } ${theme.activeIndicator}`}
        />

        {/* Mid ripple */}
        <div
          className={`absolute rounded-full border-2 border-dashed transition-all duration-1000 ease-in-out ${
            phase === 'inhale' ? 'w-36 h-36 opacity-60 scale-105' : 'w-24 h-24 opacity-30 scale-90'
          } ${theme.border}`}
        />

        {/* Inner solid core sphere */}
        <div
          className={`relative rounded-full flex flex-col items-center justify-center shadow-2xl transition-all duration-1000 ease-in-out ${
            phase === 'inhale' ? 'w-28 h-28 scale-110' : 'w-20 h-20 scale-95'
          } ${theme.buttonPrimary} ${theme.buttonPrimaryText}`}
        >
          <span className="font-mono-numbers text-3xl font-light">
            {secondsRemaining > 0 ? secondsRemaining : '✓'}
          </span>
        </div>
      </div>

      {/* Guided Cue Text */}
      <div className="text-center mt-6 px-4">
        <div className="flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-white/90 mb-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>{phase === 'inhale' ? 'Inhale deeply...' : 'Exhale & settle into flow...'}</span>
        </div>
        <p className="text-[11px] text-white/60 max-w-xs">
          Take a slow, grounding breath before deep focus begins
        </p>
      </div>

      {/* Skip button */}
      <button
        id="breathing-cue-skip-btn"
        onClick={onComplete}
        className="mt-5 px-4 py-1.5 rounded-full text-[11px] font-medium tracking-wider uppercase text-white/70 hover:text-white bg-white/10 hover:bg-white/20 border border-white/20 transition-all cursor-pointer"
      >
        Skip & Start Now (Space)
      </button>
    </div>
  );
};
