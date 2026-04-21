import type { LessonFeedback } from "@/lib/types";

const CONNECTORS = ["because", "however", "although", "so", "therefore", "while", "since"];
const ADVANCED_WORDS = ["strategy", "impact", "improve", "manage", "confident", "efficient"];
const VOWELS = new Set(["a", "e", "i", "o", "u", "y"]);

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function capitalizeFirst(text: string): string {
  if (!text) return text;
  return text[0].toUpperCase() + text.slice(1);
}

function normalizeSentence(text: string): string {
  const trimmed = text.trim().replace(/\s+/g, " ");
  if (!trimmed) return "";
  const withCapital = capitalizeFirst(trimmed);
  return /[.!?]$/.test(withCapital) ? withCapital : `${withCapital}.`;
}

function estimatePronunciation(text: string, fluency: number, grammar: number, vocabulary: number): number {
  const words = text
    .toLowerCase()
    .replace(/[^a-z\s']/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  const vowelLetters = text.toLowerCase().replace(/[^a-z]/g, "").split("").filter((letter) => VOWELS.has(letter)).length;
  const vowelRatio = vowelLetters / Math.max(text.replace(/[^a-z]/gi, "").length || 1, 1);

  const avgWordLen =
    words.reduce((sum, word) => sum + word.replace(/[^a-z]/gi, "").length, 0) / Math.max(words.length, 1);

  let pronunciation = clampScore(fluency * 0.52 + grammar * 0.22 + vocabulary * 0.26);

  pronunciation -= avgWordLen > 11 ? 6 : avgWordLen < 4 ? 5 : 0;
  pronunciation -= vowelRatio < 0.26 ? 8 : vowelRatio > 0.62 ? 6 : 0;

  const hyphenNoise = text.includes("--") || text.includes("..") ? 6 : 0;
  pronunciation -= hyphenNoise;

  return clampScore(pronunciation);
}

export function analyzeStudentAnswer(text: string): LessonFeedback {
  const normalized = normalizeSentence(text);
  const words = normalized
    .toLowerCase()
    .replace(/[^a-z\s']/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const uniqueWords = new Set(words);

  const connectorCount = words.filter((word) => CONNECTORS.includes(word)).length;
  const advancedWordCount = words.filter((word) => ADVANCED_WORDS.includes(word)).length;
  const hasPunctuation = /[.!?]$/.test(normalized);
  const hasCap = normalized.length > 0 && normalized[0] === normalized[0].toUpperCase();
  const wordCount = words.length;

  const grammar = clampScore(56 + (hasPunctuation ? 12 : 0) + (hasCap ? 8 : 0) + connectorCount * 6);
  const vocabulary = clampScore(48 + uniqueWords.size * 3 + advancedWordCount * 5);
  const fluency = clampScore(45 + Math.min(wordCount, 16) * 2.6 + connectorCount * 4);
  const pronunciation = estimatePronunciation(normalized, fluency, grammar, vocabulary);

  let weakPoint: string | undefined;
  let tip = "Great effort. Add one specific detail to sound more natural.";

  if (connectorCount === 0) {
    weakPoint = "Linking words";
    tip = 'Try one connector next time, like "because", "however", or "since".';
  } else if (!hasPunctuation || !hasCap) {
    weakPoint = "Sentence structure clarity";
    tip = "Use clear punctuation and start with a capital letter for cleaner delivery.";
  } else if (wordCount < 6) {
    weakPoint = "Answer expansion";
    tip = "Extend your answer with one reason and one example.";
  } else if (vocabulary < 65) {
    weakPoint = "Vocabulary variety";
    tip = "Swap one basic word for a more precise alternative.";
  } else if (pronunciation < 68) {
    weakPoint = "Pronunciation rhythm";
    tip = "Slow down slightly and emphasize vowels on stressed syllables.";
  }

  return {
    grammar,
    vocabulary,
    fluency,
    pronunciation,
    tip,
    improvedSentence: normalized,
    weakPoint
  };
}
