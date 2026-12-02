export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

export type ThemeId =
  | 'sand'
  | 'minimal-dark'
  | 'forest'
  | 'ocean'
  | 'library'
  | 'mono'
  | 'charcoal'
  | 'coffee'
  | 'greenery'
  | 'cosmic-black'
  | 'morning-glow'
  | 'matcha'
  | 'nordic-sky'
  | 'lavender'
  | 'cherry-blossom';

export type AmbientLayerId = 'rain' | 'lofi' | 'whiteNoise' | 'waves' | 'binaural';

export type AmbientLayers = Record<AmbientLayerId, number>;

export type SoundType = 'none' | 'brownNoise' | 'pinkNoise' | 'rain' | 'binaural' | 'waves' | 'tick';

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

export interface TimerSettings {
  focusDuration: number; // in minutes
  shortBreakDuration: number;
  longBreakDuration: number;
  longBreakInterval: number; // e.g. every 4 sessions
  autoStartBreaks: boolean;
  autoStartFocus: boolean;
  soundEnabled: boolean;
  chimeVolume: number;
  ambientVolume: number;
  ambientSound: SoundType;
  ambientLayers: AmbientLayers;
  breathingCueEnabled: boolean;
  preSessionRitualEnabled?: boolean;
  theme: ThemeId;
  timerTheme?: ThemeId; // Dedicated theme specifically for the flip clock & floating timer
  clockStyle: 'flip' | 'ring';
  flipSoundEnabled: boolean;
  // Smart and Adaptive Settings
  smartSuggestionsEnabled: boolean;
  autoApplySmartHabit: boolean;
  adaptivePomodoroEnabled: boolean;
}

export interface FocusSession {
  id: string;
  mode: TimerMode;
  durationMinutes: number;
  completedAt: string; // ISO string
  taskName?: string;
  timeOfDay?: TimeOfDay;
}

export interface FocusAttempt {
  id: string;
  mode: TimerMode;
  targetDurationMinutes: number;
  elapsedSeconds: number;
  timestamp: string; // ISO string
  status: 'completed' | 'interrupted' | 'skipped';
  taskName?: string;
  timeOfDay: TimeOfDay;
}

export interface SmartSuggestion {
  id: string;
  type: 'time_of_day' | 'adaptive_momentum' | 'momentum_level_up';
  title: string;
  subtitle: string;
  description: string;
  suggestedMinutes: number;
  previousMinutes?: number;
  timeOfDay?: TimeOfDay;
  badge: string;
  actionText: string;
}

export interface HabitPattern {
  duration: number;
  count: number;
  percentage: number;
}

export interface HabitAnalysis {
  currentTimeOfDay: TimeOfDay;
  timeOfDayLabel: string;
  morningPattern?: HabitPattern;
  afternoonPattern?: HabitPattern;
  eveningPattern?: HabitPattern;
  currentSlotPreference?: HabitPattern;
  recentAttemptsCount: number;
  consecutiveInterrupted: number;
  consecutiveCompleted: number;
  lastFailedDuration?: number;
  adaptiveSuggestedDuration?: number;
}

export interface DailyStats {
  date: string; // YYYY-MM-DD
  totalMinutes: number;
  completedCycles: number;
}

export interface StreakMilestone {
  id: string;
  days: number;
  title: string;
  description: string;
  badgeEmoji: string;
  unlocked: boolean;
  unlockedAt?: string;
}

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  totalActiveDays: number;
  milestones: StreakMilestone[];
  recentlyUnlockedMilestone?: StreakMilestone | null;
}

export interface CompletedTask {
  id: string;
  title: string;
  completedAt: string; // ISO string with exact timestamp
  durationMinutes: number;
  mode: TimerMode;
  notes?: string;
  tags?: string[];
}

export interface StudyHistoryNote {
  id: string;
  title: string;
  content: string;
  createdAt: string; // ISO string with exact timestamp
  updatedAt?: string;
  associatedTaskId?: string;
  associatedTaskTitle?: string;
  durationMinutes?: number;
  tags?: string[];
  pinned?: boolean;
}

