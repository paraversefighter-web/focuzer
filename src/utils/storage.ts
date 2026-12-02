import {
  TimerSettings,
  FocusSession,
  DailyStats,
  AmbientLayers,
  CompletedTask,
  TimeCapsuleNote,
  StudyAlarm,
  StudyHistoryNote,
} from '../types';

const SETTINGS_KEY = 'study_timer_settings_v1';
const SESSIONS_KEY = 'study_timer_sessions_v1';
const ACTIVE_TASK_KEY = 'study_timer_active_task_v1';
const COMPLETED_TASKS_KEY = 'study_timer_completed_tasks_v1';
const STUDY_NOTES_KEY = 'study_timer_notes_v1';
const UNLOCKED_MILESTONES_KEY = 'study_timer_unlocked_milestones_v1';
const TIME_CAPSULES_KEY = 'study_timer_time_capsules_v1';

export const DEFAULT_AMBIENT_LAYERS: AmbientLayers = {
  rain: 0,
  lofi: 0,
  whiteNoise: 0,
  waves: 0,
  binaural: 0,
};

export const DEFAULT_SETTINGS: TimerSettings = {
  focusDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  longBreakInterval: 4,
  autoStartBreaks: false,
  autoStartFocus: false,
  soundEnabled: true,
  chimeVolume: 0.7,
  ambientVolume: 0.5,
  ambientSound: 'none',
  ambientLayers: DEFAULT_AMBIENT_LAYERS,
  breathingCueEnabled: true,
  preSessionRitualEnabled: true,
  theme: 'sand',
  clockStyle: 'flip',
  flipSoundEnabled: true,
  smartSuggestionsEnabled: true,
  autoApplySmartHabit: false,
  adaptivePomodoroEnabled: true,
};

export function loadSettings(): TimerSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      ambientLayers: {
        ...DEFAULT_AMBIENT_LAYERS,
        ...(parsed.ambientLayers || {}),
      },
      breathingCueEnabled:
        typeof parsed.breathingCueEnabled === 'boolean'
          ? parsed.breathingCueEnabled
          : DEFAULT_SETTINGS.breathingCueEnabled,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: TimerSettings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings to localStorage', e);
  }
}

export function loadSessions(): FocusSession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      // Purge any synthetic or fake sample sessions so only real user sessions exist
      const filtered = parsed.filter(
        (s) => !s.id?.startsWith('dna_synth_') && !s.id?.startsWith('sample_')
      );
      if (filtered.length !== parsed.length) {
        localStorage.setItem(SESSIONS_KEY, JSON.stringify(filtered));
      }
      return filtered;
    }
    return [];
  } catch {
    return [];
  }
}

export function saveSession(session: FocusSession): FocusSession[] {
  try {
    const sessions = loadSessions();
    const updated = [session, ...sessions].slice(0, 100); // keep last 100 sessions
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Failed to save session', e);
    return [];
  }
}

export function loadActiveTask(): string {
  try {
    return localStorage.getItem(ACTIVE_TASK_KEY) || '';
  } catch {
    return '';
  }
}

export function saveActiveTask(task: string) {
  try {
    localStorage.setItem(ACTIVE_TASK_KEY, task);
  } catch (e) {
    console.error('Failed to save active task', e);
  }
}

export function getTodayStats(sessions: FocusSession[]): DailyStats {
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySessions = sessions.filter(s => s.completedAt.startsWith(todayStr) && s.mode === 'focus');
  
  const totalMinutes = todaySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const completedCycles = todaySessions.length;

  return {
    date: todayStr,
    totalMinutes,
    completedCycles,
  };
}

export function loadCompletedTasks(): CompletedTask[] {
  try {
    const raw = localStorage.getItem(COMPLETED_TASKS_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      // Remove any legacy sample dummy tasks so only real user tasks exist
      const filtered = parsed.filter(t => !t.id?.startsWith('task_sample_'));
      if (filtered.length !== parsed.length) {
        saveCompletedTasks(filtered);
      }
      return filtered;
    }
    return [];
  } catch {
    return [];
  }
}

export function saveCompletedTasks(tasks: CompletedTask[]): void {
  try {
    localStorage.setItem(COMPLETED_TASKS_KEY, JSON.stringify(tasks.slice(0, 200)));
  } catch (e) {
    console.error('Failed to save completed tasks', e);
  }
}

