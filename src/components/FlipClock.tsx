import React, { useEffect, useRef } from 'react';
import { FlipCard } from './FlipCard';
import { playFlipFlapSound } from '../utils/audio';
import { TimerThemeConfig } from '../utils/theme';

interface FlipClockProps {
  timeLeft: number; // in seconds
  isRunning: boolean;
  soundEnabled?: boolean;
  mechanicalSoundEnabled?: boolean;
  className?: string;
  timerTheme?: TimerThemeConfig;
}

export const FlipClock: React.FC<FlipClockProps> = ({
  timeLeft,
  isRunning,
  soundEnabled = true,
  mechanicalSoundEnabled = true,
  className = '',
  timerTheme,
}) => {
  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;

  const hoursStr = String(hours).padStart(2, '0');
  const minutesStr = String(minutes).padStart(2, '0');
  const secondsStr = String(seconds).padStart(2, '0');

  const prevTimeLeftRef = useRef<number>(timeLeft);

  // Play realistic mechanical flip sound on seconds change when running
  useEffect(() => {
    if (isRunning && prevTimeLeftRef.current !== timeLeft) {
      if (soundEnabled && mechanicalSoundEnabled) {
        playFlipFlapSound(0.12);
      }
    }
    prevTimeLeftRef.current = timeLeft;
  }, [timeLeft, isRunning, soundEnabled, mechanicalSoundEnabled]);

  const hasHours = hours > 0;

  return (
    <div
      id="retro-flip-clock"
      className={`flex items-center justify-center gap-2 xs:gap-3 sm:gap-4 md:gap-6 select-none py-2 transition-all ${className}`}
    >
      {/* Hours Flip Card (Visible when duration >= 1 hour, e.g. 8-10 hours) */}
      {hasHours && (
        <FlipCard
          value={hoursStr}
          label="HOURS"
          animateOnChange={isRunning || Math.abs(prevTimeLeftRef.current - timeLeft) >= 3600}
          timerTheme={timerTheme}
          size="compact"
        />
      )}

      {/* Minutes Flip Card */}
      <FlipCard
        value={minutesStr}
        label="MINUTES"
        animateOnChange={isRunning || Math.abs(prevTimeLeftRef.current - timeLeft) >= 1}
        timerTheme={timerTheme}
        size={hasHours ? 'compact' : 'normal'}
      />

      {/* Seconds Flip Card */}
      <FlipCard
        value={secondsStr}
        label="SECONDS"
        animateOnChange={isRunning || Math.abs(prevTimeLeftRef.current - timeLeft) > 0}
        timerTheme={timerTheme}
        size={hasHours ? 'compact' : 'normal'}
      />
    </div>
  );
};
