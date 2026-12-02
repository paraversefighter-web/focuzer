import {
  AiMoodCheckInResult,
  AiSessionDebriefResult,
  AiDifficultyPrediction,
  FocusSession,
  FocusAttempt,
} from '../types';

export async function fetchMoodTip(
  mood: string,
  task?: string,
  durationMinutes?: number
): Promise<AiMoodCheckInResult> {
  const res = await fetch('/api/ai/mood-checkin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mood, task, durationMinutes }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to fetch AI focus tip');
  }

  const data = await res.json();
  return {
    mood: data.mood,
    tip: data.tip,
    timestamp: new Date().toISOString(),
  };
}

export async function fetchSessionDebrief(
  accomplishment: string,
  currentSession: {
    task?: string;
    durationMinutes: number;
    date?: string;
  },
  recentSessions: FocusSession[]
): Promise<AiSessionDebriefResult> {
  const sanitizedSessions = recentSessions.map((s) => ({
    taskName: s.taskName,
    durationMinutes: s.durationMinutes,
    completedAt: s.completedAt,
    mode: s.mode,
  }));

  const res = await fetch('/api/ai/session-debrief', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      accomplishment,
      currentSession,
      recentSessions: sanitizedSessions,
    }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to fetch session debrief');
  }

  const data = await res.json();
  return {
    accomplishment: data.accomplishment,
    acknowledgment: data.acknowledgment,
    weeklySummaryBullets: data.weeklySummaryBullets || [],
    statsHeadline: data.statsHeadline || '',
    timestamp: new Date().toISOString(),
  };
}

export async function fetchDifficultyPrediction(
  recentSessions: FocusSession[],
  attempts?: FocusAttempt[]
): Promise<AiDifficultyPrediction> {
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const now = new Date();
  const currentDay = dayNames[now.getDay()];
  const currentHour = now.getHours();

  const sanitizedSessions = recentSessions.map((s) => ({
    taskName: s.taskName,
    durationMinutes: s.durationMinutes,
    completedAt: s.completedAt,
    mode: s.mode,
  }));

  const sanitizedAttempts = (attempts || []).map((a) => ({
    timestamp: a.timestamp,
    status: a.status,
    targetDurationMinutes: a.targetDurationMinutes,
    elapsedSeconds: a.elapsedSeconds,
  }));

  const res = await fetch('/api/ai/difficulty-prediction', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      currentDay,
      currentHour,
      recentSessions: sanitizedSessions,
      attempts: sanitizedAttempts,
    }),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || 'Failed to fetch difficulty prediction');
  }

  return await res.json();
}
