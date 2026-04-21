"use client";

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  adjustDifficulty,
  buildAdaptiveCoachReply,
  buildAdaptiveScenario,
  difficultyLabel,
  inferGoalFromTutor,
  initialDifficultyFromLevel
} from "@/lib/adaptive-lesson";
import { analyzeStudentAnswer } from "@/lib/coach-feedback";
import { loadLearnerProfile } from "@/lib/praktika-profile";
import { recordLessonComplete, recordLessonTurn, recordVoicePracticeSession } from "@/lib/praktika-progress";
import type { LearnerProfile, LessonDifficulty, LessonFeedback, LessonMessage, Tutor } from "@/lib/types";

type Props = {
  tutor: Tutor;
  initialMessages: LessonMessage[];
};

const TURN_SECONDS = 45;
const SHORT_ANSWER_WORD_THRESHOLD = 5;

type SpeechRecognitionInstance = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

export function LessonChat({ tutor, initialMessages }: Props) {
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState("");
  const [lastFeedback, setLastFeedback] = useState<LessonFeedback | null>(null);
  const [sessionXp, setSessionXp] = useState(0);
  const [lessonDone, setLessonDone] = useState(false);
  const [profile, setProfile] = useState<LearnerProfile | null>(null);
  const [difficulty, setDifficulty] = useState<LessonDifficulty>("standard");
  const [recentFluencyScores, setRecentFluencyScores] = useState<number[]>([]);
  const [turnSecondsLeft, setTurnSecondsLeft] = useState(TURN_SECONDS);
  const [timedOutTurns, setTimedOutTurns] = useState(0);
  const [shadowingDrills, setShadowingDrills] = useState<string[]>([]);
  const [completedShadowing, setCompletedShadowing] = useState<string[]>([]);
  const [voicePracticeRecorded, setVoicePracticeRecorded] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [freeLlmEnabled, setFreeLlmEnabled] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const lastSpokenCoachMessageId = useRef<string | null>(null);

  const voiceStatus = useMemo(() => {
    const ttsPart = ttsEnabled ? "Tutor voice ON" : "Tutor voice muted";
    const sttPart = speechSupported ? (isListening ? "Mic listening..." : "Mic ready") : "Mic unavailable";
    return `${ttsPart} · ${sttPart}`;
  }, [isListening, speechSupported, ttsEnabled]);
  const activeGoal = profile?.goal ?? inferGoalFromTutor(tutor);
  const allShadowingDone = shadowingDrills.length > 0 && completedShadowing.length === shadowingDrills.length;

  const speakCoachText = useCallback((text: string) => {
    if (typeof window === "undefined" || !ttsEnabled) return;
    if (!("speechSynthesis" in window)) return;

    const cleanText = text.replace(`${tutor.name}:`, "").trim();
    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = tutor.accent === "UK" ? "en-GB" : "en-US";
    utterance.rate = 0.95;
    utterance.pitch = 1;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }, [ttsEnabled, tutor.accent, tutor.name]);

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  const toggleListening = () => {
    if (lessonDone || !speechSupported) return;

    if (isListening) {
      stopListening();
      return;
    }

    const speechCtor = (
      window as typeof window & {
        SpeechRecognition?: new () => SpeechRecognitionInstance;
        webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
      }
    ).SpeechRecognition ??
      (
        window as typeof window & {
          webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
        }
      ).webkitSpeechRecognition;

    if (!speechCtor) {
      setSpeechSupported(false);
      setMicError("Speech recognition is not supported in this browser.");
      return;
    }

    if (!recognitionRef.current) {
      const recognition = new speechCtor();
      recognition.lang = tutor.accent === "UK" ? "en-GB" : "en-US";
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.onresult = (event) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          transcript += event.results[i][0]?.transcript ?? "";
        }
        setDraft(transcript.trim());
      };
      recognition.onerror = (event) => {
        setMicError(`Mic error: ${event.error}`);
        setIsListening(false);
      };
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
    }

    setMicError(null);
    recognitionRef.current.start();
    setIsListening(true);
  };

  useEffect(() => {
    const hasSpeechRecognition =
      typeof window !== "undefined" &&
      ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);
    setSpeechSupported(hasSpeechRecognition);
  }, []);

  useEffect(() => {
    const learnerProfile = loadLearnerProfile();
    const startDifficulty = learnerProfile ? initialDifficultyFromLevel(learnerProfile.cefrLevel) : "standard";
    setProfile(learnerProfile);
    setDifficulty(startDifficulty);

    const adaptiveIntro = buildAdaptiveScenario({
      tutor,
      profile: learnerProfile,
      difficulty: startDifficulty
    });

    setMessages((prev) => {
      const firstCoachIndex = prev.findIndex((entry) => entry.role === "coach");
      if (firstCoachIndex === -1) {
        return [{ id: crypto.randomUUID(), role: "coach", text: adaptiveIntro }, ...prev];
      }

      return prev.map((entry, index) =>
        index === firstCoachIndex
          ? {
              ...entry,
              text: adaptiveIntro
            }
          : entry
      );
    });
  }, [tutor]);

  useEffect(() => {
    if (!ttsEnabled) return;
    const latestCoachMessage = [...messages].reverse().find((entry) => entry.role === "coach");
    if (!latestCoachMessage) return;
    if (lastSpokenCoachMessageId.current === latestCoachMessage.id) return;

    lastSpokenCoachMessageId.current = latestCoachMessage.id;
    speakCoachText(latestCoachMessage.text);
  }, [messages, speakCoachText, ttsEnabled]);

  useEffect(() => {
    if (lessonDone) return;
    if (turnSecondsLeft > 0) {
      const timeoutId = window.setTimeout(() => {
        setTurnSecondsLeft((prev) => prev - 1);
      }, 1000);
      return () => window.clearTimeout(timeoutId);
    }

    setTimedOutTurns((prev) => prev + 1);
    setTurnSecondsLeft(TURN_SECONDS);
    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        role: "coach",
        text: `${tutor.name}: Time is up for this turn. Give me a short answer now, then we can expand it.`
      }
    ]);
  }, [lessonDone, turnSecondsLeft, tutor.name]);

  const sendMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim() || lessonDone) return;
    if (isListening) stopListening();

    const feedback = analyzeStudentAnswer(draft);
    const learnerSentence = feedback.improvedSentence;
    const wordCount = learnerSentence
      .toLowerCase()
      .replace(/[^a-z\s']/g, " ")
      .split(/\s+/)
      .filter(Boolean).length;
    const isShortAnswer = wordCount < SHORT_ANSWER_WORD_THRESHOLD;

    recordLessonTurn(feedback);
    setSessionXp((prev) => prev + (isShortAnswer ? 6 : 10));
    setLastFeedback(feedback);

    const nextScores = [...recentFluencyScores.slice(-2), feedback.fluency];
    setRecentFluencyScores(nextScores);
    const nextDifficulty = adjustDifficulty(difficulty, nextScores);
    const difficultyChanged = nextDifficulty !== difficulty;
    setDifficulty(nextDifficulty);

    const studentMessage: LessonMessage = {
      id: crypto.randomUUID(),
      role: "student",
      text: learnerSentence,
      correction: `Grammar ${feedback.grammar} · Vocabulary ${feedback.vocabulary} · Fluency ${
        feedback.fluency
      } · Pronunciation ${feedback.pronunciation}. ${
        isShortAnswer
          ? "Your answer is a bit short. Add one reason and one concrete example."
          : feedback.tip
      }`
    };

    let coachText = `${buildAdaptiveCoachReply({
      tutor,
      profile,
      difficulty: nextDifficulty,
      weakPoint: feedback.weakPoint
    })}${isShortAnswer ? " Your next answer should be at least 6 words." : ""}${
      difficultyChanged ? ` Difficulty updated to ${difficultyLabel(nextDifficulty)}.` : ""
    }`;

    if (freeLlmEnabled) {
      try {
        const response = await fetch("/api/free-llm", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tutorName: tutor.name,
            userText: learnerSentence,
            systemPrompt: `You are ${tutor.name}. Keep answers concise, conversational, and actionable for English learners.`
          })
        });
        if (response.ok) {
          const data = (await response.json()) as { text?: string };
          if (data.text?.trim()) {
            coachText = `${tutor.name}: ${data.text.trim()}`;
          }
        }
      } catch {
        // Keep local fallback if free API call fails.
      }
    }

    const coachReply: LessonMessage = {
      id: crypto.randomUUID(),
      role: "coach",
      text: coachText
    };

    setMessages((prev) => [...prev, studentMessage, coachReply]);
    setDraft("");
    setTurnSecondsLeft(TURN_SECONDS);
  };

  const finishLesson = () => {
    if (lessonDone) return;
    if (isListening) stopListening();
    recordLessonComplete();
    setSessionXp((prev) => prev + 20);
    setLessonDone(true);
    setVoicePracticeRecorded(false);
    const drills = messages
      .filter((message) => message.role === "coach")
      .slice(-3)
      .map((message) => message.text);
    setShadowingDrills(drills);
    setCompletedShadowing([]);
    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        role: "coach",
        text: `${tutor.name}: Great work today. Lesson complete. Keep your streak alive with a review session.`
      }
    ]);
  };

  const toggleShadowingItem = (phrase: string) => {
    setCompletedShadowing((prev) =>
      prev.includes(phrase) ? prev.filter((item) => item !== phrase) : [...prev, phrase]
    );
  };

  useEffect(() => {
    if (!lessonDone) return;
    if (shadowingDrills.length === 0) return;
    if (completedShadowing.length !== shadowingDrills.length) return;
    if (voicePracticeRecorded) return;
    const next = recordVoicePracticeSession();
    setVoicePracticeRecorded(true);
    setSessionXp((prev) => prev + 8);
    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        role: "coach",
        text: `${tutor.name}: Shadowing done. Voice practice saved. Your voice streak is now ${next.voiceStreakDays} day${
          next.voiceStreakDays > 1 ? "s" : ""
        }.`
      }
    ]);
  }, [completedShadowing, lessonDone, shadowingDrills, tutor.name, voicePracticeRecorded]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  return (
    <section className="panel" style={{ padding: "1rem", display: "grid", gap: "0.8rem" }}>
      <div style={{ display: "grid", gap: "0.45rem", gridTemplateColumns: "repeat(auto-fit, minmax(180px,1fr))" }}>
        <article style={{ border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, padding: "0.7rem" }}>
          <small className="muted">Live mode</small>
          <p style={{ margin: "0.3rem 0 0 0" }}>{voiceStatus}</p>
          {micError ? (
            <small className="muted" style={{ display: "block", marginTop: "0.35rem" }}>
              {micError}
            </small>
          ) : null}
        </article>
        <article style={{ border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, padding: "0.7rem" }}>
          <small className="muted">Adaptive track</small>
          <p style={{ margin: "0.3rem 0 0 0", textTransform: "capitalize" }}>
            {activeGoal} · {profile?.cefrLevel ?? "B1"}
          </p>
        </article>
        <article style={{ border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, padding: "0.7rem" }}>
          <small className="muted">Difficulty</small>
          <p style={{ margin: "0.3rem 0 0 0" }}>{difficultyLabel(difficulty)}</p>
        </article>
        <article style={{ border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, padding: "0.7rem" }}>
          <small className="muted">Session XP</small>
          <p style={{ margin: "0.3rem 0 0 0" }}>+{sessionXp}</p>
        </article>
        <article style={{ border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, padding: "0.7rem" }}>
          <small className="muted">Turn timer</small>
          <p style={{ margin: "0.3rem 0 0 0" }}>
            {turnSecondsLeft}s · timeouts {timedOutTurns}
          </p>
        </article>
        <article style={{ border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, padding: "0.7rem" }}>
          <small className="muted">Tutor voice</small>
          <div style={{ display: "flex", gap: "0.45rem", marginTop: "0.35rem", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => setTtsEnabled((prev) => !prev)}
              style={{
                borderRadius: 10,
                border: "1px solid rgba(255,255,255,0.2)",
                background: "transparent",
                color: "white",
                padding: "0.45rem 0.7rem",
                cursor: "pointer"
              }}
            >
              {ttsEnabled ? "Mute tutor" : "Unmute tutor"}
            </button>
            <button
              type="button"
              onClick={toggleListening}
              disabled={!speechSupported || lessonDone}
              style={{
                borderRadius: 10,
                border: "1px solid rgba(255,255,255,0.2)",
                background: "transparent",
                color: "white",
                padding: "0.45rem 0.7rem",
                cursor: !speechSupported || lessonDone ? "not-allowed" : "pointer",
                opacity: !speechSupported || lessonDone ? 0.6 : 1
              }}
            >
              {isListening ? "Stop mic" : "Speak answer"}
            </button>
            <button
              type="button"
              onClick={() => setFreeLlmEnabled((prev) => !prev)}
              style={{
                borderRadius: 10,
                border: "1px solid rgba(255,255,255,0.2)",
                background: freeLlmEnabled ? "rgba(130,107,255,0.35)" : "transparent",
                color: "white",
                padding: "0.45rem 0.7rem",
                cursor: "pointer"
              }}
            >
              {freeLlmEnabled ? "Free LLM ON" : "Free LLM OFF"}
            </button>
          </div>
          {freeLlmEnabled ? (
            <small className="muted" style={{ display: "block", marginTop: "0.4rem" }}>
              Uses OpenRouter free model when `OPENROUTER_API_KEY` is configured.
            </small>
          ) : null}
        </article>
      </div>

      {lastFeedback ? (
        <article style={{ border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, padding: "0.75rem" }}>
          <strong>Instant Coach Feedback</strong>
          <p className="muted" style={{ margin: "0.35rem 0 0 0" }}>
            Grammar {lastFeedback.grammar} · Vocabulary {lastFeedback.vocabulary} · Fluency {lastFeedback.fluency} ·
            Pronunciation {lastFeedback.pronunciation}
          </p>
          <p style={{ margin: "0.4rem 0 0 0" }}>{lastFeedback.tip}</p>
        </article>
      ) : null}

      {lessonDone && shadowingDrills.length > 0 ? (
        <article style={{ border: "1px solid rgba(255,255,255,0.12)", borderRadius: 12, padding: "0.75rem" }}>
          <strong>Shadowing drills</strong>
          <p className="muted" style={{ margin: "0.35rem 0 0.45rem 0" }}>
            Repeat each line aloud two times for pronunciation and rhythm.
          </p>
          <div style={{ display: "grid", gap: "0.35rem" }}>
            {shadowingDrills.map((phrase) => (
              <label key={phrase} style={{ display: "flex", gap: "0.5rem", alignItems: "start" }}>
                <input
                  type="checkbox"
                  checked={completedShadowing.includes(phrase)}
                  onChange={() => toggleShadowingItem(phrase)}
                />
                <span>{phrase}</span>
              </label>
            ))}
          </div>
          <small className="muted" style={{ display: "block", marginTop: "0.45rem" }}>
            {allShadowingDone ? "Great. Shadowing completed for this lesson." : "Complete all drills to close this voice block."}
          </small>
        </article>
      ) : null}

      <div style={{ display: "grid", gap: "0.7rem", maxHeight: 430, overflowY: "auto" }}>
        {messages.map((msg) => (
          <article
            key={msg.id}
            style={{
              padding: "0.75rem",
              borderRadius: 12,
              background: msg.role === "coach" ? "rgba(130,107,255,0.17)" : "rgba(52,212,255,0.12)"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.6rem" }}>
              <strong>{msg.role === "coach" ? tutor.name : "You"}</strong>
              {msg.role === "coach" ? (
                <button
                  type="button"
                  onClick={() => speakCoachText(msg.text)}
                  style={{
                    borderRadius: 8,
                    border: "1px solid rgba(255,255,255,0.2)",
                    background: "transparent",
                    color: "white",
                    padding: "0.28rem 0.55rem",
                    cursor: "pointer"
                  }}
                >
                  Speak
                </button>
              ) : null}
            </div>
            <p style={{ margin: "0.35rem 0" }}>{msg.text}</p>
            {msg.correction ? (
              <small className="muted" style={{ display: "block" }}>
                {msg.correction}
              </small>
            ) : null}
          </article>
        ))}
      </div>
      <form onSubmit={sendMessage} style={{ display: "flex", gap: "0.6rem" }}>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type your answer..."
          disabled={lessonDone}
          style={{
            flex: 1,
            borderRadius: 10,
            border: "1px solid rgba(255,255,255,0.2)",
            background: "rgba(5,10,22,0.7)",
            color: "white",
            padding: "0.7rem"
          }}
        />
        <button
          type="button"
          onClick={toggleListening}
          disabled={!speechSupported || lessonDone}
          style={{
            borderRadius: 12,
            border: "1px solid rgba(255,255,255,0.2)",
            background: isListening ? "rgba(130,107,255,0.35)" : "transparent",
            color: "white",
            padding: "0.7rem 0.8rem",
            cursor: !speechSupported || lessonDone ? "not-allowed" : "pointer",
            opacity: !speechSupported || lessonDone ? 0.6 : 1
          }}
        >
          {isListening ? "Listening..." : "Mic"}
        </button>
        <button className="btn" type="submit">
          Send
        </button>
        <button
          type="button"
          onClick={finishLesson}
          disabled={lessonDone}
          style={{
            borderRadius: 12,
            border: "1px solid rgba(255,255,255,0.2)",
            background: "transparent",
            color: "white",
            padding: "0.7rem 1rem",
            cursor: lessonDone ? "not-allowed" : "pointer",
            opacity: lessonDone ? 0.6 : 1
          }}
        >
          {lessonDone ? "Completed" : "Finish lesson"}
        </button>
      </form>
    </section>
  );
}
