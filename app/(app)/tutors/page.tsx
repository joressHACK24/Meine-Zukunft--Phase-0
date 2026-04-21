"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { tutors } from "@/lib/mock-data";
import { loadLearnerProfile } from "@/lib/praktika-profile";

export default function TutorsPage() {
  const [recommendedTutorId, setRecommendedTutorId] = useState<string | null>(null);

  useEffect(() => {
    const profile = loadLearnerProfile();
    setRecommendedTutorId(profile?.recommendedTutorId ?? null);
  }, []);

  return (
    <section style={{ display: "grid", gap: "1rem" }}>
      <h1 style={{ marginBottom: 0 }}>Choose your AI tutor</h1>
      <p className="muted" style={{ marginTop: 0 }}>
        Select a tutor by level and scenario focus, then start a roleplay lesson.
        {recommendedTutorId ? " Your onboarding recommendation is highlighted." : ""}
      </p>
      <div style={{ display: "grid", gap: "0.9rem" }}>
        {tutors.map((tutor) => (
          <article
            key={tutor.id}
            className="panel"
            style={{
              padding: "1rem",
              display: "flex",
              justifyContent: "space-between",
              gap: "1rem",
              outline: recommendedTutorId === tutor.id ? "2px solid rgba(130,107,255,0.7)" : "none"
            }}
          >
            <div>
              <h2 style={{ margin: "0 0 0.4rem 0" }}>
                {tutor.avatar} {tutor.name}
              </h2>
              {recommendedTutorId === tutor.id ? (
                <small style={{ display: "block", marginBottom: "0.25rem", color: "var(--accent-2)" }}>
                  Recommended for your plan
                </small>
              ) : null}
              <p className="muted" style={{ margin: 0 }}>
                Accent: {tutor.accent} · Level: {tutor.level}
              </p>
              <p style={{ marginBottom: "0.3rem" }}>{tutor.intro}</p>
              <small className="muted">Focus: {tutor.specialties.join(" • ")}</small>
            </div>
            <div style={{ display: "flex", alignItems: "center" }}>
              <Link className="btn" href={`/lesson/${tutor.id}`}>
                Start lesson
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