export interface HeatmapDay {
  date: string; // YYYY-MM-DD
  displayDate: string;
  dayOfWeek: number; // 0 (Sun) to 6 (Sat)
  totalMinutes: number;
  sessionCount: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface RoomParticipant {
  id: string;
  name: string;
  avatarColor: string;
  status: 'focusing' | 'onBreak' | 'idle';
  mode: TimerMode;
  timeLeft: number;
  totalDuration: number;
  weeklyMinutes: number;
  streakDays: number;
  lastUpdated: number;
}

export interface RoomLeaderboardEntry {
  id: string;
  name: string;
  avatarColor: string;
  weeklyMinutes: number;
  streakDays: number;
  lastSeen: number;
}

export interface StudyRoom {
  id: string;
  name: string;
  createdAt: number;
  participants: RoomParticipant[];
  leaderboard: RoomLeaderboardEntry[];
}

export interface BreakActivity {
  id: string;
  title: string;
  tagline: string;
  iconName: string;
  category: 'hydrate' | 'stretch' | 'eyes' | 'movement' | 'breathe' | 'mind';
  durationSeconds?: number;
}

export type CapsuleAnswer = 'completed' | 'in_progress' | 'missed';

export interface TimeCapsuleNote {
  id: string;
  note: string; // e.g. "finish the DSA sheet"
  createdAt: string; // ISO date string
  unlockAt: string; // ISO date string (7 days later by default)
  targetDurationDays: number; // e.g. 7
  status: 'sealed' | 'revealed' | 'answered';
  associatedTask?: string;
  answer?: CapsuleAnswer;
  reflection?: string;
  answeredAt?: string;
  revealedAt?: string;
}

export type FocusGraphType = 'fingerprint' | 'helix' | 'mandala' | 'contour';

export type FocusDnaPalette =
  | 'obsidianGold'
  | 'cyberSage'
  | 'cosmicIndigo'
  | 'solarSunset'
  | 'monochrome';

export interface FocusDnaMetrics {
  totalActiveDays: number;
  daysSinceFirstSession: number;
  isUnlocked: boolean;
  progressDays: number;
  totalFocusMinutes: number;
  totalSessions: number;
  averageSessionDuration: number;
  peakHour: number; // 0-23
  circadian: {
    morning: number; // 0-1
    afternoon: number;
    evening: number;
    night: number;
  };
  dayOfWeekRhythm: number[]; // 7 numbers (Sun..Sat), normalized 0-1
  hourlyDensity: number[]; // 24 numbers (0..23)
  flowConsistency: number; // 0 - 100 percentage
  deepWorkRatio: number; // percentage of sessions >= 40 mins
  archetypeTitle: string;
  archetypeDescription: string;
  genomeHash: string;
  topTasks: string[];
  dateRange: {
    start: string;
    end: string;
  };
}

// AI-Powered Feature Types
export interface AiMoodCheckInResult {
  mood: string;
  tip: string;
  timestamp: string;
  isCustom?: boolean;
}

export interface AiSessionDebriefResult {
  accomplishment: string;
  acknowledgment: string;
  weeklySummaryBullets: string[];
  statsHeadline: string;
  timestamp: string;
}

export interface AiDifficultyPrediction {
  currentDay: string;
  currentSlot: string; // e.g. "Tuesday Evening"
  isChallengingSlot: boolean;
  difficultyLevel: 'high' | 'moderate' | 'optimal';
  suggestedMinutes: number;
  headline: string; // e.g. "Tuesday evenings you focus poorly"
  reasoning: string;
  actionPrompt: string; // e.g. "Want to try a shorter 15-minute session today?"
  confidenceScore: number;
  completionRate?: number;
  historicalAvgMinutes?: number;
}

// Session Replay & Timeline Types
export interface SessionEvent {
  type: 'start' | 'pause' | 'resume' | 'complete' | 'reset';
  timestamp: number; // Date.now()
  secondsRemaining: number;
  formattedTime: string; // e.g. "18:00"
  label: string;
}

export interface SessionReplayData {
  sessionId: string;
  mode: TimerMode;
  taskName?: string;
  totalDurationSeconds: number;
  actualFocusSeconds: number;
  pausedSeconds: number;
  pauseCount: number;
  events: SessionEvent[];
  startedAt: string;
  completedAt: string;
  flowScore: number; // 0 - 100%
}

// App-level navigation mode
export type AppTab = 'pomodoro' | 'stopwatch' | 'alarm';

// Alarm Types
export type AlarmSound =
  | 'gentle-bell'
  | 'digital-alarm'
  | 'marimba'
  | 'clock-bell'
  | 'cosmic-chime';

export interface StudyAlarm {
  id: string;
  time: string; // "HH:MM" (24h format, e.g. "14:30")
  label: string; // e.g. "Wrap-up Study Block", "Physics Lecture"
  enabled: boolean;
  days: number[]; // 0=Sun, 1=Mon, ..., 6=Sat. Empty array means One-Time (today/tomorrow)
  sound: AlarmSound;
  volume: number; // 0.0 - 1.0
  snoozeUntil?: number | null; // epoch ms if currently snoozed
  createdAt: string;
}

// Stopwatch Types
export interface StopwatchLap {
  lapNumber: number;
  splitTimeMs: number; // Duration of this specific lap in ms
  totalTimeMs: number; // Cumulative total time up to this lap in ms
  timestamp: number;
}


