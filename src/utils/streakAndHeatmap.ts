import confetti from 'canvas-confetti';
import { FocusSession, HeatmapDay, StreakData, StreakMilestone } from '../types';
import { loadUnlockedMilestones, saveUnlockedMilestone } from './storage';

export const MILESTONE_DEFINITIONS: Array<{
  id: string;
  days: number;
  title: string;
  description: string;
  badgeEmoji: string;
}> = [
  {
    id: 'streak_1',
    days: 1,
    title: 'First Spark',
    description: 'Began your journey with a daily focus session',
    badgeEmoji: '🌱',
  },
  {
    id: 'streak_3',
    days: 3,
    title: 'Flow Seeker',
    description: '3 consecutive days of deep study sessions',
    badgeEmoji: '⚡',
  },
  {
    id: 'streak_5',
    days: 5,
    title: 'Focus Momentum',
    description: '5 consecutive days showing steady discipline',
    badgeEmoji: '🎯',
  },
  {
    id: 'streak_7',
    days: 7,
    title: '7-Day Streak Master',
    description: 'A full week of uninterrupted daily flow!',
    badgeEmoji: '🔥',
  },
  {
    id: 'streak_14',
    days: 14,
    title: 'Fortitude Champion',
    description: '2 weeks of ironclad study consistency',
    badgeEmoji: '🏆',
  },
  {
    id: 'streak_21',
    days: 21,
    title: 'Habit Locked In',
    description: '3 weeks of neuroplastic habit reinforcement',
    badgeEmoji: '💎',
  },
  {
    id: 'streak_30',
    days: 30,
    title: 'Zen Legend',
    description: '30 days of uncompromising study excellence',
    badgeEmoji: '👑',
  },
];

/**
 * Format a Date object as local YYYY-MM-DD
 */
export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parse YYYY-MM-DD to local Date object at midnight
 */
export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d, 0, 0, 0, 0);
}

/**
 * Calculates current streak, longest streak, and milestone statuses
 */
export function calculateStreakAndMilestones(
  sessions: FocusSession[],
  checkNewMilestone: boolean = false
): StreakData {
  const focusSessions = sessions.filter((s) => s.mode === 'focus');
  const storedUnlocked = loadUnlockedMilestones();

  // Extract unique active dates
  const activeDateSet = new Set<string>();
  focusSessions.forEach((s) => {
    try {
      const date = new Date(s.completedAt);
      if (!isNaN(date.getTime())) {
        activeDateSet.add(formatLocalDate(date));
      }
    } catch {
      // ignore malformed
    }
  });

  const sortedDates = Array.from(activeDateSet).sort();
  const totalActiveDays = sortedDates.length;

  if (sortedDates.length === 0) {
    const milestones: StreakMilestone[] = MILESTONE_DEFINITIONS.map((m) => ({
      ...m,
      unlocked: false,
    }));
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: null,
      totalActiveDays: 0,
      milestones,
    };
  }

  // Calculate Longest Streak
  let longestStreak = 0;
  let runningCount = 0;
  let prevDate: Date | null = null;

  for (const dateStr of sortedDates) {
    const currDate = parseLocalDate(dateStr);
    if (!prevDate) {
      runningCount = 1;
    } else {
      const diffMs = currDate.getTime() - prevDate.getTime();
      const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        runningCount += 1;
      } else if (diffDays > 1) {
        runningCount = 1;
      }
    }
    if (runningCount > longestStreak) {
      longestStreak = runningCount;
    }
    prevDate = currDate;
  }

  // Calculate Current Streak
  const todayStr = formatLocalDate(new Date());
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = formatLocalDate(yesterday);

  let currentStreak = 0;
  let lastActiveDate: string | null = null;

  // Streak is alive if user has session today OR yesterday
  if (activeDateSet.has(todayStr)) {
    lastActiveDate = todayStr;
    currentStreak = 1;
    let checkDate = new Date();
    while (true) {
      checkDate.setDate(checkDate.getDate() - 1);
      const prevStr = formatLocalDate(checkDate);
      if (activeDateSet.has(prevStr)) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  } else if (activeDateSet.has(yesterdayStr)) {
    lastActiveDate = yesterdayStr;
    currentStreak = 1;
    let checkDate = new Date(yesterday);
    while (true) {
      checkDate.setDate(checkDate.getDate() - 1);
      const prevStr = formatLocalDate(checkDate);
      if (activeDateSet.has(prevStr)) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  } else {
    // Last active date was before yesterday
    lastActiveDate = sortedDates[sortedDates.length - 1] || null;
    currentStreak = 0;
  }

  // Evaluate Milestones
  let newlyUnlocked: StreakMilestone | null = null;

  const milestones: StreakMilestone[] = MILESTONE_DEFINITIONS.map((def) => {
    const isUnlockedByStreak = currentStreak >= def.days || longestStreak >= def.days;
    const previouslyUnlockedAt = storedUnlocked[def.id];
    const isUnlocked = isUnlockedByStreak || !!previouslyUnlockedAt;

    let unlockedAt = previouslyUnlockedAt;
    if (isUnlocked && !previouslyUnlockedAt) {
      unlockedAt = new Date().toISOString();
      saveUnlockedMilestone(def.id, unlockedAt);
      if (checkNewMilestone && currentStreak >= def.days) {
        newlyUnlocked = {
          ...def,
          unlocked: true,
          unlockedAt,
        };
      }
    }

    return {
      ...def,
      unlocked: isUnlocked,
      unlockedAt,
    };
  });

  return {
    currentStreak,
    longestStreak,
    lastActiveDate,
    totalActiveDays,
    milestones,
    recentlyUnlockedMilestone: newlyUnlocked,
  };
}

/**
 * Triggers celebratory confetti animation with theme-friendly palette
 */
export function triggerMilestoneCelebration(title?: string): void {
  try {
    // Primary burst
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.65 },
      colors: ['#7D8471', '#D4AF37', '#E5A93C', '#4A6B53', '#9AC2A9', '#FFFFFF'],
      disableForReducedMotion: true,
    });

    // Side cannons after slight delay
    setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#D4AF37', '#9AC2A9', '#7D8471'],
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#D4AF37', '#9AC2A9', '#7D8471'],
      });
    }, 250);
  } catch (err) {
    console.error('Confetti animation error', err);
  }
}

