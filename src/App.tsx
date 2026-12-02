import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Settings,
  Maximize2,
  Minimize2,
  HelpCircle,
  Eye,
  EyeOff,
  Sparkles,
  BookOpen,
  Palette,
  Flame,
  CheckSquare,
  Users,
  PictureInPicture2,
  Monitor,
  ExternalLink,
  X,
  Clock,
  Fingerprint,
  Activity,
  CheckCircle2,
  Timer,
  Bell,
  History,
} from 'lucide-react';
import {
  TimerMode,
  TimerSettings,
  FocusSession,
  FocusAttempt,
  DailyStats,
  SoundType,
  AmbientLayerId,
  AmbientLayers,
  ThemeId,
  StreakData,
  StreakMilestone,
  CompletedTask,
  StudyHistoryNote,
  TimeCapsuleNote,
  CapsuleAnswer,
  SessionEvent,
  SessionReplayData,
  AppTab,
  StudyAlarm,
} from './types';
import { THEMES, ThemeConfig, getTimerTheme } from './utils/theme';
import {
  loadSettings,
  saveSettings,
  loadSessions,
  saveSession,
  loadActiveTask,
  saveActiveTask,
  getTodayStats,
  DEFAULT_SETTINGS,
  loadCompletedTasks,
  addCompletedTask,
  updateCompletedTask,
  deleteCompletedTask,
  clearCompletedTasks,
  loadStudyNotes,
  saveStudyNotes,
  addStudyNote,
  updateStudyNote,
  deleteStudyNote,
  clearStudyNotes,
  loadTimeCapsules,
  createTimeCapsule,
  updateTimeCapsule,
  deleteTimeCapsule,
  getDueTimeCapsules,
  initTimeCapsulesWithSampleIfNeeded,
  loadAlarms,
  saveAlarms,
} from './utils/storage';
import {
  calculateStreakAndMilestones,
  generateSampleActivity,
} from './utils/streakAndHeatmap';
import {
  playChime,
  playSoftClick,
  startAmbientSound,
  stopAmbientSound,
  setAmbientVolume,
  updateAmbientLayers,
  stopAllAmbientSounds,
} from './utils/audio';
import {
  getTimeOfDay,
  loadFocusAttempts,
  saveFocusAttempt,
  clearFocusAttempts,
  analyzeHabits,
  getSmartSuggestion,
} from './utils/adaptiveEngine';
import { useStudyRoom } from './hooks/useStudyRoom';

import { ModeSelector } from './components/ModeSelector';
import { TimerDisplay } from './components/TimerDisplay';
import { TaskInput } from './components/TaskInput';
import { AmbientSoundPlayer } from './components/AmbientSoundPlayer';
import { StatsBar } from './components/StatsBar';
import { SettingsModal } from './components/SettingsModal';
import { KeyboardShortcutsModal } from './components/KeyboardShortcutsModal';
import { SmartSuggestionBanner } from './components/SmartSuggestionBanner';
import { SmartHabitsModal } from './components/SmartHabitsModal';
import { ThemePacksModal } from './components/ThemePacksModal';
import { StreaksModal } from './components/StreaksModal';
import { StreakCelebrationModal } from './components/StreakCelebrationModal';
import { TaskLogModal } from './components/TaskLogModal';
import { PastHistoryNotesModal } from './components/PastHistoryNotesModal';
import { BreakActivityCard } from './components/BreakActivityCard';
import { BreakOverrunBanner } from './components/BreakOverrunBanner';
import { StudyRoomModal } from './components/StudyRoomModal';
import { SimultaneousFocusPromptModal } from './components/SimultaneousFocusPromptModal';
import { ReactionToast } from './components/ReactionToast';
import { FloatingTimerWidget } from './components/FloatingTimerWidget';
import { DocumentPiPPortal } from './components/DocumentPiPPortal';
import { TimeCapsuleModal } from './components/TimeCapsuleModal';
import { TimeCapsuleRevealModal } from './components/TimeCapsuleRevealModal';
import { FocusDnaModal } from './components/FocusDnaModal';
import { AiMoodCheckIn } from './components/AiMoodCheckIn';
import { AiSessionDebriefModal } from './components/AiSessionDebriefModal';
import { AiDifficultyPredictionCard } from './components/AiDifficultyPredictionCard';
import { PreSessionChecklistModal } from './components/PreSessionChecklistModal';
import { SessionReplayModal } from './components/SessionReplayModal';
import { StopwatchView } from './components/StopwatchView';
import { AlarmView } from './components/AlarmView';
import { AlarmRingingModal } from './components/AlarmRingingModal';
import { CustomDurationModal } from './components/CustomDurationModal';
import { AiMoodCheckInResult } from './types';

