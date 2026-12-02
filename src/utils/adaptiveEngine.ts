import {
  FocusSession,
  FocusAttempt,
  TimeOfDay,
  HabitAnalysis,
  HabitPattern,
  SmartSuggestion,
  TimerSettings,
  TimerMode,
} from '../types';

const ATTEMPTS_KEY = 'study_timer_focus_attempts_v1';

/**
 * Determine the time of day bucket based on local hour
 */
export function getTimeOfDay(date: Date = new Date()): TimeOfDay {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 22) return 'evening';
  return 'night';
}

export function getTimeOfDayLabel(slot: TimeOfDay): string {
  switch (slot) {
    case 'morning':
      return 'Morning';
    case 'afternoon':
      return 'Afternoon';
    case 'evening':
      return 'Evening';
    case 'night':
      return 'Night';
  }
}

/**
 * Load logged focus attempts from localStorage
 */
export function loadFocusAttempts(): FocusAttempt[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load focus attempts', e);
    return [];
  }
}

/**
 * Record a new focus attempt (completed, interrupted, or skipped)
 */
export function saveFocusAttempt(attempt: FocusAttempt): FocusAttempt[] {
  try {
    const existing = loadFocusAttempts();
    const updated = [attempt, ...existing].slice(0, 60); // keep last 60 attempts
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Failed to save focus attempt', e);
    return [];
  }
}

/**
 * Clear all logged attempts
 */
export function clearFocusAttempts(): void {
  try {
    localStorage.removeItem(ATTEMPTS_KEY);
  } catch (e) {
    console.error('Failed to clear focus attempts', e);
  }
}

/**
 * Find the predominant focus duration for a set of sessions
 */
function extractPredominantPattern(sessions: FocusSession[]): HabitPattern | undefined {
  if (sessions.length === 0) return undefined;

  const durationCounts = new Map<number, number>();
  for (const s of sessions) {
    if (s.mode === 'focus') {
      const dur = s.durationMinutes;
      durationCounts.set(dur, (durationCounts.get(dur) || 0) + 1);
    }
  }

  let topDuration = 25;
  let maxCount = 0;
  for (const [dur, count] of durationCounts.entries()) {
    if (count > maxCount) {
      maxCount = count;
      topDuration = dur;
    }
  }

  if (maxCount === 0) return undefined;

  return {
    duration: topDuration,
    count: maxCount,
    percentage: Math.round((maxCount / sessions.length) * 100),
  };
}

/**
 * Analyzes session history and recent attempts to discover:
 * 1. Time-of-day preferences (e.g., Morning 25 min)
 * 2. Adaptive struggles (e.g., 2+ consecutive failures at 25 min)
 */
export function analyzeHabits(
  sessions: FocusSession[],
  attempts: FocusAttempt[],
  currentFocusDuration: number
): HabitAnalysis {
  const currentSlot = getTimeOfDay();

  // Split completed focus sessions by time of day
  const morningSessions = sessions.filter((s) => {
    if (s.mode !== 'focus') return false;
    const hour = new Date(s.completedAt).getHours();
    return s.timeOfDay === 'morning' || (hour >= 5 && hour < 12);
  });

  const afternoonSessions = sessions.filter((s) => {
    if (s.mode !== 'focus') return false;
    const hour = new Date(s.completedAt).getHours();
    return s.timeOfDay === 'afternoon' || (hour >= 12 && hour < 17);
  });

  const eveningSessions = sessions.filter((s) => {
    if (s.mode !== 'focus') return false;
    const hour = new Date(s.completedAt).getHours();
    return s.timeOfDay === 'evening' || (hour >= 17 && hour < 22);
  });

  const morningPattern = extractPredominantPattern(morningSessions);
  const afternoonPattern = extractPredominantPattern(afternoonSessions);
  const eveningPattern = extractPredominantPattern(eveningSessions);

  let currentSlotPreference: HabitPattern | undefined;
  if (currentSlot === 'morning') currentSlotPreference = morningPattern;
  else if (currentSlot === 'afternoon') currentSlotPreference = afternoonPattern;
  else if (currentSlot === 'evening') currentSlotPreference = eveningPattern;

  // Calculate consecutive interrupted focus attempts
  const focusAttempts = attempts.filter((a) => a.mode === 'focus');

  let consecutiveInterrupted = 0;
  let consecutiveCompleted = 0;
  let lastFailedDuration: number | undefined;

  for (const att of focusAttempts) {
    if (att.status === 'interrupted' || att.status === 'skipped') {
      if (consecutiveCompleted === 0) {
        consecutiveInterrupted++;
        if (!lastFailedDuration) {
          lastFailedDuration = att.targetDurationMinutes;
        }
      }
    } else if (att.status === 'completed') {
      if (consecutiveInterrupted === 0) {
        consecutiveCompleted++;
      } else {
        break;
      }
    }
  }

  // Calculate adaptive suggested duration
  let adaptiveSuggestedDuration: number | undefined;
  if (consecutiveInterrupted >= 2) {
    const failedDur = lastFailedDuration || currentFocusDuration;
    if (failedDur >= 25) {
      adaptiveSuggestedDuration = 15; // Step down to 15m as requested by user
    } else if (failedDur >= 20) {
      adaptiveSuggestedDuration = 12;
    } else if (failedDur >= 15) {
      adaptiveSuggestedDuration = 10;
    }
  }

  return {
    currentTimeOfDay: currentSlot,
    timeOfDayLabel: getTimeOfDayLabel(currentSlot),
    morningPattern,
    afternoonPattern,
    eveningPattern,
    currentSlotPreference,
    recentAttemptsCount: focusAttempts.length,
    consecutiveInterrupted,
    consecutiveCompleted,
    lastFailedDuration,
    adaptiveSuggestedDuration,
  };
}

