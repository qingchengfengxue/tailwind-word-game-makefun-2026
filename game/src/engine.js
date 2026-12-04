import { WORD_BANK } from "./words.js";

const RARE = new Set(["J", "K", "Q", "X", "Z"]);

export function normalizeWord(raw) {
  return String(raw ?? "").trim().toUpperCase().replace(/[^A-Z]/g, "");
}

export function validateWord(word, tail, signal, used) {
  if (!word) return "Type a word to take off.";
  if (word.length < 4) return "Too short: use at least 4 letters.";
  if (!WORD_BANK.has(word)) return "Not in the onboard word bank.";
  if (used.has(word)) return "That word already flew in this relay.";
  if (!word.includes(tail)) return `The tail ${tail} must appear inside your word.`;
  if (!word.includes(signal)) return `The signal letter ${signal} is missing.`;
  return null;
}

export function scoreWord(word, signal, hintsUsed) {
  const base = word.length * 10;
  const signalBonus = RARE.has(signal) ? 25 : 5;
  const unique = new Set(word).size === word.length ? 10 : 0;
  const hintPenalty = hintsUsed > 0 ? 15 : 0;
  return {
    base,
    signalBonus,
    unique,
    hintPenalty,
    total: base + signalBonus + unique - hintPenalty,
  };
}

export function tailOf(word) {
  return word.slice(-2);
}

export function initialState() {
  return {
    phase: "intro",
    chain: [{ word: "STREAM", points: 0, tail: "AM" }],
    round: 0,
    score: 0,
    tail: "AM",
    signal: "G",
    used: new Set(["STREAM"]),
    feedback: { kind: "idle", text: "Press Take off to begin the relay." },
    hintsUsed: 0,
    streak: 0,
    bestWord: "",
    bestPoints: 0,
    gusts: 0,
    history: [],
  };
}