/**
 * Builds a GitHub-style weekly grid (Sun to Sat) for the past N weeks
 */
export function buildWeeklyHeatmapData(
  sessions: FocusSession[],
  weeksCount: number = 8
): {
  weeks: HeatmapDay[][];
  totalFocusMinutes: number;
  totalSessionsCount: number;
  activeDaysCount: number;
  highestDayMinutes: number;
} {
  // Aggregate minutes and session count by local date YYYY-MM-DD
  const dateDataMap = new Map<string, { minutes: number; count: number }>();

  sessions.forEach((s) => {
    if (s.mode === 'focus') {
      try {
        const d = new Date(s.completedAt);
        if (!isNaN(d.getTime())) {
          const dateStr = formatLocalDate(d);
          const current = dateDataMap.get(dateStr) || { minutes: 0, count: 0 };
          current.minutes += s.durationMinutes;
          current.count += 1;
          dateDataMap.set(dateStr, current);
        }
      } catch {
        // ignore
      }
    }
  });

  // Determine end date: upcoming or current Saturday of this week
  const today = new Date();
  const endOfWeek = new Date(today);
  // day: 0=Sun, 6=Sat. Days to add to reach Saturday: 6 - day
  const daysToSaturday = 6 - endOfWeek.getDay();
  endOfWeek.setDate(endOfWeek.getDate() + daysToSaturday);

  // Total days to display = weeksCount * 7
  const totalDays = weeksCount * 7;
  const startDate = new Date(endOfWeek);
  startDate.setDate(startDate.getDate() - totalDays + 1);

  const weeks: HeatmapDay[][] = [];
  let currentWeek: HeatmapDay[] = [];

  let totalFocusMinutes = 0;
  let totalSessionsCount = 0;
  let activeDaysCount = 0;
  let highestDayMinutes = 0;

  const cursor = new Date(startDate);

  for (let i = 0; i < totalDays; i++) {
    const dateStr = formatLocalDate(cursor);
    const dayOfWeek = cursor.getDay();
    const data = dateDataMap.get(dateStr) || { minutes: 0, count: 0 };

    if (data.minutes > 0) {
      activeDaysCount += 1;
      totalFocusMinutes += data.minutes;
      totalSessionsCount += data.count;
      if (data.minutes > highestDayMinutes) {
        highestDayMinutes = data.minutes;
      }
    }

    // Intensity level based on minutes:
    // 0: 0 mins
    // 1: 1 - 24 mins
    // 2: 25 - 49 mins (approx 1 standard session)
    // 3: 50 - 99 mins (approx 2-3 sessions)
    // 4: 100+ mins (4+ sessions)
    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (data.minutes >= 100) level = 4;
    else if (data.minutes >= 50) level = 3;
    else if (data.minutes >= 25) level = 2;
    else if (data.minutes > 0) level = 1;

    const displayDate = cursor.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });

    currentWeek.push({
      date: dateStr,
      displayDate,
      dayOfWeek,
      totalMinutes: data.minutes,
      sessionCount: data.count,
      level,
    });

    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }

    cursor.setDate(cursor.getDate() + 1);
  }

  if (currentWeek.length > 0) {
    weeks.push(currentWeek);
  }

  return {
    weeks,
    totalFocusMinutes,
    totalSessionsCount,
    activeDaysCount,
    highestDayMinutes,
  };
}

/**
 * Generates sample past study sessions for exploring the heatmap and streaks
 */
export function generateSampleActivity(): FocusSession[] {
  const sampleSessions: FocusSession[] = [];
  const tasks = [
    'Deep Work: Mathematics & Algorithm Proofs',
    'Literature Review & Synthesis Notes',
    'Research Paper Draft Chapter 2',
    'Problem Set 4 Solutions',
    'Language Grammar & Vocabulary Drill',
    'Organic Chemistry Reaction Pathways',
  ];

  const today = new Date();

  // Create active streaks over the past 14 days
  for (let d = 0; d < 28; d++) {
    const sessionDate = new Date(today);
    sessionDate.setDate(sessionDate.getDate() - d);

    // Skip a few random days beyond day 8 to simulate realistic streaks
    if (d > 7 && (d === 10 || d === 17 || d === 24)) {
      continue;
    }

    // 1 to 4 sessions per active day
    const numSessions = (d % 3) + 1;
    for (let s = 0; s < numSessions; s++) {
      sessionDate.setHours(9 + s * 3, 30, 0, 0);
      sampleSessions.push({
        id: `sample_${d}_${s}`,
        mode: 'focus',
        durationMinutes: [25, 45, 50, 25][(d + s) % 4],
        completedAt: sessionDate.toISOString(),
        taskName: tasks[(d + s) % tasks.length],
        timeOfDay: s === 0 ? 'morning' : s === 1 ? 'afternoon' : 'evening',
      });
    }
  }

  return sampleSessions;
}
