import React, { useState, useEffect, useMemo } from 'react';
import {
  Bell,
  Clock,
  Plus,
  Trash2,
  Edit2,
  Volume2,
  VolumeX,
  Check,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import { StudyAlarm, AlarmSound } from '../types';
import { ThemeConfig } from '../utils/theme';
import { previewAlarmSound, playSoftClick } from '../utils/audio';

interface AlarmViewProps {
  alarms: StudyAlarm[];
  onSaveAlarms: (alarms: StudyAlarm[]) => void;
  theme: ThemeConfig;
}

const SOUND_OPTIONS: { id: AlarmSound; label: string; desc: string }[] = [
  { id: 'gentle-bell', label: 'Tibetan Singing Bowl', desc: 'Harmonic, peaceful meditative resonance' },
  { id: 'digital-alarm', label: 'Retro Digital Beep', desc: 'Classic 4-pulse sharp wrist alarm' },
  { id: 'marimba', label: 'Acoustic Marimba', desc: 'Warm, cheerful ascending wooden chime' },
  { id: 'clock-bell', label: 'Grandfather Bell', desc: 'Mechanical two-tone Ding-Dong chime' },
  { id: 'cosmic-chime', label: 'Celestial Shimmer', desc: 'Ambient shimmering harmonic chord' },
];

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const AlarmView: React.FC<AlarmViewProps> = ({
  alarms,
  onSaveAlarms,
  theme,
}) => {
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  const [editingAlarm, setEditingAlarm] = useState<StudyAlarm | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [notificationPermission, setNotificationPermission] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );

  // Form states
  const [formTime, setFormTime] = useState<string>('08:30');
  const [formLabel, setFormLabel] = useState<string>('');
  const [formDays, setFormDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [formSound, setFormSound] = useState<AlarmSound>('gentle-bell');
  const [formVolume, setFormVolume] = useState<number>(0.75);

  // Keep current time updated every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const requestNotification = async () => {
    if (typeof Notification !== 'undefined' && Notification.requestPermission) {
      const perm = await Notification.requestPermission();
      setNotificationPermission(perm);
    }
  };

  // Find next alarm time
  const nextAlarmInfo = useMemo(() => {
    const enabledAlarms = alarms.filter((a) => a.enabled);
    if (enabledAlarms.length === 0) return null;

    const now = currentTime;
    const currentDay = now.getDay();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    let closestDiff = Infinity;
    let closestAlarm: StudyAlarm | null = null;

    enabledAlarms.forEach((alarm) => {
      const [ah, am] = alarm.time.split(':').map(Number);
      const alarmMinutes = ah * 60 + am;

      // Check if alarm repeats on days
      if (alarm.days.length === 0) {
        // One-time alarm: either today if in future, or tomorrow
        let diff = alarmMinutes - currentMinutes;
        if (diff <= 0) diff += 24 * 60; // next day
        if (diff < closestDiff) {
          closestDiff = diff;
          closestAlarm = alarm;
        }
      } else {
        // Check upcoming 7 days
        for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
          const checkDay = (currentDay + dayOffset) % 7;
          if (alarm.days.includes(checkDay)) {
            let diff = dayOffset * 24 * 60 + (alarmMinutes - currentMinutes);
            if (diff > 0 && diff < closestDiff) {
              closestDiff = diff;
              closestAlarm = alarm;
            }
          }
        }
      }
    });

    if (!closestAlarm) return null;

    const hours = Math.floor(closestDiff / 60);
    const mins = closestDiff % 60;
    const diffStr =
      hours > 0
        ? `in ${hours} hr${hours > 1 ? 's' : ''} ${mins > 0 ? `${mins}m` : ''}`
        : `in ${mins} minute${mins !== 1 ? 's' : ''}`;

    return {
      alarm: closestAlarm as StudyAlarm,
      diffStr,
    };
  }, [alarms, currentTime]);

  const handleToggleAlarm = (id: string) => {
    playSoftClick(0.1);
    const updated = alarms.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a));
    onSaveAlarms(updated);
  };

  const handleDeleteAlarm = (id: string) => {
    playSoftClick(0.1);
    const updated = alarms.filter((a) => a.id !== id);
    onSaveAlarms(updated);
  };

  const handleOpenCreateModal = () => {
    playSoftClick(0.1);
    setEditingAlarm(null);
    const now = new Date();
    // Default to 30 mins from now
    const next = new Date(now.getTime() + 30 * 60 * 1000);
    const pad = (n: number) => String(n).padStart(2, '0');
    setFormTime(`${pad(next.getHours())}:${pad(next.getMinutes())}`);
    setFormLabel('');
    setFormDays([1, 2, 3, 4, 5]);
    setFormSound('gentle-bell');
    setFormVolume(0.75);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (alarm: StudyAlarm) => {
    playSoftClick(0.1);
    setEditingAlarm(alarm);
    setFormTime(alarm.time);
    setFormLabel(alarm.label);
    setFormDays(alarm.days);
    setFormSound(alarm.sound);
    setFormVolume(alarm.volume || 0.75);
    setIsModalOpen(true);
  };

  const handleSaveAlarmForm = (e: React.FormEvent) => {
    e.preventDefault();
    playSoftClick(0.15);

    if (editingAlarm) {
      // Update
      const updated = alarms.map((a) =>
        a.id === editingAlarm.id
          ? {
              ...a,
              time: formTime,
              label: formLabel.trim() || 'Study Focus Alarm',
              days: formDays,
              sound: formSound,
              volume: formVolume,
              enabled: true,
            }
          : a
      );
      onSaveAlarms(updated);
    } else {
      // Create new
      const newAlarm: StudyAlarm = {
        id: 'alarm_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
        time: formTime,
        label: formLabel.trim() || 'Study Focus Alarm',
        enabled: true,
        days: formDays,
        sound: formSound,
        volume: formVolume,
        createdAt: new Date().toISOString(),
      };
      onSaveAlarms([newAlarm, ...alarms]);
    }

    setIsModalOpen(false);
  };

  // Quick preset button handler (e.g. +15m, +30m, +45m, +60m)
  const handleAddQuickPreset = (offsetMinutes: number, label: string) => {
    playSoftClick(0.15);
    const target = new Date(currentTime.getTime() + offsetMinutes * 60 * 1000);
    const pad = (n: number) => String(n).padStart(2, '0');
    const timeStr = `${pad(target.getHours())}:${pad(target.getMinutes())}`;

    const newAlarm: StudyAlarm = {
      id: 'alarm_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      time: timeStr,
      label,
      enabled: true,
      days: [], // One-time
      sound: 'gentle-bell',
      volume: 0.75,
      createdAt: new Date().toISOString(),
    };

    onSaveAlarms([newAlarm, ...alarms]);
  };

  const formatTimeString = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  };

  const formatDateString = (date: Date) => {
    return date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
  };

  return (
    <div
      id="alarm-view-container"
      className="w-full max-w-2xl flex flex-col items-center justify-center animate-in fade-in duration-300"
    >
      {/* Real-time Clock Card */}
      <div
        className={`w-full p-6 sm:p-8 rounded-3xl border shadow-lg flex flex-col items-center text-center transition-all ${theme.surface} ${theme.border} mb-6`}
      >
        <div className="text-xs uppercase tracking-widest text-neutral-500 dark:text-neutral-400 font-semibold mb-1">
          {formatDateString(currentTime)}
        </div>
        <div className="font-mono-numbers text-5xl sm:text-7xl font-bold tracking-tight text-neutral-900 dark:text-neutral-50 my-1">
          {formatTimeString(currentTime)}
        </div>

        {/* Next Alarm Banner */}
        {nextAlarmInfo ? (
          <div className="mt-3 py-1.5 px-3.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs font-medium flex items-center gap-2">
            <Bell className="w-3.5 h-3.5 text-amber-500 fill-current animate-pulse" />
            <span>
              Next alarm <strong>{nextAlarmInfo.diffStr}</strong> at {nextAlarmInfo.alarm.time} ·{' '}
              {nextAlarmInfo.alarm.label}
            </span>
          </div>
        ) : (
          <div className="mt-3 text-xs text-neutral-500 dark:text-neutral-400">
            No active alarms scheduled
          </div>
        )}

        {/* Quick Alarm Presets */}
        <div className="mt-6 w-full pt-4 border-t border-neutral-200/60 dark:border-neutral-800/60 flex flex-col items-center">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-2.5">
            Quick Study Alarms
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => handleAddQuickPreset(15, '15-min Sprint Wrap-up')}
              className="px-3 py-1.5 rounded-xl border text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all cursor-pointer border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300"
            >
              +15m Sprint
            </button>
            <button
              type="button"
              onClick={() => handleAddQuickPreset(25, '25-min Pomodoro Alarm')}
              className="px-3 py-1.5 rounded-xl border text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all cursor-pointer border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300"
            >
              +25m Focus
            </button>
            <button
              type="button"
              onClick={() => handleAddQuickPreset(45, '45-min Deep Block')}
              className="px-3 py-1.5 rounded-xl border text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all cursor-pointer border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300"
            >
              +45m Deep
            </button>
            <button
              type="button"
              onClick={() => handleAddQuickPreset(60, '1-Hour Milestone')}
              className="px-3 py-1.5 rounded-xl border text-xs font-semibold hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-all cursor-pointer border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300"
            >
              +1 Hour
            </button>
          </div>
        </div>

        {/* Browser Notification Permission Banner if not yet granted */}
        {notificationPermission === 'default' && (
          <button
            type="button"
            onClick={requestNotification}
            className="mt-4 text-[11px] text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1.5 cursor-pointer"
          >
            <Bell className="w-3 h-3" />
            <span>Enable background notifications to ring even if tab is inactive</span>
          </button>
        )}
      </div>

      {/* Alarms Header and Add Button */}
      <div className="w-full flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-neutral-500" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
            Study Alarms ({alarms.length})
          </h2>
        </div>
        <button
          id="add-alarm-btn"
          type="button"
          onClick={handleOpenCreateModal}
          className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Alarm</span>
        </button>
      </div>

      {/* Alarms List */}
      <div className="w-full flex flex-col gap-3">
        {alarms.length === 0 ? (
          <div
            className={`w-full p-8 rounded-2xl border text-center ${theme.surface} ${theme.border} text-neutral-500`}
          >
            <Bell className="w-8 h-8 mx-auto mb-2 opacity-40" />
            <p className="text-xs font-medium">No alarms set yet.</p>
            <p className="text-[11px] opacity-75 mt-1">
              Click &quot;New Alarm&quot; or use the quick presets above to set your first reminder.
            </p>
          </div>
        ) : (
          alarms.map((alarm) => {
            const hasDays = alarm.days && alarm.days.length > 0;
            const isEveryday = hasDays && alarm.days.length === 7;
            const isWeekdays =
              hasDays &&
              alarm.days.length === 5 &&
              [1, 2, 3, 4, 5].every((d) => alarm.days.includes(d));

            return (
              <div
                key={alarm.id}
                className={`w-full p-4 sm:p-5 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                  theme.surface
                } ${theme.border} ${
                  alarm.enabled
                    ? 'border-l-4 border-l-amber-500'
                    : 'opacity-60 border-l-4 border-l-neutral-300 dark:border-l-neutral-700'
                }`}
              >
                {/* Left info */}
                <div className="flex flex-col gap-1 min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono-numbers text-2xl sm:text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100">
                      {alarm.time}
                    </span>
                    <button
                      type="button"
                      onClick={() => previewAlarmSound(alarm.sound, alarm.volume)}
                      className="p-1 rounded-md text-neutral-400 hover:text-amber-500 transition-colors cursor-pointer"
                      title={`Preview sound: ${alarm.sound}`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-xs font-medium text-neutral-800 dark:text-neutral-200 truncate">
                    {alarm.label}
                  </div>

                  {/* Repeat Days or Once tag */}
                  <div className="text-[11px] text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5 flex-wrap">
                    {isEveryday ? (
                      <span>Every day</span>
                    ) : isWeekdays ? (
                      <span>Weekdays (Mon-Fri)</span>
                    ) : hasDays ? (
                      <span>
                        {alarm.days
                          .slice()
                          .sort()
                          .map((d) => DAY_LABELS[d])
                          .join(', ')}
                      </span>
                    ) : (
                      <span>One-time alarm</span>
                    )}
                    <span>·</span>
                    <span className="capitalize">{alarm.sound.replace('-', ' ')}</span>
                  </div>
                </div>

                {/* Right Controls */}
                <div className="flex items-center gap-3 shrink-0">
                  {/* Toggle Switch */}
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={alarm.enabled}
                      onChange={() => handleToggleAlarm(alarm.id)}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-neutral-300 dark:bg-neutral-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                  </label>

                  {/* Edit button */}
                  <button
                    type="button"
                    onClick={() => handleOpenEditModal(alarm)}
                    className="p-1.5 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 transition-colors cursor-pointer"
                    title="Edit alarm"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>

                  {/* Delete button */}
                  <button
                    type="button"
                    onClick={() => handleDeleteAlarm(alarm.id)}
                    className="p-1.5 rounded-lg hover:bg-rose-500/20 text-neutral-400 hover:text-rose-500 transition-colors cursor-pointer"
                    title="Delete alarm"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Alarm Modal */}
      {isModalOpen && (
        <div
          id="alarm-modal-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in"
        >
          <div
            id="alarm-modal-card"
            className={`w-full max-w-md p-6 rounded-3xl border shadow-2xl ${theme.surface} ${theme.border} animate-in zoom-in-95`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200/60 dark:border-neutral-800/60">
              <h3 className="text-base font-bold text-neutral-900 dark:text-neutral-100">
                {editingAlarm ? 'Edit Study Alarm' : 'Set New Study Alarm'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAlarmForm} className="mt-4 flex flex-col gap-4">
              {/* Time Picker */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Alarm Time
                </label>
                <input
                  type="time"
                  required
                  value={formTime}
                  onChange={(e) => setFormTime(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-800/80 font-mono-numbers text-2xl font-bold text-neutral-900 dark:text-neutral-50 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {/* Label */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1.5">
                  Alarm Purpose / Label
                </label>
                <input
                  type="text"
                  placeholder="e.g. Wrap-up Study Block, Live Class, Stretch"
                  value={formLabel}
                  onChange={(e) => setFormLabel(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-800 text-xs font-medium text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                {/* Suggestions */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {[
                    'Daily Study Wrap-up',
                    'Math / Coding Sprint',
                    'Review Flashcards',
                    'Stand up & Stretch',
                  ].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setFormLabel(s)}
                      className="px-2 py-0.5 rounded-lg border border-neutral-200 dark:border-neutral-800 text-[10px] text-neutral-600 dark:text-neutral-400 hover:border-amber-500 cursor-pointer"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Repeat Days */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    Repeat Days
                  </label>
                  <div className="flex items-center gap-1.5 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setFormDays([1, 2, 3, 4, 5])}
                      className="text-amber-600 hover:underline cursor-pointer"
                    >
                      Weekdays
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => setFormDays([0, 1, 2, 3, 4, 5, 6])}
                      className="text-amber-600 hover:underline cursor-pointer"
                    >
                      Every day
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => setFormDays([])}
                      className="text-amber-600 hover:underline cursor-pointer"
                    >
                      Once
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {DAY_LABELS.map((label, idx) => {
                    const isSelected = formDays.includes(idx);
                    return (
                      <button
                        key={label}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setFormDays(formDays.filter((d) => d !== idx));
                          } else {
                            setFormDays([...formDays, idx]);
                          }
                        }}
                        className={`py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-amber-600 text-white shadow-xs'
                            : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-700'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sound Ringtone Picker */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    Alarm Sound
                  </label>
                  <button
                    type="button"
                    onClick={() => previewAlarmSound(formSound, formVolume)}
                    className="text-xs text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 cursor-pointer font-medium"
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>Test Sound</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-1.5">
                  {SOUND_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setFormSound(opt.id);
                        previewAlarmSound(opt.id, formVolume);
                      }}
                      className={`p-2 rounded-xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                        formSound === opt.id
                          ? 'bg-amber-500/15 border-amber-500 text-amber-900 dark:text-amber-200'
                          : 'border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold">{opt.label}</div>
                        <div className="text-[10px] opacity-75">{opt.desc}</div>
                      </div>
                      {formSound === opt.id && <Check className="w-4 h-4 text-amber-600 shrink-0" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Volume Slider */}
              <div>
                <div className="flex items-center justify-between text-xs mb-1 text-neutral-500">
                  <span className="font-semibold uppercase tracking-wider">Alarm Volume</span>
                  <span className="font-mono-numbers">{Math.round(formVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min="0.2"
                  max="1.0"
                  step="0.05"
                  value={formVolume}
                  onChange={(e) => setFormVolume(parseFloat(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-200/60 dark:border-neutral-800/60">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
                >
                  {editingAlarm ? 'Save Changes' : 'Create Alarm'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