export function addCompletedTask(taskData: Omit<CompletedTask, 'id'>): CompletedTask[] {
  try {
    const current = loadCompletedTasks();
    const newTask: CompletedTask = {
      ...taskData,
      id: 'task_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    };
    const updated = [newTask, ...current];
    saveCompletedTasks(updated);
    return updated;
  } catch (e) {
    console.error('Failed to add completed task', e);
    return [];
  }
}

export function updateCompletedTask(id: string, updates: Partial<CompletedTask>): CompletedTask[] {
  try {
    const current = loadCompletedTasks();
    const updated = current.map(t => (t.id === id ? { ...t, ...updates } : t));
    saveCompletedTasks(updated);
    return updated;
  } catch (e) {
    console.error('Failed to update completed task', e);
    return [];
  }
}

export function deleteCompletedTask(id: string): CompletedTask[] {
  try {
    const current = loadCompletedTasks();
    const updated = current.filter(t => t.id !== id);
    saveCompletedTasks(updated);
    return updated;
  } catch (e) {
    console.error('Failed to delete completed task', e);
    return [];
  }
}

export function clearCompletedTasks(): void {
  try {
    localStorage.setItem(COMPLETED_TASKS_KEY, JSON.stringify([]));
  } catch (e) {
    console.error('Failed to clear completed tasks', e);
  }
}

// --- Study Notes Storage ---

export function loadStudyNotes(): StudyHistoryNote[] {
  try {
    const raw = localStorage.getItem(STUDY_NOTES_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      // Remove any legacy sample dummy notes so only notes written by the user exist
      const filtered = parsed.filter(n => !n.id?.startsWith('note_sample_'));
      if (filtered.length !== parsed.length) {
        saveStudyNotes(filtered);
      }
      return filtered;
    }
    return [];
  } catch {
    return [];
  }
}

export function saveStudyNotes(notes: StudyHistoryNote[]): void {
  try {
    localStorage.setItem(STUDY_NOTES_KEY, JSON.stringify(notes.slice(0, 200)));
  } catch (e) {
    console.error('Failed to save study notes', e);
  }
}

export function addStudyNote(
  noteData: Omit<StudyHistoryNote, 'id' | 'createdAt'> & { createdAt?: string }
): StudyHistoryNote[] {
  try {
    const current = loadStudyNotes();
    const newNote: StudyHistoryNote = {
      ...noteData,
      id: 'note_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      createdAt: noteData.createdAt || new Date().toISOString(),
    };
    const updated = [newNote, ...current];
    saveStudyNotes(updated);
    return updated;
  } catch (e) {
    console.error('Failed to add study note', e);
    return [];
  }
}

export function updateStudyNote(id: string, updates: Partial<StudyHistoryNote>): StudyHistoryNote[] {
  try {
    const current = loadStudyNotes();
    const updated = current.map(n =>
      n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
    );
    saveStudyNotes(updated);
    return updated;
  } catch (e) {
    console.error('Failed to update study note', e);
    return [];
  }
}

export function deleteStudyNote(id: string): StudyHistoryNote[] {
  try {
    const current = loadStudyNotes();
    const updated = current.filter(n => n.id !== id);
    saveStudyNotes(updated);
    return updated;
  } catch (e) {
    console.error('Failed to delete study note', e);
    return [];
  }
}

export function clearStudyNotes(): void {
  try {
    localStorage.setItem(STUDY_NOTES_KEY, JSON.stringify([]));
  } catch (e) {
    console.error('Failed to clear study notes', e);
  }
}

export function loadUnlockedMilestones(): Record<string, string> {
  try {
    const raw = localStorage.getItem(UNLOCKED_MILESTONES_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function saveUnlockedMilestone(id: string, timestamp: string): void {
  try {
    const current = loadUnlockedMilestones();
    current[id] = timestamp;
    localStorage.setItem(UNLOCKED_MILESTONES_KEY, JSON.stringify(current));
  } catch (e) {
    console.error('Failed to save unlocked milestone', e);
  }
}

// --- Time Capsule Notes for Future Self ---

export function loadTimeCapsules(): TimeCapsuleNote[] {
  try {
    const raw = localStorage.getItem(TIME_CAPSULES_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveTimeCapsules(capsules: TimeCapsuleNote[]): void {
  try {
    localStorage.setItem(TIME_CAPSULES_KEY, JSON.stringify(capsules.slice(0, 100)));
  } catch (e) {
    console.error('Failed to save time capsules', e);
  }
}

export function createTimeCapsule(
  note: string,
  days = 7,
  associatedTask?: string
): { capsule: TimeCapsuleNote; updatedList: TimeCapsuleNote[] } {
  const current = loadTimeCapsules();
  const now = new Date();
  const unlockDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  const newCapsule: TimeCapsuleNote = {
    id: 'capsule_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
    note: note.trim(),
    createdAt: now.toISOString(),
    unlockAt: unlockDate.toISOString(),
    targetDurationDays: days,
    status: 'sealed',
    associatedTask: associatedTask?.trim() || undefined,
  };

  const updatedList = [newCapsule, ...current];
  saveTimeCapsules(updatedList);
  return { capsule: newCapsule, updatedList };
}

export function updateTimeCapsule(
  id: string,
  updates: Partial<TimeCapsuleNote>
): TimeCapsuleNote[] {
  const current = loadTimeCapsules();
  const updated = current.map((c) => (c.id === id ? { ...c, ...updates } : c));
  saveTimeCapsules(updated);
  return updated;
}

export function deleteTimeCapsule(id: string): TimeCapsuleNote[] {
  const current = loadTimeCapsules();
  const updated = current.filter((c) => c.id !== id);
  saveTimeCapsules(updated);
  return updated;
}

/**
 * Check for sealed time capsules whose unlock time has passed
 */
export function getDueTimeCapsules(capsules?: TimeCapsuleNote[]): TimeCapsuleNote[] {
  const list = capsules || loadTimeCapsules();
  const now = new Date().getTime();
  return list.filter((c) => c.status === 'sealed' && new Date(c.unlockAt).getTime() <= now);
}

/**
 * Seeds a demo "finish the DSA sheet" time capsule if the user has no capsules yet
 */
export function initTimeCapsulesWithSampleIfNeeded(): {
  capsules: TimeCapsuleNote[];
  readyForReveal: boolean;
} {
  const existing = loadTimeCapsules();
  if (existing.length > 0) {
    const due = getDueTimeCapsules(existing);
    return { capsules: existing, readyForReveal: due.length > 0 };
  }

  // Seed sample note from prompt: "finish the DSA sheet" created 7 days ago
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000 + 1000); // 7 days ago
  const sampleCapsule: TimeCapsuleNote = {
    id: 'sample_capsule_dsa',
    note: 'finish the DSA sheet',
    createdAt: sevenDaysAgo.toISOString(),
    unlockAt: new Date(Date.now() - 60 * 1000).toISOString(), // Unlocked just now (ready for reveal)
    targetDurationDays: 7,
    status: 'sealed',
    associatedTask: 'Data Structures & Algorithms - Dynamic Programming',
  };

  const initial = [sampleCapsule];
  saveTimeCapsules(initial);
  return { capsules: initial, readyForReveal: true };
}

// ==========================================
// STUDY ALARMS STORAGE
// ==========================================
const ALARMS_KEY = 'study_timer_alarms_v1';

export const DEFAULT_ALARMS: StudyAlarm[] = [];

const LEGACY_PRESET_ALARM_IDS = new Set([
  'alarm_morning_prep',
  'alarm_afternoon_reset',
  'alarm_daily_wrap',
]);

const LEGACY_PRESET_ALARM_LABELS = new Set([
  'Morning Study Readiness & Coffee',
  'Afternoon Deep Work Sprint',
  'Wrap Up & Review Daily Notes',
]);

export function loadAlarms(): StudyAlarm[] {
  try {
    const raw = localStorage.getItem(ALARMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      // Filter out any default/preset alarms so only user-created alarms exist
      const filtered = parsed.filter(
        (a) =>
          !LEGACY_PRESET_ALARM_IDS.has(a.id) &&
          !LEGACY_PRESET_ALARM_LABELS.has(a.label)
      );
      if (filtered.length !== parsed.length) {
        saveAlarms(filtered);
      }
      return filtered;
    }
    return [];
  } catch {
    return [];
  }
}

export function saveAlarms(alarms: StudyAlarm[]): void {
  try {
    localStorage.setItem(ALARMS_KEY, JSON.stringify(alarms));
  } catch (e) {
    console.error('Failed to save alarms', e);
  }
}

