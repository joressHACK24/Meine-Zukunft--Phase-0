"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { placementQuestions } from "@/lib/mock-data";
import { buildWeeklyPlan, hasCompletedOnboarding, maxPlacementScore, saveLearnerProfile } from "@/lib/praktika-profile";
import type { LearnerProfile, LearningGoal } from "@/lib/types";

const goalLabels: Record<LearningGoal, string> = {
  travel: "Travel and real-life situations",
  interview: "Job interview performance",
  business: "Business communication",
  daily: "Daily conversation confidence"
};

export default function OnboardingPage() {
  const [name, setName] = useState("");
  const [goal, setGoal] = useState<LearningGoal>("travel");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [profile, setProfile] = useState<LearnerProfile | null>(null);

  const completed = useMemo(() => hasCompletedOnboarding(), []);
  const allAnswered = placementQuestions.every((q) => Boolean(answers[q.id]));

  const submitPlacement = () => {
    if (!allAnswered) return;
    const score = placementQuestions.reduce((total, question) => {
      const selected = question.options.find((option) => option.id === answers[question.id]);
      return total + (selected?.score ?? 0);
    }, 0);
    const nextProfile = saveLearnerProfile({
      name,
      goal,
      placementScore: score
    });
    setProfile(nextProfile);
  };

  const plan = profile ? buildWeeklyPlan(profile) : [];

  return (
    <section style={{ display: "grid", gap: "1rem" }}>
      <div>
        <h1 style={{ marginBottom: "0.2rem" }}>Personalize your learning path</h1>
        <p className="muted" style={{ margin: 0 }}>
          Quick CEFR placement + goal setup to generate a Praktika-style weekly plan.
        </p>
        {completed && !profile ? (
          <p className="muted" style={{ marginTop: "0.55rem" }}>
            You already have a saved profile. Re-running onboarding will replace it.
          </p>
        ) : null}
      </div>

      <section className="panel" style={{ padding: "1rem", display: "grid", gap: "0.8rem" }}>
        <label style={{ display: "grid", gap: "0.35rem" }}>
          <span>Your name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Learner name"
            style={{
              borderRadius: 10,
              border: "1px solid rgba(255,255,255,0.2)",
              background: "rgba(5,10,22,0.7)",
              color: "white",
              padding: "0.7rem"
            }}
          />
        </label>

        <div style={{ display: "grid", gap: "0.45rem" }}>
          <span>Main goal</span>
          <div style={{ display: "grid", gap: "0.45rem", gridTemplateColumns: "repeat(auto-fit, minmax(220px,1fr))" }}>
            {(Object.keys(goalLabels) as LearningGoal[]).map((goalKey) => (
              <button
                key={goalKey}
                type="button"
                onClick={() => setGoal(goalKey)}
                style={{
                  borderRadius: 12,
                  border: "1px solid rgba(255,255,255,0.2)",
                  background: goal === goalKey ? "rgba(130,107,255,0.35)" : "transparent",
                  color: "white",
                  textAlign: "left",
                  padding: "0.7rem",
                  cursor: "pointer"
                }}
              >
                {goalLabels[goalKey]}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="panel" style={{ padding: "1rem", display: "grid", gap: "0.9rem" }}>
        <h2 style={{ margin: 0 }}>Placement check</h2>
        <p className="muted" style={{ margin: 0 }}>
          {placementQuestions.length} questions · max score {maxPlacementScore()}.
        </p>

        {placementQuestions.map((question) => (
          <article
            key={question.id}
            style={{ border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, padding: "0.75rem", display: "grid", gap: "0.55rem" }}
          >
            <strong>{question.prompt}</strong>
            {question.options.map((option) => (
              <label key={option.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <input
                  type="radio"
                  name={question.id}
                  checked={answers[question.id] === option.id}
                  onChange={() => setAnswers((prev) => ({ ...prev, [question.id]: option.id }))}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </article>
        ))}

        <button className="btn" type="button" onClick={submitPlacement} disabled={!allAnswered}>
          Generate my plan
        </button>
      </section>

      {profile ? (
        <section className="panel" style={{ padding: "1rem", display: "grid", gap: "0.8rem" }}>
          <h2 style={{ margin: 0 }}>
            {profile.name}, your level is {profile.cefrLevel}
          </h2>
          <p className="muted" style={{ margin: 0 }}>
            Goal: {goalLabels[profile.goal]} · Recommended tutor: {profile.recommendedTutorId}
          </p>
          <div style={{ display: "grid", gap: "0.45rem" }}>
            {plan.map((item) => (
              <article key={item.day} style={{ display: "flex", justifyContent: "space-between", gap: "0.8rem" }}>
                <span>
                  <strong>{item.day}</strong>: {item.lessonFocus}
                </span>
                <small className="muted">
                  {item.minutesTarget} min · {item.reviewTarget} cards
                </small>
              </article>
            ))}
          </div>
          <div style={{ display: "flex", gap: "0.7rem", flexWrap: "wrap" }}>
            <Link className="btn" href="/tutors">
              Start with my tutor
            </Link>
            <Link href="/progress" style={{ alignSelf: "center" }}>
              See full progress
            </Link>
          </div>
        </section>
      ) : null}
    </section>
  );
}
