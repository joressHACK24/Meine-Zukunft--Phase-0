export type Tutor = {
  id: string;
  name: string;
  accent: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  specialties: string[];
  avatar: string;
  intro: string;
};

export type LessonMessage = {
  id: string;
  role: "coach" | "student";
  text: string;
  correction?: string;
};

export type LessonFeedback = {
  grammar: number;
  vocabulary: number;
  fluency: number;
  pronunciation: number;
  tip: string;
  improvedSentence: string;
  weakPoint?: string;
};

export type LessonDifficulty = "guided" | "standard" | "challenge";

export type ProgressSnapshot = {
  streakDays: number;
  minutesThisWeek: number;
  fluencyScore: number;
  weakPoints: string[];
};

export type ReviewCard = {
  id: string;
  phrase: string;
  context: string;
  translationHint: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  box: 1 | 2 | 3 | 4 | 5;
};

export type CEFRLevel = "A1" | "A2" | "B1" | "B2" | "C1";
export type LearningGoal = "travel" | "interview" | "business" | "daily";

export type LearnerProfile = {
  name: string;
  goal: LearningGoal;
  cefrLevel: CEFRLevel;
  placementScore: number;
  recommendedTutorId: string;
  completedAt: string;
};

export type PlacementQuestion = {
  id: string;
  prompt: string;
  options: Array<{
    id: string;
    label: string;
    score: number;
  }>;
};

export type StudyPlanDay = {
  day: string;
  lessonFocus: string;
  minutesTarget: number;
  reviewTarget: number;
};

export type LearnerStats = {
  streakDays: number;
  minutesThisWeek: number;
  fluencyScore: number;
  weakPoints: string[];
  xp: number;
  lessonTurnsToday: number;
  reviewCardsToday: number;
  lessonsCompleted: number;
  minutesToday: number;
  dailyGoalMinutes: number;
  lastActiveDate: string;
  weekKey: string;
  pronunciationScore: number;
  voiceStreakDays: number;
  lastVoicePracticeDate: string;
};

export type DailyMission = {
  id: string;
  label: string;
  progress: number;
  target: number;
  unit: string;
};
