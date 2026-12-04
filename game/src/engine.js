import { WORD_BANK } from "./words.js";
import { START_WORD, modeById, modeSignal } from "./modes.js";

const RARE = new Set(["J", "K", "Q", "X", "Z"]);

export function normalizeWord(raw) {
  return String(raw ?? "").trim().toUpperCase().replace(/[^A-Z]/g, "");
}

export function tailOf(word) {
  return word.slice(-2);
}

export function validateWord(word, state) {
  const mode = state.mode;
  if (!word) return "Type a word to take off.";
  if (word.length < 4) return "Too short: use at least 4 letters.";
  if (!WORD_BANK.has(word)) return "Not in the onboard word bank.";
  if (state.used.has(word)) return "That word already flew in this relay.";
  if (!word.includes(state.tail)) return `The tail ${state.tail} must appear inside your word.`;
  if (mode.id === "sprint") {
    if (!state.signal) return "This cup has no signal.";
    if (!word.startsWith(state.signal)) return `Signal Sprint needs a word starting with ${state.signal}.`;
  } else if (mode.id === "haul") {
    if (word.length < mode.minLength) return `Long Haul needs ${mode.minLength}+ letters.`;
  } else if (state.signal && !word.includes(state.signal)) {
    return `The signal letter ${state.signal} is missing.`;
  }
  return null;
}

export function scoreWord(word, signal, hintsUsed, mode, streak = 0) {
  const base = word.length * 10;
  let routeBonus = 0;
  if (mode.id === "haul") {
    routeBonus = word.length >= 9 ? 25 : 12;
  } else {
    routeBonus = RARE.has(signal) ? 25 : 5;
  }
  const unique = new Set(word).size === word.length ? 10 : 0;
  const streakBonus = Math.min(24, streak * 2);
  const hintPenalty = hintsUsed > 0 ? 15 : 0;
  return {
    base,
    routeBonus,
    unique,
    streakBonus,
    hintPenalty,
    total: base + routeBonus + unique + streakBonus - hintPenalty,
  };
}

export function initialState(modeId = "loop", progress = {}) {
  const mode = modeById(modeId);
  return {
    phase: "intro",
    modeId: mode.id,
    mode,
    round: 0,
    score: 0,
    tail: mode.startTail,
    signal: modeSignal(mode, 0),
    used: new Set([START_WORD]),
    chain: [{ word: START_WORD, points: 0, tail: mode.startTail }],
    feedback: { kind: "idle", text: "Press Take off to begin the flight." },
    hintsUsed: 0,
    streak: 0,
    bestWord: "",
    bestPoints: 0,
    gusts: 0,
    rejects: 0,
    medals: new Set(progress.medals || []),
    completedCups: new Set(progress.completedCups || []),
    bestScores: { ...(progress.bestScores || {}) },
    history: [],
    ledger: [],
  };
}

export function snapshotProgress(state) {
  return {
    medals: [...state.medals],
    completedCups: [...state.completedCups],
    bestScores: { ...state.bestScores },
  };
}