export default function App() {
  // 1. Persistent State
  const [settings, setSettings] = useState<TimerSettings>(loadSettings);
  const [sessions, setSessions] = useState<FocusSession[]>(loadSessions);
  const [attempts, setAttempts] = useState<FocusAttempt[]>(loadFocusAttempts);
  const [task, setTask] = useState<string>(loadActiveTask);
  const [completedTasks, setCompletedTasks] = useState<CompletedTask[]>(loadCompletedTasks);
  const [studyNotes, setStudyNotes] = useState<StudyHistoryNote[]>(loadStudyNotes);
  const [isTaskCompleted, setIsTaskCompleted] = useState<boolean>(false);
  const [activeTaskNotes, setActiveTaskNotes] = useState<string>('');
  const [isPastHistoryOpen, setIsPastHistoryOpen] = useState<boolean>(false);
  const [streakData, setStreakData] = useState<StreakData>(() =>
    calculateStreakAndMilestones(loadSessions(), false)
  );

  // 2. Timer State
  const [mode, setMode] = useState<TimerMode>('focus');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(settings.focusDuration * 60);
  const [totalDuration, setTotalDuration] = useState<number>(settings.focusDuration * 60);

  // 3. UI & Feature State
  const [isZenMode, setIsZenMode] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState<boolean>(false);
  const [isHabitsModalOpen, setIsHabitsModalOpen] = useState<boolean>(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState<boolean>(false);
  const [themeModalTab, setThemeModalTab] = useState<'app' | 'timer'>('app');
  const [isStreaksModalOpen, setIsStreaksModalOpen] = useState<boolean>(false);
  const [isFocusDnaOpen, setIsFocusDnaOpen] = useState<boolean>(false);
  const [isTaskLogOpen, setIsTaskLogOpen] = useState<boolean>(false);
  const [isStudyRoomOpen, setIsStudyRoomOpen] = useState<boolean>(false);
  const [celebratingMilestone, setCelebratingMilestone] = useState<StreakMilestone | null>(null);
  const [isBreathingActive, setIsBreathingActive] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [dismissedSuggestionIds, setDismissedSuggestionIds] = useState<Set<string>>(new Set());
  const [simultaneousInvite, setSimultaneousInvite] = useState<{
    durationMinutes: number;
    initiatorName: string;
  } | null>(null);
  const [isBreakOverrunActive, setIsBreakOverrunActive] = useState<boolean>(false);
  const [breakOverrunSeconds, setBreakOverrunSeconds] = useState<number>(0);
  const [isFloatingTimerOpen, setIsFloatingTimerOpen] = useState<boolean>(false);
  const [pipWindow, setPipWindow] = useState<Window | null>(null);
  const [pipNotice, setPipNotice] = useState<string | null>(null);
  const [isCustomDurationOpen, setIsCustomDurationOpen] = useState<boolean>(false);

  // Time Capsule Notes to Future Self
  const [timeCapsules, setTimeCapsules] = useState<TimeCapsuleNote[]>(() => {
    const { capsules } = initTimeCapsulesWithSampleIfNeeded();
    return capsules;
  });
  const [isTimeCapsuleModalOpen, setIsTimeCapsuleModalOpen] = useState<boolean>(false);
  const [activeRevealCapsule, setActiveRevealCapsule] = useState<TimeCapsuleNote | null>(null);

  // App Navigation: Pomodoro Timer, Precision Stopwatch, Study Alarms
  const [activeTab, setActiveTab] = useState<AppTab>('pomodoro');

  // Study Alarms State & Ringing Engine
  const [alarms, setAlarms] = useState<StudyAlarm[]>(() => loadAlarms());
  const [ringingAlarm, setRingingAlarm] = useState<StudyAlarm | null>(null);
  const lastTriggeredMinuteRef = useRef<Map<string, string>>(new Map());

  // AI-Powered Focus Features State
  const [activeMoodTip, setActiveMoodTip] = useState<AiMoodCheckInResult | null>(() => {
    try {
      const saved = localStorage.getItem('study_timer_active_mood_tip_v1');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const handleUpdateActiveMoodTip = (tip: AiMoodCheckInResult | null) => {
    setActiveMoodTip(tip);
    if (tip) {
      localStorage.setItem('study_timer_active_mood_tip_v1', JSON.stringify(tip));
    } else {
      localStorage.removeItem('study_timer_active_mood_tip_v1');
    }
  };

  // Alarm Management Handlers
  const handleSaveAlarms = (newAlarms: StudyAlarm[]) => {
    setAlarms(newAlarms);
    saveAlarms(newAlarms);
  };

  const handleDismissRingingAlarm = () => {
    setRingingAlarm(null);
  };

  const handleSnoozeRingingAlarm = (minutes: number) => {
    if (!ringingAlarm) return;
    const snoozeUntil = Date.now() + minutes * 60 * 1000;
    const updated = alarms.map((a) =>
      a.id === ringingAlarm.id ? { ...a, snoozeUntil } : a
    );
    handleSaveAlarms(updated);
    setRingingAlarm(null);
  };

  // Save Stopwatch Time as a real Focus Session
  const handleSaveStopwatchFocusSession = (durationMinutes: number, taskName: string) => {
    const newSession: FocusSession = {
      id: 'session_sw_' + Date.now(),
      mode: 'focus',
      durationMinutes,
      completedAt: new Date().toISOString(),
      taskName,
      timeOfDay: getTimeOfDay(),
    };
    saveSession(newSession);
    const updated = [newSession, ...sessions];
    setSessions(updated);
    const newStreak = calculateStreakAndMilestones(updated, false);
    setStreakData(newStreak);
  };

  // Continuous background alarm checker across all tabs
  useEffect(() => {
    const interval = setInterval(() => {
      if (ringingAlarm) return;

      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      const currentTimeKey = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
      const currentDateMinuteKey = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${currentTimeKey}`;
      const currentDay = now.getDay();
      const currentEpoch = now.getTime();

      for (const alarm of alarms) {
        if (!alarm.enabled) continue;

        // Check if snooze period has expired
        if (alarm.snoozeUntil && currentEpoch >= alarm.snoozeUntil) {
          setRingingAlarm(alarm);
          const updated = alarms.map((a) =>
            a.id === alarm.id ? { ...a, snoozeUntil: null } : a
          );
          handleSaveAlarms(updated);
          break;
        }

        // Regular scheduled match
        if (alarm.time === currentTimeKey) {
          const lastTriggered = lastTriggeredMinuteRef.current.get(alarm.id);
          if (lastTriggered === currentDateMinuteKey) {
            continue;
          }

          const isDayMatched =
            !alarm.days || alarm.days.length === 0 || alarm.days.includes(currentDay);

          if (isDayMatched) {
            lastTriggeredMinuteRef.current.set(alarm.id, currentDateMinuteKey);
            setRingingAlarm(alarm);

            // One-time alarm -> turn off
            if (!alarm.days || alarm.days.length === 0) {
              const updated = alarms.map((a) =>
                a.id === alarm.id ? { ...a, enabled: false } : a
              );
              handleSaveAlarms(updated);
            }
            break;
          }
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [alarms, ringingAlarm]);

  const [isDebriefOpen, setIsDebriefOpen] = useState<boolean>(false);
  const [debriefSessionData, setDebriefSessionData] = useState<{
    task?: string;
    durationMinutes: number;
    date: string;
  }>({
    task: '',
    durationMinutes: settings.focusDuration,
    date: new Date().toISOString(),
  });

  // Session Replay & Timeline State
  const [sessionEvents, setSessionEvents] = useState<SessionEvent[]>([]);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [activeReplayData, setActiveReplayData] = useState<SessionReplayData | null>(() => {
    try {
      const saved = localStorage.getItem('study_timer_last_replay_v1');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isReplayModalOpen, setIsReplayModalOpen] = useState<boolean>(false);
  const [isPreSessionChecklistOpen, setIsPreSessionChecklistOpen] = useState<boolean>(false);
  const [isRitualEnabled, setIsRitualEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('study_timer_ritual_enabled_v1');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const toggleRitualEnabled = () => {
    setIsRitualEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('study_timer_ritual_enabled_v1', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  // Reference for timer interval and auto-apply tracker
  const timerRef = useRef<number | null>(null);
  const hasAutoAppliedMorningRef = useRef<boolean>(false);

  // Derived current theme config
  const currentTheme: ThemeConfig = THEMES[settings.theme] || THEMES.sand;
  const todayStats: DailyStats = getTodayStats(sessions);

  // Calculate total focus minutes this week (starting Monday)
  const weeklyMinutes = useMemo(() => {
    const now = new Date();
    const startOfWeek = new Date(now);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0, 0, 0, 0);

    return sessions
      .filter((s) => s.mode === 'focus' && new Date(s.completedAt) >= startOfWeek)
      .reduce((acc, s) => acc + s.durationMinutes, 0);
  }, [sessions]);

  // Real-time Study Room & Co-Focus Hook
  const studyRoom = useStudyRoom({
    currentMode: mode,
    timeLeft,
    totalDuration,
    isRunning,
    weeklyMinutes,
    streakDays: streakData.currentStreak,
    onSimultaneousStartRequested: (dur, name) => {
      setSimultaneousInvite({ durationMinutes: dur, initiatorName: name });
    },
  });

  // Break overrun ticker effect
  useEffect(() => {
    let interval: number | null = null;
    if (isBreakOverrunActive && !isRunning) {
      interval = window.setInterval(() => {
        setBreakOverrunSeconds((prev) => {
          const next = prev + 1;
          if (next > 0 && next % 60 === 0 && settings.chimeVolume > 0) {
            playSoftClick(0.15);
          }
          return next;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isBreakOverrunActive, isRunning, settings.chimeVolume]);

  const handleAcceptSimultaneousSession = (durationMinutes: number) => {
    setSimultaneousInvite(null);
    setMode('focus');
    const secs = durationMinutes * 60;
    setTimeLeft(secs);
    setTotalDuration(secs);
    setIsRunning(true);
    setIsBreakOverrunActive(false);
    setBreakOverrunSeconds(0);
  };

  const handleStartFocusFromOverrun = () => {
    setIsBreakOverrunActive(false);
    setBreakOverrunSeconds(0);
    switchMode('focus', true);
  };

  const handleExtendBreak = (minutes: number) => {
    setIsBreakOverrunActive(false);
    setBreakOverrunSeconds(0);
    setMode('shortBreak');
    const secs = minutes * 60;
    setTimeLeft(secs);
    setTotalDuration(secs);
    setIsRunning(true);
  };

  const handleDismissOverrun = () => {
    setIsBreakOverrunActive(false);
    setBreakOverrunSeconds(0);
  };

  // Intelligent habit analysis and adaptive suggestion calculation
  const habitAnalysis = useMemo(() => {
    return analyzeHabits(sessions, attempts, settings.focusDuration);
  }, [sessions, attempts, settings.focusDuration]);

  const activeSuggestion = useMemo(() => {
    if (isRunning) return null;
    return getSmartSuggestion(
      habitAnalysis,
      settings.focusDuration,
      mode,
      settings,
      dismissedSuggestionIds
    );
  }, [habitAnalysis, settings, mode, isRunning, dismissedSuggestionIds]);

  // Apply suggestion or learned duration
  const handleApplyDuration = (minutes: number, userDismiss = true) => {
    playSoftClick(0.2);
    const newSettings = { ...settings, focusDuration: minutes };
    setSettings(newSettings);
    saveSettings(newSettings);

    if (mode === 'focus') {
      setTimeLeft(minutes * 60);
      setTotalDuration(minutes * 60);
    } else {
      setMode('focus');
      setTimeLeft(minutes * 60);
      setTotalDuration(minutes * 60);
    }

    if (userDismiss && activeSuggestion) {
      setDismissedSuggestionIds((prev) => new Set([...prev, activeSuggestion.id]));
    }
  };

  const handleDismissSuggestion = (id: string) => {
    setDismissedSuggestionIds((prev) => new Set([...prev, id]));
  };

  const handleToggleClockStyle = (style: 'flip' | 'ring') => {
    playSoftClick(0.15);
    const updated = { ...settings, clockStyle: style };
    setSettings(updated);
    saveSettings(updated);
  };

  const handleToggleFlipSound = () => {
    playSoftClick(0.15);
    const updated = { ...settings, flipSoundEnabled: !(settings.flipSoundEnabled ?? true) };
    setSettings(updated);
    saveSettings(updated);
  };

  // Dedicated Timer Theme System (Directly connected to Flip Clock & Floating Mini Timer)
  const activeTimerThemeKey = settings.timerTheme || settings.theme;
  const activeTimerThemeConfig = useMemo(() => {
    return getTimerTheme(activeTimerThemeKey);
  }, [activeTimerThemeKey]);

  const handleUpdateTimerTheme = (newTimerTheme: ThemeId) => {
    playSoftClick(0.15);
    const updated: TimerSettings = { ...settings, timerTheme: newTimerTheme };
    setSettings(updated);
    saveSettings(updated);
  };

  const handleOpenTimerThemeModal = () => {
    setThemeModalTab('timer');
    setIsThemeModalOpen(true);
  };

  // Auto-apply morning habit if user enabled the setting
  useEffect(() => {
    if (
      settings.autoApplySmartHabit &&
      !hasAutoAppliedMorningRef.current &&
      habitAnalysis.currentTimeOfDay === 'morning' &&
      habitAnalysis.morningPattern?.duration &&
      !isRunning
    ) {
      const learned = habitAnalysis.morningPattern.duration;
      if (settings.focusDuration !== learned) {
        hasAutoAppliedMorningRef.current = true;
        handleApplyDuration(learned, false);
      }
    }
  }, [settings.autoApplySmartHabit, habitAnalysis, isRunning]);

  // Save settings when changed
  const handleUpdateSettings = (newSettings: TimerSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);

    // If timer is not running, sync duration to new settings for current mode
    if (!isRunning) {
      const newDurationMins =
        mode === 'focus'
          ? newSettings.focusDuration
          : mode === 'shortBreak'
          ? newSettings.shortBreakDuration
          : newSettings.longBreakDuration;
      setTimeLeft(newDurationMins * 60);
      setTotalDuration(newDurationMins * 60);
    }
  };

  const handleResetDefaults = () => {
    handleUpdateSettings(DEFAULT_SETTINGS);
  };

  const handleUpdateTask = (newTask: string) => {
    setTask(newTask);
    saveActiveTask(newTask);
    setIsTaskCompleted(false);
    if (!newTask.trim()) {
      setActiveTaskNotes('');
    }
  };

  const handleToggleTaskComplete = (completed: boolean) => {
    setIsTaskCompleted(completed);
    if (completed && task.trim()) {
      const nowIso = new Date().toISOString();
      const noteContent = activeTaskNotes.trim();
      const updated = addCompletedTask({
        title: task.trim(),
        completedAt: nowIso,
        durationMinutes: settings.focusDuration,
        mode: 'focus',
        notes: noteContent || undefined,
      });
      setCompletedTasks(updated);

      if (noteContent) {
        const updatedNotes = addStudyNote({
          title: `Study Takeaways: ${task.trim()}`,
          content: noteContent,
          associatedTaskTitle: task.trim(),
          durationMinutes: settings.focusDuration,
          createdAt: nowIso,
        });
        setStudyNotes(updatedNotes);
      }
      setActiveTaskNotes('');
    }
  };

  const handleSelectTaskToReuse = (title: string) => {
    setTask(title);
    saveActiveTask(title);
    setIsTaskCompleted(false);
    setActiveTaskNotes('');
    setIsTaskLogOpen(false);
    setIsPastHistoryOpen(false);
  };

  const handleUpdateCompletedTask = (id: string, updates: Partial<CompletedTask>) => {
    const updated = updateCompletedTask(id, updates);
    setCompletedTasks(updated);
  };

  const handleDeleteCompletedTask = (id: string) => {
    const updated = deleteCompletedTask(id);
    setCompletedTasks(updated);
  };

  const handleClearAllCompletedTasks = () => {
    clearCompletedTasks();
    setCompletedTasks([]);
  };

  const handleAddStudyNote = (
    noteData: Omit<StudyHistoryNote, 'id' | 'createdAt'> & { createdAt?: string }
  ) => {
    const updated = addStudyNote(noteData);
    setStudyNotes(updated);
  };

  const handleUpdateStudyNote = (id: string, updates: Partial<StudyHistoryNote>) => {
    const updated = updateStudyNote(id, updates);
    setStudyNotes(updated);
  };

  const handleDeleteStudyNote = (id: string) => {
    const updated = deleteStudyNote(id);
    setStudyNotes(updated);
  };

  const handleClearAllHistory = () => {
    clearCompletedTasks();
    clearStudyNotes();
    setCompletedTasks([]);
    setStudyNotes([]);
  };

  const handleSeedDemoData = () => {
    const sample = generateSampleActivity();
    localStorage.setItem('study_timer_sessions_v1', JSON.stringify(sample));
    setSessions(sample);
    const newStreak = calculateStreakAndMilestones(sample, false);
    setStreakData(newStreak);
  };

  const handleResetFocusDnaData = () => {
    const emptySessions: FocusSession[] = [];
    localStorage.setItem('study_timer_sessions_v1', JSON.stringify(emptySessions));
    setSessions(emptySessions);
    const newStreak = calculateStreakAndMilestones(emptySessions, false);
    setStreakData(newStreak);
  };

  // Multi-layer ambient sound management
  useEffect(() => {
    if (isRunning) {
      updateAmbientLayers(settings.ambientLayers, settings.ambientVolume);
    } else {
      stopAllAmbientSounds();
    }
    return () => {
      stopAllAmbientSounds();
    };
  }, [isRunning, settings.ambientLayers, settings.ambientVolume]);

  const handleUpdateLayerVolume = (layer: AmbientLayerId, vol: number) => {
    const updatedLayers: AmbientLayers = {
      ...settings.ambientLayers,
      [layer]: vol,
    };
    const updated = { ...settings, ambientLayers: updatedLayers };
    setSettings(updated);
    saveSettings(updated);

    if (isRunning) {
      updateAmbientLayers(updatedLayers, settings.ambientVolume);
    }
  };

  const handleUpdateAllLayers = (newLayers: AmbientLayers) => {
    const updated = { ...settings, ambientLayers: newLayers };
    setSettings(updated);
    saveSettings(updated);

    if (isRunning) {
      updateAmbientLayers(newLayers, settings.ambientVolume);
    }
  };

  const handleChangeMasterAmbientVolume = (vol: number) => {
    const updated = { ...settings, ambientVolume: vol };
    setSettings(updated);
    saveSettings(updated);

    if (isRunning) {
      updateAmbientLayers(settings.ambientLayers, vol);
    }
  };

  // Switch timer mode
  const switchMode = useCallback(
    (newMode: TimerMode, autoStart = false) => {
      setMode(newMode);
      setIsRunning(autoStart);

      let durationMins = settings.focusDuration;
      if (newMode === 'shortBreak') durationMins = settings.shortBreakDuration;
      if (newMode === 'longBreak') durationMins = settings.longBreakDuration;

      const durationSecs = durationMins * 60;
      setTimeLeft(durationSecs);
      setTotalDuration(durationSecs);
    },
    [settings]
  );

  // When timer completes
  const handleTimerComplete = useCallback(() => {
    playChime(settings.chimeVolume);

    if (mode === 'focus') {
      const currentSlot = getTimeOfDay();
      const taskTitle = task.trim() ? task.trim() : 'Deep Focus Session';

      // Record completed focus session
      const newSession: FocusSession = {
        id: Date.now().toString(),
        mode: 'focus',
        durationMinutes: settings.focusDuration,
        completedAt: new Date().toISOString(),
        taskName: taskTitle,
        timeOfDay: currentSlot,
      };
      const updatedSessions = saveSession(newSession);
      setSessions(updatedSessions);

      // Task completion tie-in:
      // The intention you typed gets a checkmark when the session completes, building a running log
      if (task.trim()) {
        setIsTaskCompleted(true);
        const nowIso = new Date().toISOString();
        const noteContent = activeTaskNotes.trim();
        const updatedTasks = addCompletedTask({
          title: task.trim(),
          completedAt: nowIso,
          durationMinutes: settings.focusDuration,
          mode: 'focus',
          notes: noteContent || undefined,
        });
        setCompletedTasks(updatedTasks);

        if (noteContent) {
          const updatedNotes = addStudyNote({
            title: `Study Takeaways: ${task.trim()}`,
            content: noteContent,
            associatedTaskTitle: task.trim(),
            durationMinutes: settings.focusDuration,
            createdAt: nowIso,
          });
          setStudyNotes(updatedNotes);
        }
        setActiveTaskNotes('');
      }

      // Re-calculate streaks & milestones
      const updatedStreakData = calculateStreakAndMilestones(updatedSessions, true);
      setStreakData(updatedStreakData);

      // Check if newly unlocked milestone or reached milestone like 7-day streak
      if (updatedStreakData.recentlyUnlockedMilestone) {
        setCelebratingMilestone(updatedStreakData.recentlyUnlockedMilestone);
      } else if (
        updatedStreakData.currentStreak === 7 ||
        updatedStreakData.currentStreak === 3 ||
        updatedStreakData.currentStreak === 14 ||
        updatedStreakData.currentStreak === 30
      ) {
        const milestone = updatedStreakData.milestones.find(
          (m) => m.days === updatedStreakData.currentStreak
        );
        if (milestone) {
          setCelebratingMilestone(milestone);
        }
      }

      // Record completed focus attempt
      const attempt: FocusAttempt = {
        id: Date.now().toString(),
        mode: 'focus',
        targetDurationMinutes: settings.focusDuration,
        elapsedSeconds: totalDuration,
        timestamp: new Date().toISOString(),
        status: 'completed',
        taskName: task || undefined,
        timeOfDay: currentSlot,
      };
      const updatedAttempts = saveFocusAttempt(attempt);
      setAttempts(updatedAttempts);

      // Trigger AI session debrief modal data
      setDebriefSessionData({
        task: taskTitle,
        durationMinutes: settings.focusDuration,
        date: new Date().toISOString(),
      });

      // Build Session Replay Timeline
      const completedEvents: SessionEvent[] = [
        ...sessionEvents,
        {
          type: 'complete',
          timestamp: Date.now(),
          secondsRemaining: 0,
          formattedTime: '00:00',
          label: 'Completed focus session (Target reached)',
        },
      ];

      // Calculate pauses and flow score
      let totalPausedSec = 0;
      let pausesCount = 0;
      for (let i = 0; i < completedEvents.length; i++) {
        if (completedEvents[i].type === 'pause') {
          pausesCount++;
          const nextResume = completedEvents.slice(i + 1).find((e) => e.type === 'resume' || e.type === 'complete');
          if (nextResume) {
            const diff = Math.max(0, Math.round((nextResume.timestamp - completedEvents[i].timestamp) / 1000));
            totalPausedSec += diff;
          }
        }
      }

      const totalPlannedSec = totalDuration > 0 ? totalDuration : settings.focusDuration * 60;
      const flowScore = Math.max(15, Math.min(100, Math.round(100 - (pausesCount * 12 + Math.min(40, Math.round(totalPausedSec / 30))))));

      const replay: SessionReplayData = {
        sessionId: Date.now().toString(),
        mode: 'focus',
        taskName: task || undefined,
        totalDurationSeconds: totalPlannedSec,
        actualFocusSeconds: Math.max(0, totalPlannedSec),
        pausedSeconds: totalPausedSec,
        pauseCount: pausesCount,
        events: completedEvents,
        startedAt: sessionStartTime ? new Date(sessionStartTime).toISOString() : new Date(Date.now() - totalPlannedSec * 1000).toISOString(),
        completedAt: new Date().toISOString(),
        flowScore,
      };

      setActiveReplayData(replay);
      setIsReplayModalOpen(true);
      try {
        localStorage.setItem('study_timer_last_replay_v1', JSON.stringify(replay));
      } catch {}

      // Reset active session events tracker
      setSessionEvents([]);
      setSessionStartTime(null);

      const totalCompleted = updatedSessions.filter((s) => s.mode === 'focus').length;
      const shouldLongBreak = totalCompleted % settings.longBreakInterval === 0;

      const nextMode: TimerMode = shouldLongBreak ? 'longBreak' : 'shortBreak';
      switchMode(nextMode, settings.autoStartBreaks);
    } else {
      // Rest break finished
      if (settings.autoStartFocus) {
        switchMode('focus', true);
        setIsBreakOverrunActive(false);
        setBreakOverrunSeconds(0);
      } else {
        // Break time is over and haven't come back -> activate gentle overrun nudge reminder
        setIsBreakOverrunActive(true);
        setBreakOverrunSeconds(0);
        switchMode('focus', false);
      }
    }
  }, [mode, settings, task, totalDuration, switchMode]);

  // Main countdown timer effect
  useEffect(() => {
    if (isRunning) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, handleTimerComplete]);

  // Update browser document title with countdown
  useEffect(() => {
    const hours = Math.floor(timeLeft / 3600);
    const minutes = Math.floor((timeLeft % 3600) / 60);
    const seconds = timeLeft % 60;
    const formatted =
      hours > 0
        ? `${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
        : `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    const modeLabel = mode === 'focus' ? 'Focus' : 'Break';

    document.title = isRunning
      ? `(${formatted}) ${modeLabel} • Study Timer`
      : `Study Focus Timer`;
  }, [timeLeft, mode, isRunning]);

  // Timer Actions
  const startFocusDirectly = () => {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    if (mode === 'focus') {
      if (sessionEvents.length === 0) {
        setSessionStartTime(Date.now());
        setSessionEvents([
          {
            type: 'start',
            timestamp: Date.now(),
            secondsRemaining: timeLeft,
            formattedTime: formatted,
            label: `Started focus session at ${formatted}`,
          },
        ]);
      } else {
        setSessionEvents((prev) => [
          ...prev,
          {
            type: 'resume',
            timestamp: Date.now(),
            secondsRemaining: timeLeft,
            formattedTime: formatted,
            label: `Resumed focus at ${formatted}`,
          },
        ]);
      }
    }

    if (
      mode === 'focus' &&
      settings.breathingCueEnabled &&
      timeLeft === totalDuration
    ) {
      setIsBreathingActive(true);
    } else {
      setIsRunning(true);
    }
  };

  const toggleTimer = () => {
    playSoftClick(0.2);
    if (isRunning) {
      // Pausing
      setIsRunning(false);
      setIsBreathingActive(false);

      if (mode === 'focus') {
        const mins = Math.floor(timeLeft / 60);
        const secs = timeLeft % 60;
        const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        setSessionEvents((prev) => [
          ...prev,
          {
            type: 'pause',
            timestamp: Date.now(),
            secondsRemaining: timeLeft,
            formattedTime: formatted,
            label: `Paused at ${formatted}`,
          },
        ]);
      }
    } else {
      // Clear break overrun if active
      if (isBreakOverrunActive) {
        setIsBreakOverrunActive(false);
        setBreakOverrunSeconds(0);
      }

      // Check if pre-session checklist ritual popup should trigger before starting fresh focus session
      if (
        mode === 'focus' &&
        isRitualEnabled &&
        (timeLeft === totalDuration || sessionEvents.length === 0)
      ) {
        setIsPreSessionChecklistOpen(true);
        return;
      }

      startFocusDirectly();
    }
  };

  const handleBreathingComplete = () => {
    setIsBreathingActive(false);
    setIsRunning(true);
  };

  const handleBreathingCancel = () => {
    setIsBreathingActive(false);
    setIsRunning(false);
  };

  const resetTimer = () => {
    playSoftClick(0.15);
    setIsBreathingActive(false);
    setSessionEvents([]);
    setSessionStartTime(null);
    // If resetting during an active focus session where some time has elapsed, record interrupted attempt
    if (mode === 'focus') {
      const elapsed = totalDuration - timeLeft;
      if (elapsed >= 3) {
        const attempt: FocusAttempt = {
          id: Date.now().toString(),
          mode: 'focus',
          targetDurationMinutes: Math.round(totalDuration / 60),
          elapsedSeconds: elapsed,
          timestamp: new Date().toISOString(),
          status: 'interrupted',
          taskName: task || undefined,
          timeOfDay: getTimeOfDay(),
        };
        const updatedAttempts = saveFocusAttempt(attempt);
        setAttempts(updatedAttempts);
      }
    }

    setIsRunning(false);
    let durationMins = settings.focusDuration;
    if (mode === 'shortBreak') durationMins = settings.shortBreakDuration;
    if (mode === 'longBreak') durationMins = settings.longBreakDuration;

    setTimeLeft(durationMins * 60);
    setTotalDuration(durationMins * 60);
  };

  const skipTimer = () => {
    playSoftClick(0.15);
    // If skipping an active focus session, record skipped attempt
    if (mode === 'focus') {
      const elapsed = totalDuration - timeLeft;
      const attempt: FocusAttempt = {
        id: Date.now().toString(),
        mode: 'focus',
        targetDurationMinutes: Math.round(totalDuration / 60),
        elapsedSeconds: elapsed,
        timestamp: new Date().toISOString(),
        status: 'skipped',
        taskName: task || undefined,
        timeOfDay: getTimeOfDay(),
      };
      const updatedAttempts = saveFocusAttempt(attempt);
      setAttempts(updatedAttempts);
    }

    setIsRunning(false);
    if (mode === 'focus') {
      switchMode('shortBreak', false);
    } else {
      switchMode('focus', false);
    }
  };

  const addMinutes = (mins: number) => {
    playSoftClick(0.1);
    const addSecs = mins * 60;
    setTimeLeft((prev) => prev + addSecs);
    setTotalDuration((prev) => prev + addSecs);
  };

  const handleSetCustomDuration = (totalSeconds: number) => {
    playSoftClick(0.2);
    setTimeLeft(totalSeconds);
    setTotalDuration(totalSeconds);
    if (mode === 'focus') {
      const mins = Math.max(1, Math.round(totalSeconds / 60));
      const updatedSettings = { ...settings, focusDuration: mins };
      setSettings(updatedSettings);
      saveSettings(updatedSettings);
    }
  };

  const handleAddCustomDuration = (totalSeconds: number) => {
    playSoftClick(0.2);
    setTimeLeft((prev) => prev + totalSeconds);
    setTotalDuration((prev) => prev + totalSeconds);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      setIsFullscreen(false);
    }
  };

  // Open an independent detached window that can be moved to a second screen / external monitor
  const openIndependentWindow = async () => {
    playSoftClick(0.15);

    // If an independent window is already open, dock it back
    if (pipWindow && !pipWindow.closed) {
      pipWindow.close();
      setPipWindow(null);
      setPipNotice(null);
      return;
    }

    // 1. Try Document Picture-in-Picture API first (modern Chrome/Edge)
    // Document PiP creates an OS-level detached window with Always-on-Top that can be moved to a 2nd screen
    if ('documentPictureInPicture' in window) {
      try {
        const win = await (window as any).documentPictureInPicture.requestWindow({
          width: 380,
          height: 255,
        });
        setPipWindow(win);
        setIsFloatingTimerOpen(false);
        setPipNotice('Independent Always-on-Top window opened! You can drag it to your second screen.');
        setTimeout(() => setPipNotice(null), 6000);
        return;
      } catch (pipErr) {
        console.info('Document PiP request was not allowed or failed, falling back to detached window:', pipErr);
      }
    }

    // 2. Detached Popup Window fallback (supported in all browsers: Chrome, Firefox, Safari, Edge)
    // Can be moved freely across multiple monitors and workspaces
    try {
      const width = 380;
      const height = 255;
      const left = (window.screenX || window.screenLeft || 0) + Math.max(30, (window.outerWidth - width) / 2);
      const top = (window.screenY || window.screenTop || 0) + Math.max(30, (window.outerHeight - height) / 2);

      const popWin = window.open(
        'about:blank',
        'study_focus_timer_2nd_screen',
        `width=${width},height=${height},left=${left},top=${top},menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=no`
      );

      if (popWin && !popWin.closed) {
        try {
          popWin.document.title = 'Study Focus Timer • 2nd Screen';
        } catch {}
        setPipWindow(popWin);
        setIsFloatingTimerOpen(false);
        setPipNotice('Independent window detached! Drag it to your second screen or anywhere on your desktop.');
        setTimeout(() => setPipNotice(null), 6000);
        return;
      } else {
        throw new Error('Popup window blocked');
      }
    } catch (popupErr) {
      console.warn('Detached popup window could not be opened:', popupErr);
      setIsFloatingTimerOpen(true);
      setPipNotice('Popup window was blocked by your browser. Please allow popups or open in a new tab to move the timer to a 2nd screen.');
      setTimeout(() => setPipNotice(null), 7000);
    }
  };

  const handleClosePipWindow = useCallback(() => {
    setPipWindow((prev) => {
      if (prev && !prev.closed) {
        try {
          prev.close();
        } catch {}
      }
      return null;
    });
    setIsFloatingTimerOpen(false);
  }, []);

  const toggleFloatingTimer = () => {
    playSoftClick(0.15);
    if (isFloatingTimerOpen) {
      setIsFloatingTimerOpen(false);
    } else {
      if (pipWindow && !pipWindow.closed) {
        pipWindow.close();
        setPipWindow(null);
      }
      setIsFloatingTimerOpen(true);
    }
  };

  // Keyboard shortcut handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore when user is typing in an input
      const target = e.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        toggleTimer();
      } else if (e.key === 't' || e.key === 'T') {
        e.preventDefault();
        setActiveTab('pomodoro');
      } else if (e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        setActiveTab('stopwatch');
      } else if (e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        setActiveTab('alarm');
      } else if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        resetTimer();
      } else if (e.key === 's' || e.key === 'S') {
        e.preventDefault();
        skipTimer();
      } else if (e.key === 'p' || e.key === 'P') {
        e.preventDefault();
        openIndependentWindow();
      } else if (e.key === 'z' || e.key === 'Z') {
        e.preventDefault();
        setIsZenMode((prev) => !prev);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        const hasActive = (Object.keys(settings.ambientLayers) as AmbientLayerId[]).some(
          (k) => (settings.ambientLayers[k] || 0) > 0
        );
        if (hasActive) {
          handleUpdateAllLayers({ rain: 0, lofi: 0, whiteNoise: 0, waves: 0, binaural: 0 });
        } else {
          handleUpdateAllLayers({ rain: 0.5, lofi: 0.6, whiteNoise: 0, waves: 0, binaural: 0 });
        }
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        setIsTimeCapsuleModalOpen((prev) => !prev);
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        setIsPastHistoryOpen((prev) => !prev);
      } else if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        setIsFocusDnaOpen((prev) => !prev);
      } else if (e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setIsDebriefOpen((prev) => !prev);
      } else if (e.key === '?') {
        e.preventDefault();
        setIsShortcutsOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setIsSettingsOpen(false);
        setIsShortcutsOpen(false);
        setIsTimeCapsuleModalOpen(false);
        setIsPastHistoryOpen(false);
        setIsFocusDnaOpen(false);
        setIsDebriefOpen(false);
        if (ringingAlarm) setRingingAlarm(null);
        if (isZenMode) setIsZenMode(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isRunning, isZenMode, settings.ambientSound, isFloatingTimerOpen, pipWindow]);

  // Check for due time capsules to reveal upon opening the app
  useEffect(() => {
    const checkDueCapsules = () => {
      const due = getDueTimeCapsules(timeCapsules);
      if (due.length > 0 && !activeRevealCapsule) {
        setActiveRevealCapsule(due[0]);
      }
    };

    const initialTimer = setTimeout(checkDueCapsules, 600);
    const interval = setInterval(checkDueCapsules, 25000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [timeCapsules, activeRevealCapsule]);

  // Time Capsule Actions
  const handleSealTimeCapsule = (noteText: string, daysCount: number, associatedTaskName?: string) => {
    const { updatedList } = createTimeCapsule(noteText, daysCount, associatedTaskName);
    setTimeCapsules(updatedList);
  };

  const handleSimulateUnlockCapsule = (capsuleId: string) => {
    const target = timeCapsules.find((c) => c.id === capsuleId);
    if (target) {
      setIsTimeCapsuleModalOpen(false);
      setActiveRevealCapsule(target);
    }
  };

  const handleAnswerTimeCapsule = (
    capsuleId: string,
    answer: CapsuleAnswer,
    reflection?: string,
    reSealDays?: number
  ) => {
    const updated = updateTimeCapsule(capsuleId, {
      status: 'answered',
      answer,
      reflection,
      answeredAt: new Date().toISOString(),
    });

    if (reSealDays && answer === 'in_progress') {
      const original = timeCapsules.find((c) => c.id === capsuleId);
      if (original) {
        const { updatedList } = createTimeCapsule(original.note, reSealDays, original.associatedTask);
        setTimeCapsules(updatedList);
        return;
      }
    }
    setTimeCapsules(updated);
  };

  const handleDeleteTimeCapsule = (capsuleId: string) => {
    const updated = deleteTimeCapsule(capsuleId);
    setTimeCapsules(updated);
  };

  const handleSetTaskFromTimeCapsule = (taskText: string) => {
    setTask(taskText);
    saveActiveTask(taskText);
    setIsTaskCompleted(false);
  };

  return (
    <div
      id="app-root-wrapper"
      className={`min-h-screen w-full flex flex-col justify-between relative overflow-hidden transition-colors duration-500 selection:bg-[#7D8471]/30 selection:text-[#4A4E44] ${currentTheme.bg} ${currentTheme.text}`}
    >
      {/* Natural Tones Ambient Glow */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] sm:w-[650px] sm:h-[650px] bg-[#7D8471] opacity-5 rounded-full blur-[120px] pointer-events-none"
        aria-hidden="true"
      />

      {/* Top Navigation Bar */}
      <header
        id="app-top-header"
        className={`w-full max-w-5xl mx-auto px-6 sm:px-12 pt-6 sm:pt-8 pb-3 flex items-center justify-between relative z-10 transition-opacity duration-300 ${
          isZenMode ? 'opacity-0 hover:opacity-100' : 'opacity-100'
        }`}
      >
        {/* Brand / Title */}
        <div className="flex items-center space-x-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-[#7D8471]"></div>
          <span className="text-xs sm:text-sm font-medium tracking-[0.2em] uppercase opacity-90">
            Study Focus
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 text-xs font-semibold uppercase tracking-widest">
          {/* Study Room / Co-Focus Button */}
          <button
            id="study-room-toggle-btn"
            onClick={() => setIsStudyRoomOpen(true)}
            title={
              studyRoom.roomId
                ? `Study Room: ${studyRoom.roomId} (${studyRoom.participants.length} online)`
                : 'Study Room & Co-Focus with Friends'
            }
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
              studyRoom.isConnected
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20'
                : `${currentTheme.surface} ${currentTheme.surfaceHover} ${currentTheme.border} ${currentTheme.muted} hover:${currentTheme.text}`
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            {studyRoom.isConnected ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-mono-numbers">{studyRoom.participants.length}</span>
                <span className="hidden md:inline text-[10px] font-normal opacity-80 lowercase">room</span>
              </>
            ) : (
              <span>Room</span>
            )}
          </button>

          {/* Streak Milestone Chip in Header */}
          <button
            id="header-streak-badge-btn"
            onClick={() => setIsStreaksModalOpen(true)}
            title="View Study Streaks & Milestones"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20"
          >
            <Flame className={`w-3.5 h-3.5 ${streakData.currentStreak > 0 ? 'fill-current animate-pulse' : 'opacity-60'}`} />
            <span className="font-mono-numbers">{streakData.currentStreak}d</span>
            <span className="hidden md:inline text-[10px] font-normal opacity-80 lowercase">streak</span>
          </button>

          {/* Zen Mode Toggle */}
          <button
            id="zen-mode-toggle-btn"
            onClick={() => setIsZenMode(!isZenMode)}
            title={isZenMode ? 'Exit Zen Mode (Z)' : 'Zen Mode (Z)'}
            className={`p-2 rounded-full border transition-all cursor-pointer ${currentTheme.surface} ${currentTheme.surfaceHover} ${currentTheme.border} ${
              isZenMode ? currentTheme.text : currentTheme.muted
            } hover:${currentTheme.text}`}
          >
            {isZenMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>

          {/* Fullscreen Toggle */}
          <button
            id="fullscreen-toggle-btn"
            onClick={toggleFullscreen}
            title="Fullscreen (F)"
            className={`p-2 rounded-full border transition-all cursor-pointer ${currentTheme.surface} ${currentTheme.surfaceHover} ${currentTheme.border} ${currentTheme.muted} hover:${currentTheme.text}`}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Floating / Pop-out Always-On-Top Mini Timer Button */}
          <button
            id="header-float-timer-btn"
            onClick={toggleFloatingTimer}
            title={isFloatingTimerOpen || pipWindow ? 'Dock floating timer back (P)' : 'Float mini timer window (P) — stay visible above all apps'}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
              isFloatingTimerOpen || pipWindow
                ? 'bg-[#7D8471]/20 border-[#7D8471]/50 text-[#7D8471] dark:text-[#a8af9b]'
                : `${currentTheme.surface} ${currentTheme.surfaceHover} ${currentTheme.border} ${currentTheme.muted} hover:${currentTheme.text}`
            }`}
          >
            <PictureInPicture2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isFloatingTimerOpen || pipWindow ? 'Docked' : 'Float'}</span>
          </button>

          {/* Quick Header Navigation for Stopwatch */}
          <button
            id="header-stopwatch-quick-btn"
            onClick={() => setActiveTab('stopwatch')}
            title="Stopwatch with Laps & Focus Logging (W)"
            className={`p-2 rounded-full border transition-all cursor-pointer ${currentTheme.surface} ${currentTheme.surfaceHover} ${currentTheme.border} ${
              activeTab === 'stopwatch' ? 'text-emerald-600 dark:text-emerald-400 font-bold' : currentTheme.muted
            } hover:${currentTheme.text}`}
          >
            <Clock className="w-4 h-4" />
          </button>

          {/* Quick Header Navigation for Alarms */}
          <button
            id="header-alarms-quick-btn"
            onClick={() => setActiveTab('alarm')}
            title="Study Alarms & Reminders (L)"
            className={`relative p-2 rounded-full border transition-all cursor-pointer ${currentTheme.surface} ${currentTheme.surfaceHover} ${currentTheme.border} ${
              activeTab === 'alarm' ? 'text-amber-500 font-bold' : currentTheme.muted
            } hover:${currentTheme.text}`}
          >
            <Bell className="w-4 h-4" />
            {alarms.some((a) => a.enabled) && (
              <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-0.5 rounded-full bg-amber-500 text-[9px] font-bold text-white flex items-center justify-center shadow-xs">
                {alarms.filter((a) => a.enabled).length}
              </span>
            )}
          </button>

          {/* Quick Header Navigation for Past Tasks & Study Notes History */}
          <button
            id="header-past-history-quick-btn"
            onClick={() => setIsPastHistoryOpen(true)}
            title="Past Tasks & Study Notes History (with exact date & time) (H)"
            className={`relative p-2 rounded-full border transition-all cursor-pointer ${currentTheme.surface} ${currentTheme.surfaceHover} ${currentTheme.border} ${
              isPastHistoryOpen ? 'text-indigo-600 dark:text-indigo-400 font-bold' : currentTheme.muted
            } hover:${currentTheme.text}`}
          >
            <BookOpen className="w-4 h-4" />
            {(completedTasks.length > 0 || studyNotes.length > 0) && (
              <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-0.5 rounded-full bg-indigo-500 text-[9px] font-bold text-white flex items-center justify-center shadow-xs">
                {completedTasks.length + studyNotes.length}
              </span>
            )}
          </button>

          {/* Theme Packs Toggle */}
          <button
            id="theme-packs-toggle-btn"
            onClick={() => {
              setThemeModalTab('app');
              setIsThemeModalOpen(true);
            }}
            title="Theme Packs & Visual Moods (Minimal Dark, Forest, Ocean, Library)"
            className={`p-2 rounded-full border transition-all cursor-pointer ${currentTheme.surface} ${currentTheme.surfaceHover} ${currentTheme.border} ${currentTheme.muted} hover:${currentTheme.text}`}
          >
            <Palette className="w-4 h-4" />
          </button>

          {/* Time Capsule to Future Self Toggle */}
          <button
            id="time-capsule-toggle-btn"
            onClick={() => setIsTimeCapsuleModalOpen(true)}
            title="Time Capsule: Write a note to your future self (reveals after 7 days) (C)"
            className={`relative p-2 rounded-full border transition-all cursor-pointer ${currentTheme.surface} ${currentTheme.surfaceHover} ${currentTheme.border} ${
              timeCapsules.filter((c) => c.status === 'sealed').length > 0
                ? 'text-amber-500 hover:text-amber-600'
                : currentTheme.muted
            } hover:${currentTheme.text}`}
          >
            <Clock className="w-4 h-4" />
            {timeCapsules.filter((c) => c.status === 'sealed').length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-amber-500 text-[9px] font-bold text-white flex items-center justify-center shadow-xs">
                {timeCapsules.filter((c) => c.status === 'sealed').length}
              </span>
            )}
          </button>

          {/* Focus DNA 30-Day Fingerprint / Graph Toggle */}
          <button
            id="focus-dna-header-toggle-btn"
            onClick={() => setIsFocusDnaOpen(true)}
            title="Focus DNA: 30-day neural fingerprint & generative graphs (D)"
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
              streakData.totalActiveDays >= 30
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-400 hover:bg-amber-500/25'
                : `${currentTheme.surface} ${currentTheme.surfaceHover} ${currentTheme.border} ${currentTheme.muted} hover:${currentTheme.text}`
            }`}
          >
            <Fingerprint className="w-3.5 h-3.5 text-amber-500" />
            <span className="hidden md:inline">DNA</span>
          </button>

          {/* Session Replay: Visual Timeline & Focus Pattern */}
          <button
            id="session-replay-header-toggle-btn"
            onClick={() => setIsReplayModalOpen(true)}
            title="Session Replay: View timeline of your focus & pause pattern (R)"
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
              activeReplayData
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20'
                : `${currentTheme.surface} ${currentTheme.surfaceHover} ${currentTheme.border} ${currentTheme.muted} hover:${currentTheme.text}`
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-emerald-500" />
            <span className="hidden md:inline">Replay</span>
          </button>

          {/* AI Debrief & Weekly Work Auto-Summary Toggle */}
          <button
            id="ai-debrief-header-toggle-btn"
            onClick={() => setIsDebriefOpen(true)}
            title="AI Session Debrief & weekly work auto-summary (A)"
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span className="hidden md:inline">AI Debrief</span>
          </button>

          {/* Smart Insights / Adaptive Pomodoro Toggle */}
          <button
            id="habits-toggle-btn"
            onClick={() => setIsHabitsModalOpen(true)}
            title="Smart Session Suggestions & Adaptive Momentum"
            className={`relative p-2 rounded-full border transition-all cursor-pointer ${currentTheme.surface} ${currentTheme.surfaceHover} ${currentTheme.border} ${
              activeSuggestion ? 'text-[#7D8471]' : currentTheme.muted
            } hover:${currentTheme.text}`}
          >
            <Sparkles className="w-4 h-4" />
            {activeSuggestion && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#7D8471] animate-pulse" />
            )}
          </button>

          {/* Keyboard Shortcuts Guide */}
          <button
            id="shortcuts-toggle-btn"
            onClick={() => setIsShortcutsOpen(true)}
            title="Keyboard shortcuts (?)"
            className={`p-2 rounded-full border transition-all cursor-pointer ${currentTheme.surface} ${currentTheme.surfaceHover} ${currentTheme.border} ${currentTheme.muted} hover:${currentTheme.text}`}
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {/* Settings Modal Toggle */}
          <button
            id="settings-toggle-btn"
            onClick={() => setIsSettingsOpen(true)}
            title="Timer settings"
            className={`p-2 rounded-full border transition-all cursor-pointer ${currentTheme.surface} ${currentTheme.surfaceHover} ${currentTheme.border} ${currentTheme.muted} hover:${currentTheme.text}`}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Focus Centerpiece */}
      <main
        id="app-main-content"
        className="w-full max-w-2xl mx-auto px-4 py-6 sm:py-8 flex flex-col items-center justify-center flex-1 relative z-10"
      >
        {/* Independent 2nd Screen Window Banner Notice */}
        {pipNotice && (
          <div className="w-full mb-4 p-3 rounded-2xl bg-[#7D8471]/15 border border-[#7D8471]/40 text-sm flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center gap-2 text-[#7D8471] dark:text-[#a8af9b]">
              <Monitor className="w-4 h-4 shrink-0 text-emerald-500" />
              <span className="text-xs sm:text-sm font-medium">{pipNotice}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {pipWindow && !pipWindow.closed && (
                <button
                  onClick={() => {
                    pipWindow.close();
                    setPipWindow(null);
                    setPipNotice(null);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#7D8471]/20 hover:bg-[#7D8471]/30 text-xs font-semibold text-[#7D8471] dark:text-[#a8af9b] transition-colors cursor-pointer"
                >
                  Dock Back
                </button>
              )}
              <button
                onClick={() => setPipNotice(null)}
                className="p-1 rounded-md hover:bg-black/10 dark:hover:bg-white/10 text-neutral-400 hover:text-neutral-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Break Overrun Nudge Notification Banner */}
        {isBreakOverrunActive && breakOverrunSeconds > 0 && (
          <BreakOverrunBanner
            overrunSeconds={breakOverrunSeconds}
            onStartFocus={handleStartFocusFromOverrun}
            onExtendBreak={handleExtendBreak}
            onDismiss={handleDismissOverrun}
            theme={currentTheme}
          />
        )}

        {/* App Tool Switcher: Timer | Stopwatch | Alarms */}
        {!isZenMode && (
          <div className="mb-4 sm:mb-6 flex items-center justify-center">
            <div
              id="app-tool-tab-bar"
              className={`inline-flex items-center p-1 rounded-full border transition-all duration-300 shadow-xs ${currentTheme.surface} ${currentTheme.border}`}
            >
              <button
                id="tab-btn-pomodoro"
                type="button"
                onClick={() => {
                  playSoftClick(0.1);
                  setActiveTab('pomodoro');
                }}
                className={`relative px-4 sm:px-5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'pomodoro'
                    ? `${currentTheme.buttonPrimary} ${currentTheme.buttonPrimaryText} shadow-xs`
                    : `${currentTheme.muted} hover:${currentTheme.text}`
                }`}
              >
                <Timer className="w-3.5 h-3.5" />
                <span>Timer</span>
                {isRunning && activeTab !== 'pomodoro' && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse ml-0.5" />
                )}
              </button>

              <button
                id="tab-btn-stopwatch"
                type="button"
                onClick={() => {
                  playSoftClick(0.1);
                  setActiveTab('stopwatch');
                }}
                className={`relative px-4 sm:px-5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'stopwatch'
                    ? `${currentTheme.buttonPrimary} ${currentTheme.buttonPrimaryText} shadow-xs`
                    : `${currentTheme.muted} hover:${currentTheme.text}`
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Stopwatch</span>
              </button>

              <button
                id="tab-btn-alarm"
                type="button"
                onClick={() => {
                  playSoftClick(0.1);
                  setActiveTab('alarm');
                }}
                className={`relative px-4 sm:px-5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'alarm'
                    ? `${currentTheme.buttonPrimary} ${currentTheme.buttonPrimaryText} shadow-xs`
                    : `${currentTheme.muted} hover:${currentTheme.text}`
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Alarms</span>
                {alarms.some((a) => a.enabled) && (
                  <span className="min-w-[16px] h-4 px-1 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-400 text-[10px] font-bold flex items-center justify-center">
                    {alarms.filter((a) => a.enabled).length}
                  </span>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Focus Timer Background Progress Banner (when user navigates to Stopwatch or Alarms) */}
        {activeTab !== 'pomodoro' && isRunning && (
          <div className="w-full max-w-xl mb-4 p-2.5 px-4 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-xs flex items-center justify-between animate-in fade-in">
            <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-200">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>
                <strong>{mode === 'focus' ? 'Focus Session' : 'Break'} Running:</strong>{' '}
                {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')} remaining
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('pomodoro')}
              className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] transition-colors cursor-pointer"
            >
              Return to Timer
            </button>
          </div>
        )}

        {/* Tab 1: Pomodoro Timer View */}
        {activeTab === 'pomodoro' && (
          <>
            {/* Mode Selector Tabs */}
            {!isZenMode && (
              <div className="mb-4 sm:mb-6">
                <ModeSelector
                  currentMode={mode}
                  onSelectMode={(newMode) => switchMode(newMode, false)}
                  theme={currentTheme}
                  isRunning={isRunning}
                />
              </div>
            )}

            {/* Smart Habit & Adaptive Suggestion Banner */}
            {!isZenMode && (
              <SmartSuggestionBanner
                suggestion={activeSuggestion}
                onApply={(mins) => handleApplyDuration(mins, true)}
                onDismiss={handleDismissSuggestion}
                onOpenHabitsInspector={() => setIsHabitsModalOpen(true)}
                theme={currentTheme}
              />
            )}

            {/* AI Smart Difficulty Prediction */}
            {!isZenMode && mode === 'focus' && (
              <AiDifficultyPredictionCard
                recentSessions={sessions}
                attempts={attempts}
                currentDurationMinutes={settings.focusDuration}
                onApplyDuration={(mins) => handleApplyDuration(mins, true)}
                theme={currentTheme}
                isRunning={isRunning}
              />
            )}

            {/* Hero Timer Display with Retro Flip Clock / Circular Ring */}
            <TimerDisplay
              mode={mode}
              timeLeft={timeLeft}
              totalDuration={totalDuration}
              isRunning={isRunning}
              onToggle={toggleTimer}
              onReset={resetTimer}
              onSkip={skipTimer}
              onAddMinutes={addMinutes}
              onOpenCustomDurationModal={() => setIsCustomDurationOpen(true)}
              theme={currentTheme}
              timerTheme={activeTimerThemeConfig}
              onOpenTimerThemeModal={handleOpenTimerThemeModal}
              isZenMode={isZenMode}
              isBreathingActive={isBreathingActive}
              onBreathingComplete={handleBreathingComplete}
              onBreathingCancel={handleBreathingCancel}
              soundEnabled={settings.chimeVolume > 0}
              clockStyle={settings.clockStyle || 'flip'}
              onToggleClockStyle={handleToggleClockStyle}
              flipSoundEnabled={settings.flipSoundEnabled ?? true}
              onToggleFlipSound={handleToggleFlipSound}
              onToggleFloating={toggleFloatingTimer}
              isFloatingOpen={isFloatingTimerOpen}
              onOpenIndependentWindow={openIndependentWindow}
              isIndependentWindowActive={!!pipWindow && !pipWindow.closed}
            />

            {/* AI Mood Check-In */}
            {!isZenMode && (
              <AiMoodCheckIn
                theme={currentTheme}
                task={task}
                focusDuration={settings.focusDuration}
                isRunning={isRunning}
                activeTip={activeMoodTip}
                onTipGenerated={handleUpdateActiveMoodTip}
              />
            )}

            {/* Auto-suggest Break Activity */}
            {!isZenMode && mode !== 'focus' && (
              <BreakActivityCard
                mode={mode}
                theme={currentTheme}
              />
            )}

            {/* Focus Task / Intention */}
            <TaskInput
              task={task}
              onUpdateTask={handleUpdateTask}
              theme={currentTheme}
              isCompleted={isTaskCompleted}
              onToggleComplete={handleToggleTaskComplete}
              completedTasksCount={completedTasks.length}
              onOpenTaskLog={() => setIsPastHistoryOpen(true)}
              sessionDurationMinutes={settings.focusDuration}
              onOpenTimeCapsule={() => setIsTimeCapsuleModalOpen(true)}
              sealedCapsulesCount={timeCapsules.filter((c) => c.status === 'sealed').length}
              onOpenPastHistory={() => setIsPastHistoryOpen(true)}
              historyCount={completedTasks.length + studyNotes.length}
              activeNotes={activeTaskNotes}
              onUpdateActiveNotes={setActiveTaskNotes}
            />
          </>
        )}

        {/* Tab 2: Precision Stopwatch View */}
        {activeTab === 'stopwatch' && (
          <StopwatchView
            theme={currentTheme}
            activeTask={task}
            onSaveAsFocusSession={handleSaveStopwatchFocusSession}
            clockStyle={settings.clockStyle || 'flip'}
          />
        )}

        {/* Tab 3: Study Alarms View */}
        {activeTab === 'alarm' && (
          <AlarmView
            alarms={alarms}
            onSaveAlarms={handleSaveAlarms}
            theme={currentTheme}
          />
        )}
      </main>

      {/* Footer: Ambient Sound Player & Daily Stats */}
      <footer
        id="app-bottom-footer"
        className={`w-full max-w-4xl mx-auto px-6 sm:px-12 pb-6 sm:pb-8 pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10 transition-opacity duration-300 ${
          isZenMode ? 'opacity-0 hover:opacity-100' : 'opacity-100'
        }`}
      >
        {/* Ambient Multi-Layer Mixer */}
        <AmbientSoundPlayer
          ambientLayers={settings.ambientLayers}
          masterVolume={settings.ambientVolume}
          onUpdateLayerVolume={handleUpdateLayerVolume}
          onUpdateAllLayers={handleUpdateAllLayers}
          onChangeMasterVolume={handleChangeMasterAmbientVolume}
          theme={currentTheme}
          isRunning={isRunning}
        />

        {/* Daily Stats Summary & Weekly Heatmap Trigger */}
        <StatsBar
          stats={todayStats}
          sessions={sessions}
          targetCycles={settings.longBreakInterval}
          theme={currentTheme}
          streakData={streakData}
          onOpenStreaksModal={() => setIsStreaksModalOpen(true)}
          completedTasksCount={completedTasks.length}
          onOpenTaskLog={() => setIsPastHistoryOpen(true)}
          onSeedDemoData={handleSeedDemoData}
          onOpenFocusDna={() => setIsFocusDnaOpen(true)}
          onOpenAiDebrief={() => setIsDebriefOpen(true)}
        />
      </footer>

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSave={handleUpdateSettings}
        onResetDefaults={handleResetDefaults}
        theme={currentTheme}
      />

      {/* Smart Habits & Adaptive Pomodoro Inspector Modal */}
      <SmartHabitsModal
        isOpen={isHabitsModalOpen}
        onClose={() => setIsHabitsModalOpen(false)}
        analysis={habitAnalysis}
        sessions={sessions}
        attempts={attempts}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onSeedSession={(s) => {
          const updated = saveSession(s);
          setSessions(updated);
        }}
        onSeedAttempt={(a) => {
          const updated = saveFocusAttempt(a);
          setAttempts(updated);
        }}
        onClearAttempts={() => {
          clearFocusAttempts();
          setAttempts([]);
          setDismissedSuggestionIds(new Set());
        }}
        onApplyDuration={(dur) => handleApplyDuration(dur, true)}
        theme={currentTheme}
      />

      {/* Keyboard Shortcuts Modal */}
      <KeyboardShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
        theme={currentTheme}
      />

      {/* Theme Packs Modal */}
      {isThemeModalOpen && (
        <ThemePacksModal
          currentTheme={settings.theme}
          onSelectTheme={(newTheme) => {
            handleUpdateSettings({ ...settings, theme: newTheme });
          }}
          currentTimerTheme={activeTimerThemeKey}
          onSelectTimerTheme={handleUpdateTimerTheme}
          initialTab={themeModalTab}
          onClose={() => setIsThemeModalOpen(false)}
          activeThemeConfig={currentTheme}
        />
      )}

      {/* Streaks & Milestones Modal */}
      {isStreaksModalOpen && (
        <StreaksModal
          streakData={streakData}
          onClose={() => setIsStreaksModalOpen(false)}
          theme={currentTheme}
          onOpenFocusDna={() => setIsFocusDnaOpen(true)}
        />
      )}

      {/* Completed Intentions Running Log Modal */}
      {isTaskLogOpen && (
        <TaskLogModal
          completedTasks={completedTasks}
          onSelectTaskToReuse={handleSelectTaskToReuse}
          onDeleteTask={handleDeleteCompletedTask}
          onClearAllTasks={handleClearAllCompletedTasks}
          onClose={() => setIsTaskLogOpen(false)}
          theme={currentTheme}
        />
      )}

      {/* Past Tasks & Study Notes History Modal (with exact date & time) */}
      {isPastHistoryOpen && (
        <PastHistoryNotesModal
          isOpen={isPastHistoryOpen}
          onClose={() => setIsPastHistoryOpen(false)}
          completedTasks={completedTasks}
          studyNotes={studyNotes}
          theme={currentTheme}
          onSelectTaskToReuse={handleSelectTaskToReuse}
          onUpdateTask={handleUpdateCompletedTask}
          onDeleteTask={handleDeleteCompletedTask}
          onAddNote={handleAddStudyNote}
          onUpdateNote={handleUpdateStudyNote}
          onDeleteNote={handleDeleteStudyNote}
          onClearAll={handleClearAllHistory}
        />
      )}

      {/* Streak Milestone Celebratory Badge & Confetti Modal */}
      {celebratingMilestone && (
        <StreakCelebrationModal
          milestone={celebratingMilestone}
          currentStreak={streakData.currentStreak}
          onClose={() => setCelebratingMilestone(null)}
          onViewAllMilestones={() => {
            setCelebratingMilestone(null);
            setIsStreaksModalOpen(true);
          }}
          theme={currentTheme}
        />
      )}

      {/* Study Room / Co-Focus & Weekly Leaderboard Modal */}
      <StudyRoomModal
        isOpen={isStudyRoomOpen}
        onClose={() => setIsStudyRoomOpen(false)}
        roomId={studyRoom.roomId}
        roomName={studyRoom.roomName}
        isConnected={studyRoom.isConnected}
        isConnecting={studyRoom.isConnecting}
        participants={studyRoom.participants}
        leaderboard={studyRoom.leaderboard}
        profile={studyRoom.profile}
        onJoinRoom={studyRoom.joinRoom}
        onLeaveRoom={studyRoom.leaveRoom}
        onUpdateProfile={studyRoom.updateProfile}
        onStartSimultaneousFocus={studyRoom.startSimultaneousFocus}
        onSendReaction={studyRoom.sendReaction}
        getShareableLink={studyRoom.getShareableLink}
        theme={currentTheme}
        currentMode={mode}
        isTimerRunning={isRunning}
        weeklyMinutes={weeklyMinutes}
      />

      {/* Simultaneous Focus Invitation Prompt Modal */}
      {simultaneousInvite && (
        <SimultaneousFocusPromptModal
          initiatorName={simultaneousInvite.initiatorName}
          durationMinutes={simultaneousInvite.durationMinutes}
          onAccept={handleAcceptSimultaneousSession}
          onDecline={() => setSimultaneousInvite(null)}
          theme={currentTheme}
        />
      )}

      {/* Real-time Encouragement Reaction Toast */}
      <ReactionToast reaction={studyRoom.lastReaction} />

      {/* Floating Timer Notification Toast */}
      {pipNotice && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full bg-neutral-900/90 backdrop-blur-md text-white border border-white/20 text-xs shadow-xl flex items-center gap-2 animate-fade-in pointer-events-none">
          <span>{pipNotice}</span>
        </div>
      )}

      {/* Time Capsule Modal (Vault & Creation) */}
      <TimeCapsuleModal
        isOpen={isTimeCapsuleModalOpen}
        onClose={() => setIsTimeCapsuleModalOpen(false)}
        capsules={timeCapsules}
        onSealNote={handleSealTimeCapsule}
        onSimulateUnlock={handleSimulateUnlockCapsule}
        onDeleteCapsule={handleDeleteTimeCapsule}
        currentTask={task}
        theme={currentTheme}
      />

      {/* 7-Day Due Time Capsule Reveal Modal ("Past you said: finish the DSA sheet. Did you?") */}
      {activeRevealCapsule && (
        <TimeCapsuleRevealModal
          capsule={activeRevealCapsule}
          onClose={() => setActiveRevealCapsule(null)}
          onAnswer={handleAnswerTimeCapsule}
          onSetCurrentTask={handleSetTaskFromTimeCapsule}
          theme={currentTheme}
        />
      )}

      {/* 30-Day Focus DNA: Unique Visual Pattern & Fingerprint Modal */}
      {isFocusDnaOpen && (
        <FocusDnaModal
          isOpen={isFocusDnaOpen}
          onClose={() => setIsFocusDnaOpen(false)}
          sessions={sessions}
          theme={currentTheme}
          onResetDnaData={handleResetFocusDnaData}
        />
      )}

      {/* AI Session Debrief: Asks accomplishment & auto-summarizes week's work into bullet points */}
      <AiSessionDebriefModal
        isOpen={isDebriefOpen}
        onClose={() => setIsDebriefOpen(false)}
        lastSession={debriefSessionData}
        recentSessions={sessions}
        theme={currentTheme}
      />

      {/* Pre-Session Ritual Checklist: Quick 3-item ritual before focus */}
      <PreSessionChecklistModal
        isOpen={isPreSessionChecklistOpen}
        onClose={() => setIsPreSessionChecklistOpen(false)}
        onConfirmStart={() => {
          setIsPreSessionChecklistOpen(false);
          startFocusDirectly();
        }}
        theme={currentTheme}
        task={task}
        focusMinutes={Math.round(totalDuration / 60)}
      />

      {/* Session Replay: Visual Timeline & Focus Patterns */}
      <SessionReplayModal
        isOpen={isReplayModalOpen}
        onClose={() => setIsReplayModalOpen(false)}
        replayData={activeReplayData}
        theme={currentTheme}
        onOpenDebrief={() => setIsDebriefOpen(true)}
      />

      {/* Native OS Always-On-Top Picture-in-Picture Window Portal */}
      {pipWindow && (
        <DocumentPiPPortal
          pipWindow={pipWindow}
          onClose={handleClosePipWindow}
          timeLeft={timeLeft}
          totalDuration={totalDuration}
          mode={mode}
          isRunning={isRunning}
          onToggleTimer={toggleTimer}
          onResetTimer={resetTimer}
          onSkipTimer={skipTimer}
          task={task}
          timerTheme={activeTimerThemeConfig}
          onSelectTimerTheme={handleUpdateTimerTheme}
        />
      )}

      {/* Global Ringing Alarm Modal */}
      {ringingAlarm && (
        <AlarmRingingModal
          alarm={ringingAlarm}
          theme={currentTheme}
          onDismiss={handleDismissRingingAlarm}
          onSnooze={handleSnoozeRingingAlarm}
        />
      )}

      {/* In-Page Draggable & Resizable Floating Mini Timer Window */}
      <FloatingTimerWidget
        isOpen={isFloatingTimerOpen && !pipWindow}
        onClose={() => setIsFloatingTimerOpen(false)}
        onExpand={() => {
          setIsFloatingTimerOpen(false);
          if (isZenMode) setIsZenMode(false);
        }}
        timeLeft={timeLeft}
        totalDuration={totalDuration}
        mode={mode}
        isRunning={isRunning}
        onToggleTimer={toggleTimer}
        onResetTimer={resetTimer}
        onSkipTimer={skipTimer}
        task={task}
        theme={currentTheme}
        timerTheme={activeTimerThemeConfig}
        onSelectTimerTheme={handleUpdateTimerTheme}
        onRequestNativePiP={openIndependentWindow}
        isNativePiPActive={!!pipWindow && !pipWindow.closed}
      />

      {/* Custom Duration (HH:MM:SS) Modal for Direct Setting or Adding Long Sessions */}
      <CustomDurationModal
        isOpen={isCustomDurationOpen}
        onClose={() => setIsCustomDurationOpen(false)}
        onSetDuration={handleSetCustomDuration}
        onAddDuration={handleAddCustomDuration}
        currentTimeLeft={timeLeft}
        theme={currentTheme}
      />
    </div>
  );
}
