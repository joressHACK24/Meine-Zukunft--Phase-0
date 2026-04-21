import { placementQuestions, tutors } from "@/lib/mock-data";
import type { CEFRLevel, LearnerProfile, LearningGoal, StudyPlanDay } from "@/lib/types";

const PROFILE_KEY = "praktika-web.profile.v1";

function nowIso(): string {
  return new Date().toISOString();
}

export function levelFromScore(score: number): CEFRLevel {
  if (score <= 3) return "A1";
  if (score <= 5) return "A2";
  if (score <= 8) return "B1";
  if (score <= 11) return "B2";
  return "C1";
}

function pickTutor(goal: LearningGoal, level: CEFRLevel): string {
  if (goal === "interview") return "liam";
  if (goal === "business") return "sofia";
  if (goal === "travel" || goal === "daily") return level === "A1" || level === "A2" ? "maya" : "liam";
  return tutors[0]?.id ?? "maya";
}

export function saveLearnerProfile(input: {
  name: string;
  goal: LearningGoal;
  placementScore: number;
}): LearnerProfile {
  const cefrLevel = levelFromScore(input.placementScore);
  const profile: LearnerProfile = {
    name: input.name.trim() || "Learner",
    goal: input.goal,
    placementScore: input.placementScore,
    cefrLevel,
    recommendedTutorId: pickTutor(input.goal, cefrLevel),
    completedAt: nowIso()
  };

  if (typeof window !== "undefined") {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  }

  return profile;
}

export function loadLearnerProfile(): LearnerProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as LearnerProfile;
  } catch {
    return null;
  }
}

export function hasCompletedOnboarding(): boolean {
  return loadLearnerProfile() !== null;
}

export function maxPlacementScore(): number {
  return placementQuestions.reduce((sum, q) => {
    const localMax = q.options.reduce((max, option) => Math.max(max, option.score), 0);
    return sum + localMax;
  }, 0);
}

export function buildWeeklyPlan(profile: LearnerProfile): StudyPlanDay[] {
  const baseMinutes =
    profile.cefrLevel === "A1" || profile.cefrLevel === "A2" ? 12 : profile.cefrLevel === "B1" ? 15 : 18;
  const baseReview = profile.cefrLevel === "C1" ? 12 : 8;

  const goalFocus: Record<LearningGoal, string[]> = {
    travel: [
      "Airport and transport conversations",
      "Hotel check-in and requests",
      "Restaurant and ordering roleplay",
      "Directions and small talk",
      "Travel problem-solving practice",
      "Mixed scenario drill",
      "Confidence recap session"
    ],
    interview: [
      "Self-introduction with impact",
      "Strengths and achievements",
      "Behavioral questions (STAR)",
      "Salary and negotiation language",
      "Follow-up and thank-you script",
      "Mock interview under pressure",
      "Full interview recap"
    ],
    business: [
      "Meeting updates and blockers",
      "Clear prioritization language",
      "Pitching and persuasion",
      "Email and stakeholder tone",
      "Data storytelling in English",
      "Q&A and objection handling",
      "Weekly executive summary"
    ],
    daily: [
      "Daily routine fluency",
      "Shopping and errands",
      "Friends and social conversation",
      "Opinions and preferences",
      "Problem explanation practice",
      "Weekend plans roleplay",
      "Natural conversation recap"
    ]
  };

  const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  return dayNames.map((day, index) => ({
    day,
    lessonFocus: goalFocus[profile.goal][index],
    minutesTarget: baseMinutes + (index === 5 || index === 6 ? 3 : 0),
    reviewTarget: baseReview + (index % 2 === 0 ? 2 : 0)
  }));
}
