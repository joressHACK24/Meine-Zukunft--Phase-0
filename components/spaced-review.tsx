"use client";

import { useEffect, useMemo, useState } from "react";
import { recordReviewCard } from "@/lib/praktika-progress";
import type { ReviewCard } from "@/lib/types";

type Props = {
  initialCards: ReviewCard[];
};

type ReviewGrade = "hard" | "good" | "easy";
type StoredReviewCard = ReviewCard & { dueAt: string };

const REVIEW_STORAGE_KEY = "praktika-web.review-cards.v1";

const labelByGrade: Record<ReviewGrade, string> = {
  hard: "Hard",
  good: "Good",
  easy: "Easy"
};

function nextBox(currentBox: ReviewCard["box"], grade: ReviewGrade): ReviewCard["box"] {
  if (grade === "hard") return Math.max(1, currentBox - 1) as ReviewCard["box"];
  if (grade === "good") return Math.min(5, currentBox + 1) as ReviewCard["box"];
  return Math.min(5, currentBox + 2) as ReviewCard["box"];
}

function nextReviewDelayDays(box: ReviewCard["box"]): number {
  switch (box) {
    case 1:
      return 1;
    case 2:
      return 2;
    case 3:
      return 4;
    case 4:
      return 7;
    default:
      return 14;
  }
}

function dateAfterDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function isDue(card: StoredReviewCard): boolean {
  return card.dueAt <= todayKey();
}

export function SpacedReview({ initialCards }: Props) {
  const [cards, setCards] = useState<StoredReviewCard[]>(
    initialCards.map((card) => ({ ...card, dueAt: todayKey() }))
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAnswerVisible, setIsAnswerVisible] = useState(false);
  const [lastGrade, setLastGrade] = useState<ReviewGrade | null>(null);
  const [reviewedCount, setReviewedCount] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const raw = window.localStorage.getItem(REVIEW_STORAGE_KEY);
    if (!raw) return;
    try {
      const parsed = JSON.parse(raw) as StoredReviewCard[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        setCards(parsed);
      }
    } catch {
      // Ignore storage parse errors and keep defaults.
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(cards));
  }, [cards]);

  const dueCards = useMemo(() => cards.filter(isDue), [cards]);
  const activeCard = dueCards.length > 0 ? dueCards[activeIndex % dueCards.length] : null;
  const masteredCount = useMemo(() => cards.filter((card) => card.box >= 4).length, [cards]);
  const progressPct = useMemo(
    () => Math.round((reviewedCount / Math.max(dueCards.length, 1)) * 100),
    [dueCards.length, reviewedCount]
  );

  const submitGrade = (grade: ReviewGrade) => {
    if (!activeCard) return;
    recordReviewCard();

    const nextCardBox = nextBox(activeCard.box, grade);
    const nextDueInDays = nextReviewDelayDays(nextCardBox);

    const updatedCards = cards.map((card) =>
      card.id === activeCard.id ? { ...card, box: nextCardBox, dueAt: dateAfterDays(nextDueInDays) } : card
    );
    setCards(updatedCards);
    setLastGrade(grade);
    setReviewedCount((prev) => Math.min(dueCards.length, prev + 1));
    setIsAnswerVisible(false);
    setActiveIndex(0);
  };

  if (!activeCard && cards.length === 0) return <p className="muted">No review cards available yet.</p>;
  if (!activeCard) {
    return (
      <section className="panel" style={{ padding: "1rem" }}>
        <h2 style={{ marginTop: 0 }}>All caught up</h2>
        <p className="muted" style={{ marginBottom: 0 }}>
          No cards are due right now. Come back tomorrow to keep your memory streak alive.
        </p>
      </section>
    );
  }

  const predictedBox = nextBox(activeCard.box, lastGrade ?? "good");
  const dueInDays = nextReviewDelayDays(predictedBox);

  return (
    <section style={{ display: "grid", gap: "1rem" }}>
      <div style={{ display: "grid", gap: "0.6rem", gridTemplateColumns: "repeat(auto-fit, minmax(180px,1fr))" }}>
        <article className="panel" style={{ padding: "0.9rem" }}>
          <small className="muted">Reviewed today</small>
          <p style={{ margin: "0.3rem 0 0 0", fontSize: "1.2rem" }}>
            {reviewedCount}/{dueCards.length}
          </p>
        </article>
        <article className="panel" style={{ padding: "0.9rem" }}>
          <small className="muted">Mastered cards</small>
          <p style={{ margin: "0.3rem 0 0 0", fontSize: "1.2rem" }}>{masteredCount}</p>
        </article>
        <article className="panel" style={{ padding: "0.9rem" }}>
          <small className="muted">Session progress</small>
          <p style={{ margin: "0.3rem 0 0 0", fontSize: "1.2rem" }}>{progressPct}%</p>
        </article>
      </div>

      <article className="panel" style={{ padding: "1rem", display: "grid", gap: "0.9rem" }}>
        <div>
          <small className="muted">
            Card #{Math.min(activeIndex + 1, dueCards.length)} · Due now: {dueCards.length}
          </small>
          <h2 style={{ margin: "0.4rem 0 0.4rem 0" }}>{activeCard.phrase}</h2>
          <p className="muted" style={{ margin: 0 }}>
            Context: {activeCard.context} · Level: {activeCard.level} · Current box: {activeCard.box}
          </p>
        </div>

        {isAnswerVisible ? (
          <div style={{ border: "1px solid rgba(255,255,255,0.15)", borderRadius: 12, padding: "0.8rem" }}>
            <small className="muted">Hint / recall support</small>
            <p style={{ margin: "0.35rem 0 0" }}>{activeCard.translationHint}</p>
          </div>
        ) : null}

        <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
          <button type="button" onClick={() => setIsAnswerVisible((prev) => !prev)} className="btn">
            {isAnswerVisible ? "Hide hint" : "Show hint"}
          </button>
          {(["hard", "good", "easy"] as ReviewGrade[]).map((grade) => (
            <button
              key={grade}
              type="button"
              onClick={() => submitGrade(grade)}
              style={{
                borderRadius: 12,
                border: "1px solid rgba(255,255,255,0.18)",
                background: "transparent",
                color: "white",
                padding: "0.65rem 0.9rem",
                cursor: "pointer"
              }}
            >
              {labelByGrade[grade]}
            </button>
          ))}
        </div>

        <p className="muted" style={{ margin: 0 }}>
          Next expected review: in {dueInDays} day{dueInDays > 1 ? "s" : ""}.
        </p>
      </article>
    </section>
  );
}
