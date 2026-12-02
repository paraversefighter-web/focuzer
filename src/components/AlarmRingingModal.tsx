import React, { useEffect, useRef } from 'react';
import { Bell, Clock, RotateCcw, X } from 'lucide-react';
import { StudyAlarm } from '../types';
import { ThemeConfig } from '../utils/theme';
import { startAlarmSound, playSoftClick } from '../utils/audio';

interface AlarmRingingModalProps {
  alarm: StudyAlarm;
  theme: ThemeConfig;
  onDismiss: () => void;
  onSnooze: (minutes: number) => void;
}

export const AlarmRingingModal: React.FC<AlarmRingingModalProps> = ({
  alarm,
  theme,
  onDismiss,
  onSnooze,
}) => {
  const soundHandleRef = useRef<{ stop: () => void } | null>(null);

  // Play continuous alarm loop while ringing
  useEffect(() => {
    soundHandleRef.current = startAlarmSound(alarm.sound, alarm.volume || 0.75);

    // Also trigger browser notification if allowed
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(`⏰ Alarm: ${alarm.label || 'Study Alarm'}`, {
          body: `It's ${alarm.time}! Time for your scheduled study session.`,
          icon: '/favicon.ico',
        });
      } catch {
        // Notification failed or not supported in this frame
      }
    }

    return () => {
      if (soundHandleRef.current) {
        soundHandleRef.current.stop();
        soundHandleRef.current = null;
      }
    };
  }, [alarm]);

  const handleDismiss = () => {
    playSoftClick(0.15);
    if (soundHandleRef.current) {
      soundHandleRef.current.stop();
    }
    onDismiss();
  };

  const handleSnooze = (minutes: number) => {
    playSoftClick(0.15);
    if (soundHandleRef.current) {
      soundHandleRef.current.stop();
    }
    onSnooze(minutes);
  };

  return (
    <div
      id="alarm-ringing-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div
        id="alarm-ringing-modal-card"
        className={`w-full max-w-md p-6 sm:p-8 rounded-3xl border shadow-2xl flex flex-col items-center text-center relative overflow-hidden ${theme.surface} ${theme.border} animate-in zoom-in-95`}
      >
        {/* Pulsing ambient rings */}
        <div className="absolute -top-16 -left-16 w-32 h-32 rounded-full bg-amber-500/20 blur-2xl animate-pulse pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-32 h-32 rounded-full bg-rose-500/20 blur-2xl animate-pulse pointer-events-none" />

        {/* Pulsing Bell Icon */}
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-amber-500/20 text-amber-500 flex items-center justify-center mb-4 relative">
          <span className="absolute inset-0 rounded-full bg-amber-500/30 animate-ping" />
          <Bell className="w-8 h-8 sm:w-10 sm:h-10 fill-current animate-bounce" />
        </div>

        {/* Time display */}
        <div className="font-mono-numbers text-5xl sm:text-6xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 mb-2">
          {alarm.time}
        </div>

        {/* Alarm Label */}
        <h3 className="text-base sm:text-lg font-bold text-neutral-800 dark:text-neutral-100 mb-1">
          {alarm.label || 'Study Focus Alarm'}
        </h3>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-6">
          Scheduled alarm ringing · {alarm.sound.replace('-', ' ')}
        </p>

        {/* Action buttons */}
        <div className="w-full flex flex-col gap-2.5">
          {/* Primary Dismiss Button */}
          <button
            id="alarm-dismiss-btn"
            type="button"
            onClick={handleDismiss}
            className="w-full py-3.5 px-6 rounded-2xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm sm:text-base shadow-lg hover:shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <X className="w-5 h-5" />
            <span>Dismiss Alarm</span>
          </button>

          {/* Snooze options */}
          <div className="flex items-center gap-2 w-full">
            <button
              id="alarm-snooze-5m-btn"
              type="button"
              onClick={() => handleSnooze(5)}
              className={`flex-1 py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${theme.surface} ${theme.border} hover:bg-neutral-200 dark:hover:bg-neutral-800`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Snooze 5 min</span>
            </button>
            <button
              id="alarm-snooze-10m-btn"
              type="button"
              onClick={() => handleSnooze(10)}
              className={`flex-1 py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${theme.surface} ${theme.border} hover:bg-neutral-200 dark:hover:bg-neutral-800`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Snooze 10 min</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
