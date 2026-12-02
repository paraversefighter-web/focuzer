import { GoogleGenAI } from '@google/genai';

let aiClient: GoogleGenAI | null = null;

const PRIMARY_TEXT_MODEL = 'gemini-3.8-flash';
const FALLBACK_TEXT_MODEL = 'gemini-3.1-flash-lite';

function getAi(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

/**
 * Resilient helper to generate text with automatic fallback for high-demand spikes (503/429/UNAVAILABLE)
 */
async function generateContentWithFallback(params: {
  contents: string;
  config?: any;
}): Promise<string | null> {
  const ai = getAi();
  if (!ai) return null;

  // 1. Attempt with primary model
  try {
    const response = await ai.models.generateContent({
      model: PRIMARY_TEXT_MODEL,
      contents: params.contents,
      config: params.config,
    });
    const text = response.text?.trim();
    if (text) return text;
  } catch (primaryErr: any) {
    const errMsg = String(primaryErr?.message || '');
    const isHighDemandOrUnavailable =
      primaryErr?.status === 503 ||
      primaryErr?.status === 429 ||
      primaryErr?.code === 503 ||
      primaryErr?.code === 429 ||
      errMsg.includes('503') ||
      errMsg.includes('high demand') ||
      errMsg.includes('UNAVAILABLE') ||
      errMsg.includes('Resource has been exhausted');

    // 2. If primary model is experiencing temporary demand spikes, immediately try fallback model
    if (isHighDemandOrUnavailable) {
      try {
        const fallbackResponse = await ai.models.generateContent({
          model: FALLBACK_TEXT_MODEL,
          contents: params.contents,
          config: params.config,
        });
        const fallbackText = fallbackResponse.text?.trim();
        if (fallbackText) return fallbackText;
      } catch {
        // Both models temporarily constrained; gracefully proceed to deterministic heuristic
      }
    }
  }

  return null;
}

// 1. AI Mood Check-in
export async function generateMoodFocusTip(params: {
  mood: string;
  task?: string;
  durationMinutes?: number;
}): Promise<{ mood: string; tip: string }> {
  const { mood, task, durationMinutes = 25 } = params;
  const cleanMood = mood.trim();

  if (cleanMood) {
    try {
      const prompt = `The user is starting a ${durationMinutes}-minute study focus session.
Current mood/feeling typed by user: "${cleanMood}"
${task ? `Planned task: "${task}"` : ''}

Provide exactly ONE short, personalized, actionable focus tip tailored directly to this emotional state.
Rules:
- Maximum 1-2 sentences (under 25 words total).
- High impact, psychologically sound cognitive advice (e.g. cognitive ramp-up if tired, task deconstruction if anxious, sensory grounding if restless, deep work protection if energized).
- Output ONLY the tip. No quotes, no markdown, no filler.`;

      const text = await generateContentWithFallback({
        contents: prompt,
        config: {
          temperature: 0.7,
        },
      });

      if (text) {
        // Strip surrounding quotes if any
        const sanitized = text.replace(/^["']|["']$/g, '').trim();
        return { mood: cleanMood, tip: sanitized };
      }
    } catch {
      // Gracefully fall back to deterministic pattern below
    }
  }

  // High-quality deterministic fallback based on sentiment / keywords
  const lower = cleanMood.toLowerCase();
  let fallbackTip = 'Protect the first 5 minutes with zero distractions; momentum builds quietly once you begin.';

  if (/tired|exhaust|sleepy|drained|burnout|groggy|lethargic/.test(lower)) {
    fallbackTip = 'Lower the bar for the first 8 minutes: read or outline at a gentle pace with hydration close by.';
  } else if (/anxious|stress|overwhelm|nervous|panic|deadline|behind/.test(lower)) {
    fallbackTip = 'Isolate the smallest verifiable sub-task. Ignore the whole mountain and solve just one 5-minute problem.';
  } else if (/distract|scatter|procrastinat|restless|bored|scrolling|phone/.test(lower)) {
    fallbackTip = 'Close every unrelated tab, take 3 deep belly breaths, and commit to 10 minutes before judging your progress.';
  } else if (/energ|focus|ready|pump|hyped|fire|laser|great|motivated/.test(lower)) {
    fallbackTip = 'Channel this peak energy directly into your most complex roadblock while your working memory is crystal clear.';
  } else if (/sad|down|unmotivat|meh|stuck|hard|lost/.test(lower)) {
    fallbackTip = 'Action produces clarity, not the other way around. Type one rough sentence and let the friction dissolve.';
  } else if (/calm|peace|chill|good|fine|relax/.test(lower)) {
    fallbackTip = 'You are in an optimal baseline state. Settle into a steady, uninterrupted cadence and guard this flow.';
  }

  return { mood: cleanMood || 'Present & Ready', tip: fallbackTip };
}

// 2. AI Session Debrief & Auto-Summarize Week's Work
export interface RecentSessionSummaryItem {
  taskName?: string;
  durationMinutes: number;
  completedAt: string;
  mode?: string;
}

export async function generateSessionDebrief(params: {
  accomplishment: string;
  currentSession: {
    task?: string;
    durationMinutes: number;
    date?: string;
  };
  recentSessions: RecentSessionSummaryItem[];
}): Promise<{
  accomplishment: string;
  acknowledgment: string;
  weeklySummaryBullets: string[];
  statsHeadline: string;
}> {
  const { accomplishment, currentSession, recentSessions } = params;
  const cleanAccomplishment = accomplishment.trim() || currentSession.task || 'Completed focus block';

  // Calculate weekly stats
  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const weekSessions = (recentSessions || []).filter(
    (s) => s.mode !== 'shortBreak' && s.mode !== 'longBreak' && new Date(s.completedAt) >= oneWeekAgo
  );

  const totalWeekMinutes =
    weekSessions.reduce((acc, s) => acc + (s.durationMinutes || 0), 0) + (currentSession.durationMinutes || 0);
  const totalHours = (totalWeekMinutes / 60).toFixed(1);
  const totalCount = weekSessions.length + 1;
  const statsHeadline = `${totalHours} hours logged across ${totalCount} deep focus sessions this week`;

  try {
    const recentTasksList = [
      ...weekSessions.map((s) => s.taskName).filter(Boolean),
      cleanAccomplishment,
    ].slice(-15);

    const prompt = `A user just finished a ${currentSession.durationMinutes}-minute study focus session.
They reported their accomplishment: "${cleanAccomplishment}"
Original target task: "${currentSession.task || 'General study'}"

Their recent focus session tasks logged this week:
${JSON.stringify(recentTasksList, null, 2)}
Total week focus: ${totalHours} hours over ${totalCount} sessions.

Please generate:
1. "acknowledgment": Exactly 1 warm, specific, validating coach sentence acknowledging this accomplishment (under 20 words).
2. "weeklySummaryBullets": An array of 3 to 5 concise, professional, bullet-point accomplishments summarizing their work this week (synthesizing logged tasks, key themes, and study progress into clear deliverables).
3. "statsHeadline": "${statsHeadline}"

Return strictly valid JSON with keys "acknowledgment", "weeklySummaryBullets", and "statsHeadline". Do not include markdown code block backticks.`;

    const text = await generateContentWithFallback({
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.4,
      },
    });

    if (text) {
      const parsed = JSON.parse(text);
      if (parsed.acknowledgment && Array.isArray(parsed.weeklySummaryBullets)) {
        return {
          accomplishment: cleanAccomplishment,
          acknowledgment: parsed.acknowledgment,
          weeklySummaryBullets: parsed.weeklySummaryBullets,
          statsHeadline: parsed.statsHeadline || statsHeadline,
        };
      }
    }
  } catch {
    // Gracefully fall back to algorithmic summary below
  }

  // Deterministic fallback summary
  const taskMap = new Map<string, number>();
  weekSessions.forEach((s) => {
    const name = s.taskName?.trim() || 'Core Study Block';
    taskMap.set(name, (taskMap.get(name) || 0) + s.durationMinutes);
  });
  taskMap.set(cleanAccomplishment, (taskMap.get(cleanAccomplishment) || 0) + currentSession.durationMinutes);

  const topTasks = Array.from(taskMap.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const weeklySummaryBullets: string[] = [
    `✓ Latest: ${cleanAccomplishment} (${currentSession.durationMinutes}m focus)`,
    ...topTasks
      .filter(([name]) => name !== cleanAccomplishment)
      .map(([name, mins]) => `• ${name} — ${mins} mins dedicated`),
    `• Accumulated ${totalHours} hours of uninterrupted cognitive flow this week across ${totalCount} sessions`,
  ];

  return {
    accomplishment: cleanAccomplishment,
    acknowledgment: `Great work locking in ${cleanAccomplishment} under ${currentSession.durationMinutes} minutes of dedicated focus.`,
    weeklySummaryBullets,
    statsHeadline,
  };
}

// 3. Smart Difficulty Prediction
export interface SessionLogForPrediction {
  completedAt: string;
  durationMinutes: number;
  mode?: string;
  taskName?: string;
}

export interface AttemptLogForPrediction {
  timestamp: string;
  status: 'completed' | 'interrupted' | 'skipped';
  targetDurationMinutes: number;
  elapsedSeconds: number;
}

export async function predictFocusDifficulty(params: {
  currentDay: string; // e.g. "Tuesday"
  currentHour: number; // 0 - 23
  recentSessions: SessionLogForPrediction[];
  attempts?: AttemptLogForPrediction[];
}): Promise<{
  currentDay: string;
  currentSlot: string;
  isChallengingSlot: boolean;
  difficultyLevel: 'high' | 'moderate' | 'optimal';
  suggestedMinutes: number;
  headline: string;
  reasoning: string;
  actionPrompt: string;
  confidenceScore: number;
  completionRate: number;
  historicalAvgMinutes: number;
}> {
  const { currentDay, currentHour, recentSessions = [], attempts = [] } = params;

  // Compute time of day bucket
  let slotLabel = 'Evening';
  if (currentHour >= 5 && currentHour < 12) slotLabel = 'Morning';
  else if (currentHour >= 12 && currentHour < 17) slotLabel = 'Afternoon';
  else if (currentHour >= 17 && currentHour < 22) slotLabel = 'Evening';
  else slotLabel = 'Late Night';

  const fullSlotName = `${currentDay} ${slotLabel}`;

  // Analyze historical sessions matching this day of week
  const dayIndexMap: Record<string, number> = {
    Sunday: 0,
    Monday: 1,
    Tuesday: 2,
    Wednesday: 3,
    Thursday: 4,
    Friday: 5,
    Saturday: 6,
  };
  const targetDayNum = dayIndexMap[currentDay] ?? new Date().getDay();

  // Filter attempts or sessions for target day
  const matchingDaySessions = recentSessions.filter((s) => {
    const d = new Date(s.completedAt);
    return !isNaN(d.getTime()) && d.getDay() === targetDayNum;
  });

  const matchingDayAttempts = attempts.filter((a) => {
    const d = new Date(a.timestamp);
    return !isNaN(d.getTime()) && d.getDay() === targetDayNum;
  });

  // Calculate completion rate
  let completionRate = 80;
  if (matchingDayAttempts.length >= 2) {
    const completed = matchingDayAttempts.filter((a) => a.status === 'completed').length;
    completionRate = Math.round((completed / matchingDayAttempts.length) * 100);
  } else if (matchingDaySessions.length > 0) {
    // If sessions exist, estimate from duration pattern
    const avg =
      matchingDaySessions.reduce((acc, s) => acc + s.durationMinutes, 0) / matchingDaySessions.length;
    completionRate = avg < 20 ? 55 : 85;
  } else {
    // Default baseline pattern for standard circadian rhythm:
    // Tuesday/Sunday evenings and Friday afternoons typically suffer cognitive dips
    if ((currentDay === 'Tuesday' || currentDay === 'Sunday') && (slotLabel === 'Evening' || slotLabel === 'Late Night')) {
      completionRate = 48;
    } else if (currentDay === 'Friday' && slotLabel === 'Afternoon') {
      completionRate = 58;
    } else if (slotLabel === 'Morning') {
      completionRate = 90;
    } else {
      completionRate = 75;
    }
  }

  const avgMinutes =
    matchingDaySessions.length > 0
      ? Math.round(
          matchingDaySessions.reduce((acc, s) => acc + s.durationMinutes, 0) / matchingDaySessions.length
        )
      : completionRate < 60
      ? 18
      : 25;

  const isChallenging = completionRate < 68 || (slotLabel === 'Evening' && currentDay === 'Tuesday') || (slotLabel === 'Late Night');
  const difficultyLevel: 'high' | 'moderate' | 'optimal' =
    completionRate < 55 ? 'high' : completionRate < 72 ? 'moderate' : 'optimal';
  const suggestedMinutes = difficultyLevel === 'high' ? 15 : difficultyLevel === 'moderate' ? 20 : 25;

  try {
    const prompt = `You are an AI study coach analyzing user productivity patterns.
User's current context: ${currentDay} at ${currentHour}:00 (${slotLabel}).
Historical data for ${fullSlotName}:
- Completion rate: ${completionRate}%
- Average completed duration: ${avgMinutes} mins
- Challenging slot assessment: ${isChallenging ? 'HIGH DIFFICULTY / FATIGUE' : 'NORMAL / OPTIMAL'}

Generate a smart predictive diagnosis following this style:
Example: "${currentDay} ${slotLabel.toLowerCase()}s you focus poorly — want to try a shorter session today?"

Return strictly valid JSON with:
1. "headline": A conversational, punchy 1-sentence prediction (e.g. "${currentDay} ${slotLabel.toLowerCase()}s you focus poorly — want to try a shorter session today?" or "${fullSlotName} is your peak flow window — primed for deep work.").
2. "isChallengingSlot": boolean (${isChallenging})
3. "difficultyLevel": "${difficultyLevel}"
4. "suggestedMinutes": ${suggestedMinutes}
5. "reasoning": 1 brief, empathetic sentence explaining the physiological/habit reason (under 20 words).
6. "actionPrompt": e.g. "Want to try a shorter ${suggestedMinutes}-minute session today?"
7. "confidenceScore": integer between 75 and 96

Do not include markdown fences.`;

    const text = await generateContentWithFallback({
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.5,
      },
    });

    if (text) {
      const parsed = JSON.parse(text);
      if (parsed.headline && parsed.reasoning) {
        return {
          currentDay,
          currentSlot: fullSlotName,
          isChallengingSlot: Boolean(parsed.isChallengingSlot ?? isChallenging),
          difficultyLevel: parsed.difficultyLevel || difficultyLevel,
          suggestedMinutes: Number(parsed.suggestedMinutes) || suggestedMinutes,
          headline: parsed.headline,
          reasoning: parsed.reasoning,
          actionPrompt: parsed.actionPrompt || `Want to try a shorter ${suggestedMinutes}-minute session today?`,
          confidenceScore: Number(parsed.confidenceScore) || 88,
          completionRate,
          historicalAvgMinutes: avgMinutes,
        };
      }
    }
  } catch {
    // Gracefully proceed to deterministic fallback
  }

  // Deterministic fallback
  let headline = `${fullSlotName} has strong historical focus`;
  let reasoning = 'Your historical momentum in this time window is consistent and stable.';
  let actionPrompt = 'Ready for a standard 25-minute focus session?';

  if (isChallenging) {
    headline = `${currentDay} ${slotLabel.toLowerCase()}s you focus poorly — want to try a shorter session today?`;
    reasoning = `Historical sessions show a ${completionRate}% completion rate due to end-of-day cognitive depletion.`;
    actionPrompt = `Want to try a shorter ${suggestedMinutes}-minute session today?`;
  } else if (slotLabel === 'Morning') {
    headline = `${currentDay} mornings are your highest cognitive velocity slot`;
    reasoning = 'Your circadian alertness peaks early; excellent for demanding conceptual tasks.';
    actionPrompt = 'Want to tackle a deep 25-30 minute milestone?';
  }

  return {
    currentDay,
    currentSlot: fullSlotName,
    isChallengingSlot: isChallenging,
    difficultyLevel,
    suggestedMinutes,
    headline,
    reasoning,
    actionPrompt,
    confidenceScore: 86,
    completionRate,
    historicalAvgMinutes: avgMinutes,
  };
}