/**
 * Generates actionable smart suggestions based on user habits and recent performance
 */
export function getSmartSuggestion(
  analysis: HabitAnalysis,
  currentFocusDuration: number,
  currentMode: TimerMode,
  settings: TimerSettings,
  dismissedIds: Set<string>
): SmartSuggestion | null {
  // Only evaluate suggestions when in focus mode or when timer is ready
  if (currentMode !== 'focus') return null;

  // 1. PRIORITY 1: Adaptive Pomodoro (Interruption / struggle detected)
  if (
    settings.adaptivePomodoroEnabled &&
    analysis.consecutiveInterrupted >= 2 &&
    analysis.adaptiveSuggestedDuration &&
    analysis.adaptiveSuggestedDuration !== currentFocusDuration
  ) {
    const suggestionId = `adaptive_pomodoro_${analysis.adaptiveSuggestedDuration}`;
    if (!dismissedIds.has(suggestionId)) {
      const failedMinutes = analysis.lastFailedDuration || currentFocusDuration;
      return {
        id: suggestionId,
        type: 'adaptive_momentum',
        title: 'Adaptive Pomodoro',
        subtitle: 'Rebuild Focus Flow',
        badge: 'Momentum Builder',
        description: `Noticing friction completing ${failedMinutes}-min sessions (${analysis.consecutiveInterrupted} consecutive interrupted). Switch to a 15-min sprint to overcome resistance and build momentum.`,
        suggestedMinutes: analysis.adaptiveSuggestedDuration,
        previousMinutes: failedMinutes,
        actionText: `Switch to ${analysis.adaptiveSuggestedDuration}m`,
      };
    }
  }

  // 2. PRIORITY 2: Momentum Level Up (User successfully completed 2+ short sessions)
  if (
    settings.adaptivePomodoroEnabled &&
    analysis.consecutiveCompleted >= 2 &&
    currentFocusDuration <= 15
  ) {
    const nextTarget = currentFocusDuration === 10 ? 15 : 25;
    const suggestionId = `momentum_level_up_${nextTarget}`;
    if (!dismissedIds.has(suggestionId)) {
      return {
        id: suggestionId,
        type: 'momentum_level_up',
        title: 'Momentum Restored',
        subtitle: 'Ready to expand',
        badge: 'Flow Established',
        description: `You've smoothly finished ${analysis.consecutiveCompleted} sessions at ${currentFocusDuration} min. Ready to stretch to ${nextTarget} min?`,
        suggestedMinutes: nextTarget,
        previousMinutes: currentFocusDuration,
        actionText: `Step up to ${nextTarget}m`,
      };
    }
  }

  // 3. PRIORITY 3: Smart Time-of-Day Suggestion (e.g. 25-min morning habit)
  if (settings.smartSuggestionsEnabled) {
    const { currentTimeOfDay, currentSlotPreference } = analysis;

    // Check if user has a learned habit in the current time slot (e.g., morning)
    if (
      currentSlotPreference &&
      currentSlotPreference.count >= 2 &&
      currentSlotPreference.duration !== currentFocusDuration
    ) {
      const suggestionId = `tod_${currentTimeOfDay}_${currentSlotPreference.duration}`;
      if (!dismissedIds.has(suggestionId)) {
        const slotName = getTimeOfDayLabel(currentTimeOfDay);
        return {
          id: suggestionId,
          type: 'time_of_day',
          title: `Smart ${slotName} Suggestion`,
          subtitle: 'Habit Learned',
          badge: `${slotName} Routine`,
          timeOfDay: currentTimeOfDay,
          description: `The app learned that you consistently complete ${currentSlotPreference.duration}-min sessions in the ${slotName.toLowerCase()} (${currentSlotPreference.count} sessions, ${currentSlotPreference.percentage}% consistency).`,
          suggestedMinutes: currentSlotPreference.duration,
          previousMinutes: currentFocusDuration,
          actionText: `Apply ${currentSlotPreference.duration}m`,
        };
      }
    }
  }

  return null;
}

/**
 * Seed helper to quickly demonstrate the "Morning 25-min habit" learning
 */
export function seedMorningHabitDemo(saveSessionFn: (s: FocusSession) => void): void {
  const now = new Date();
  // Create 3 morning sessions across recent days
  for (let i = 1; i <= 3; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    d.setHours(9, 15, 0, 0); // 9:15 AM
    saveSessionFn({
      id: `morning_demo_${i}_${Date.now()}`,
      mode: 'focus',
      durationMinutes: 25,
      completedAt: d.toISOString(),
      taskName: `Morning deep work ${i}`,
      timeOfDay: 'morning',
    });
  }
}

/**
 * Seed helper to quickly demonstrate the "Adaptive Pomodoro" resistance handling
 */
export function seedInterruptedStruggleDemo(
  saveAttemptFn: (a: FocusAttempt) => void
): void {
  const now = new Date();
  // Create 2 recent interrupted sessions at 25 minutes
  for (let i = 1; i <= 2; i++) {
    const d = new Date(now);
    d.setMinutes(d.getMinutes() - i * 35);
    saveAttemptFn({
      id: `struggle_demo_${i}_${Date.now()}`,
      mode: 'focus',
      targetDurationMinutes: 25,
      elapsedSeconds: 320, // ran for ~5 mins then interrupted
      timestamp: d.toISOString(),
      status: 'interrupted',
      taskName: 'Complex Reading & Problem Set',
      timeOfDay: getTimeOfDay(d),
    });
  }
}
