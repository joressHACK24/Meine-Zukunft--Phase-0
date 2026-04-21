import type { CEFRLevel, LearnerProfile, LearningGoal, LessonDifficulty, Tutor } from "@/lib/types";

type GoalScenarioMap = Record<LearningGoal, Record<LessonDifficulty, string>>;

const scenarioByGoal: GoalScenarioMap = {
  travel: {
    guided: "Use simple travel phrases and answer in 1-2 short sentences.",
    standard: "Handle a realistic travel scenario and justify one decision.",
    challenge: "Solve an unexpected travel issue with clear, polite language."
  },
  interview: {
    guided: "Answer interview questions with a clear structure: strength + example.",
    standard: "Give concise STAR-style answers with measurable impact.",
    challenge: "Defend trade-offs under pressure and ask one smart follow-up question."
  },
  business: {
    guided: "Share a project update with clear status and next step.",
    standard: "Present risks, decisions, and stakeholder communication naturally.",
    challenge: "Handle objections and negotiate priorities in fluent business English."
  },
  daily: {
    guided: "Practice everyday topics with correct basic grammar.",
    standard: "Explain preferences and reasons in natural conversation.",
    challenge: "Debate a daily-life opinion with nuanced arguments."
  }
};

const objectiveByDifficulty: Record<LessonDifficulty, string> = {
  guided: "Focus on clarity and core sentence patterns.",
  standard: "Focus on details, connectors, and confidence.",
  challenge: "Focus on precision, nuance, and persuasion."
};

export function inferGoalFromTutor(tutor: Tutor): LearningGoal {
  if (tutor.id === "liam") return "interview";
  if (tutor.id === "sofia") return "business";
  return "travel";
}

export function initialDifficultyFromLevel(level: CEFRLevel): LessonDifficulty {
  if (level === "A1" || level === "A2") return "guided";
  if (level === "B1" || level === "B2") return "standard";
  return "challenge";
}

export function adjustDifficulty(current: LessonDifficulty, fluencyScores: number[]): LessonDifficulty {
  if (fluencyScores.length === 0) return current;
  const avg = fluencyScores.reduce((sum, score) => sum + score, 0) / fluencyScores.length;

  if (avg >= 82) {
    if (current === "guided") return "standard";
    if (current === "standard") return "challenge";
  }

  if (avg <= 62) {
    if (current === "challenge") return "standard";
    if (current === "standard") return "guided";
  }

  return current;
}

export function buildAdaptiveScenario(params: {
  tutor: Tutor;
  profile: LearnerProfile | null;
  difficulty: LessonDifficulty;
}): string {
  const goal = params.profile?.goal ?? inferGoalFromTutor(params.tutor);
  const level = params.profile?.cefrLevel ?? "B1";
  const scenario = scenarioByGoal[goal][params.difficulty];
  return `${params.tutor.name}: ${scenario} (${level} track) ${objectiveByDifficulty[params.difficulty]}`;
}

export function buildAdaptiveCoachReply(params: {
  tutor: Tutor;
  profile: LearnerProfile | null;
  difficulty: LessonDifficulty;
  weakPoint?: string;
}): string {
  const goal = params.profile?.goal ?? inferGoalFromTutor(params.tutor);
  const weakPointHint = params.weakPoint
    ? ` Watch ${params.weakPoint.toLowerCase()} in your next answer.`
    : "";

  if (params.difficulty === "guided") {
    return `${params.tutor.name}: Good try. Keep it simple: one clear idea + one reason.${weakPointHint}`;
  }

  if (params.difficulty === "standard") {
    return `${params.tutor.name}: Nice progress. Add one concrete example to sound more natural.${weakPointHint}`;
  }

  if (goal === "interview") {
    return `${params.tutor.name}: Strong answer. Now add metrics and defend your decision under pressure.${weakPointHint}`;
  }

  if (goal === "business") {
    return `${params.tutor.name}: Great structure. Push further with risk, impact, and stakeholder alignment.${weakPointHint}`;
  }

  return `${params.tutor.name}: Excellent. Raise the challenge with richer vocabulary and a precise follow-up.${weakPointHint}`;
}

export function difficultyLabel(difficulty: LessonDifficulty): string {
  if (difficulty === "guided") return "Guided";
  if (difficulty === "standard") return "Standard";
  return "Challenge";
}
