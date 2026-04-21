"use client";

import Link from "next/link";
import { CSSProperties, useEffect, useMemo, useState } from "react";
import { buildDailyMissions, loadLearnerStats } from "@/lib/praktika-progress";
import { buildWeeklyPlan, loadLearnerProfile } from "@/lib/praktika-profile";
import type { LearnerProfile } from "@/lib/types";

const cardStyle: CSSProperties = {
  padding: "1rem",
  borderRadius: 14,
  border: "1px solid rgba(255,255,255,0.12)",
  background: "rgba(255,255,255,0.02)"
};

export default function ProgressPage() {
  const [stats, setStats] = useState(() => loadLearnerStats());
  const [profile, setProfile] = useState<LearnerProfile | null>(null);

  useEffect(() => {
    setStats(loadLearnerStats());
    setProfile(loadLearnerProfile());
  }, []);

  const missions = useMemo(() => buildDailyMissions(stats), [stats]);
  const weeklyPlan = useMemo(() => (profile ? buildWeeklyPlan(profile).slice(0, 3) : []), [profile]);

  return (
    <section style={{ display: "grid", gap: "1rem" }}>
      <h1 style={{ marginBottom: 0 }}>Your progress</h1>
      <p className="muted" style={{ marginTop: 0 }}>
        Praktika-style growth loop: speaking turns, memory reviews, streak, and adaptive weak-skill coaching.
      </p>
      {profile ? (
        <section className="panel" style={{ padding: "1rem", display: "grid", gap: "0.45rem" }}>
          <h3 style={{ margin: 0 }}>
            {profile.name} learning profile: {profile.cefrLevel}
          </h3>
          <p className="muted" style={{ margin: 0 }}>
            Goal: {profile.goal} · Recommended tutor: {profile.recommendedTutorId}
          </p>
          {weeklyPlan.map((day) => (
            <small key={day.day} className="muted">
              {day.day}: {day.lessonFocus} ({day.minutesTarget} min / {day.reviewTarget} cards)
            </small>
          ))}
          <div>
            <Link href="/onboarding">Adjust my plan</Link>
          </div>
        </section>
      ) : (
        <section className="panel" style={{ padding: "1rem", display: "grid", gap: "0.45rem" }}>
          <h3 style={{ margin: 0 }}>No placement profile yet</h3>
          <p className="muted" style={{ margin: 0 }}>
            Run onboarding to unlock CEFR level and personalized weekly missions.
          </p>
          <div>
            <Link className="btn" href="/onboarding">
              Start onboarding
            </Link>
          </div>
        </section>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px,1fr))", gap: "0.8rem" }}>
        <article style={cardStyle}>
          <small className="muted">Streak</small>
          <h2 style={{ margin: "0.4rem 0 0" }}>{stats.streakDays} days</h2>
        </article>
        <article style={cardStyle}>
          <small className="muted">Minutes this week</small>
          <h2 style={{ margin: "0.4rem 0 0" }}>{stats.minutesThisWeek}</h2>
        </article>
        <article style={cardStyle}>
          <small className="muted">Fluency score</small>
          <h2 style={{ margin: "0.4rem 0 0" }}>{stats.fluencyScore}/100</h2>
        </article>
        <article style={cardStyle}>
          <small className="muted">Pronunciation score</small>
          <h2 style={{ margin: "0.4rem 0 0" }}>{stats.pronunciationScore}/100</h2>
        </article>
        <article style={cardStyle}>
          <small className="muted">Voice streak</small>
          <h2 style={{ margin: "0.4rem 0 0" }}>{stats.voiceStreakDays} days</h2>
        </article>
        <article style={cardStyle}>
          <small className="muted">Total XP</small>
          <h2 style={{ margin: "0.4rem 0 0" }}>{stats.xp}</h2>
        </article>
        <article style={cardStyle}>
          <small className="muted">Lessons completed</small>
          <h2 style={{ margin: "0.4rem 0 0" }}>{stats.lessonsCompleted}</h2>
        </article>
      </div>
      <section className="panel" style={{ padding: "1rem", display: "grid", gap: "0.75rem" }}>
        <h3 style={{ margin: 0 }}>Daily mission</h3>
        {missions.map((mission) => {
          const progress = Math.min(mission.progress, mission.target);
          const pct = Math.round((progress / mission.target) * 100);
          return (
            <article key={mission.id} style={{ display: "grid", gap: "0.35rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "0.8rem" }}>
                <span>{mission.label}</span>
                <small className="muted">
                  {progress}/{mission.target} {mission.unit}
                </small>
              </div>
              <div
                style={{
                  height: 8,
                  borderRadius: 999,
                  overflow: "hidden",
                  background: "rgba(255,255,255,0.12)"
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    background: "linear-gradient(120deg, var(--accent), var(--accent-2))"
                  }}
                />
              </div>
            </article>
          );
        })}
      </section>
      <section className="panel" style={{ padding: "1rem" }}>
        <h3 style={{ marginTop: 0 }}>Priority areas</h3>
        <ul style={{ marginBottom: 0 }}>
          {stats.weakPoints.map((weakPoint) => (
            <li key={weakPoint} style={{ marginBottom: "0.4rem" }}>
              {weakPoint}
            </li>
          ))}
        </ul>
      </section>
      <section className="panel" style={{ padding: "1rem", display: "grid", gap: "0.7rem" }}>
        <h3 style={{ margin: 0 }}>Recommended today</h3>
        <p className="muted" style={{ margin: 0 }}>
          Run a quick spaced-repetition session to reinforce new phrases from your lessons.
        </p>
        <div>
          <Link className="btn" href="/review">
            Start memory review
          </Link>
        </div>
      </section>
    </section>
  );
}
