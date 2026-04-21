import { progressSeed } from "@/lib/mock-data";
import type { DailyMission, LearnerStats, LessonFeedback } from "@/lib/types";

const STATS_KEY = "praktika-web.stats.v1";

function nowDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function currentWeekKey(date = new Date()): string {
  const copy = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = copy.getUTCDay() || 7;
  copy.setUTCDate(copy.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(copy.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((copy.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${copy.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

function dateDiffDays(fromKey: string, toKey: string): number {
  const from = new Date(`${fromKey}T00:00:00.000Z`);
  const to = new Date(`${toKey}T00:00:00.000Z`);
  const diffMs = to.getTime() - from.getTime();
  return Math.floor(diffMs / 86400000);
}

function createDefaultStats(): LearnerStats {
  return {
    streakDays: progressSeed.streakDays,
    minutesThisWeek: progressSeed.minutesThisWeek,
    fluencyScore: progressSeed.fluencyScore,
    weakPoints: progressSeed.weakPoints,
    xp: 420,
    lessonTurnsToday: 0,
    reviewCardsToday: 0,
    lessonsCompleted: 12,
    minutesToday: 0,
    dailyGoalMinutes: 15,
    lastActiveDate: nowDateKey(),
    weekKey: currentWeekKey(),
    pronunciationScore: 74,
    voiceStreakDays: 4,
    lastVoicePracticeDate: nowDateKey()
  };
}

function syncDailyCounters(stats: LearnerStats): LearnerStats {
  const today = nowDateKey();
  const diff = dateDiffDays(stats.lastActiveDate, today);

  if (diff <= 0) return stats;

  const streakDays = diff === 1 ? stats.streakDays + 1 : 1;
  return {
    ...stats,
    streakDays,
    lessonTurnsToday: 0,
    reviewCardsToday: 0,
    minutesToday: 0,
    lastActiveDate: today
  };
}

function syncWeek(stats: LearnerStats): LearnerStats {
  const weekKey = currentWeekKey();
  if (stats.weekKey === weekKey) return stats;
  return {
    ...stats,
    weekKey,
    minutesThisWeek: stats.minutesToday
  };
}

export function loadLearnerStats(): LearnerStats {
  if (typeof window === "undefined") return createDefaultStats();
  try {
    const raw = window.localStorage.getItem(STATS_KEY);
    if (!raw) {
      const defaults = createDefaultStats();
      saveLearnerStats(defaults);
      return defaults;
    }
    const defaults = createDefaultStats();
    const parsed = JSON.parse(raw) as Partial<LearnerStats>;
    const normalized: LearnerStats = {
      ...defaults,
      ...parsed,
      pronunciationScore: parsed.pronunciationScore ?? defaults.pronunciationScore,
      voiceStreakDays: parsed.voiceStreakDays ?? defaults.voiceStreakDays,
      lastVoicePracticeDate: parsed.lastVoicePracticeDate ?? defaults.lastVoicePracticeDate
    };
    const synced = syncWeek(syncDailyCounters(normalized));
    if (JSON.stringify(synced) !== JSON.stringify(normalized)) {
      saveLearnerStats(synced);
    }
    return synced;
  } catch {
    return createDefaultStats();
  }
}

export function saveLearnerStats(stats: LearnerStats): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

export function recordLessonTurn(feedback: LessonFeedback): LearnerStats {
  const current = syncWeek(syncDailyCounters(loadLearnerStats()));
  const weakPoints = feedback.weakPoint
    ? [feedback.weakPoint, ...current.weakPoints.filter((point) => point !== feedback.weakPoint)].slice(0, 5)
    : current.weakPoints;

  const next: LearnerStats = {
    ...current,
    weakPoints,
    xp: current.xp + 10,
    lessonTurnsToday: current.lessonTurnsToday + 1,
    minutesThisWeek: current.minutesThisWeek + 2,
    minutesToday: current.minutesToday + 2,
    fluencyScore: Math.round((current.fluencyScore * 4 + feedback.fluency) / 5),
    pronunciationScore: Math.round((current.pronunciationScore * 4 + feedback.pronunciation) / 5)
  };

  saveLearnerStats(next);
  return next;
}

export function recordLessonComplete(): LearnerStats {
  const current = syncWeek(syncDailyCounters(loadLearnerStats()));
  const next = {
    ...current,
    lessonsCompleted: current.lessonsCompleted + 1,
    xp: current.xp + 20
  };
  saveLearnerStats(next);
  return next;
}

export function recordReviewCard(): LearnerStats {
  const current = syncWeek(syncDailyCounters(loadLearnerStats()));
  const next = {
    ...current,
    reviewCardsToday: current.reviewCardsToday + 1,
    xp: current.xp + 4
  };
  saveLearnerStats(next);
  return next;
}

function voiceStreakFromDates(lastKey: string, todayKeyValue: string, currentStreak: number): number {
  const diff = dateDiffDays(lastKey, todayKeyValue);
  if (diff <= 0) return currentStreak;
  if (diff === 1) return currentStreak + 1;
  return 1;
}

export function recordVoicePracticeSession(): LearnerStats {
  const current = syncWeek(syncDailyCounters(loadLearnerStats()));
  const today = nowDateKey();
  const voiceStreakDays = voiceStreakFromDates(current.lastVoicePracticeDate, today, current.voiceStreakDays);

  const next = {
    ...current,
    lastVoicePracticeDate: today,
    voiceStreakDays,
    xp: current.xp + 8
  };
  saveLearnerStats(next);
  return next;
}

export function buildDailyMissions(stats: LearnerStats): DailyMission[] {
  return [
    {
      id: "speak-minutes",
      label: "Speak for 15 minutes",
      progress: stats.minutesToday,
      target: stats.dailyGoalMinutes,
      unit: "min"
    },
    {
      id: "lesson-turns",
      label: "Complete 6 speaking turns",
      progress: stats.lessonTurnsToday,
      target: 6,
      unit: "turns"
    },
    {
      id: "review-cards",
      label: "Review 8 memory cards",
      progress: stats.reviewCardsToday,
      target: 8,
      unit: "cards"
    },
    {
      id: "voice-shadowing",
      label: "Complete 1 voice practice",
      progress: stats.lastVoicePracticeDate === nowDateKey() ? 1 : 0,
      target: 1,
      unit: "session"
    }
  ];
}
