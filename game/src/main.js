import { ROUNDS, START_WORD, findRescueWord } from "./words.js";
import { initialState, normalizeWord, validateWord, scoreWord, tailOf } from "./engine.js";
import { render } from "./ui.js";

const root = document.getElementById("app");
let state = initialState();

function paint() {
  render(state, root);
  if (state.phase === "play") {
    const input = document.getElementById("word-input");
    const form = document.getElementById("answer-form");
    const gust = document.getElementById("gust-button");
    input?.focus();
    form?.addEventListener("submit", (event) => {
      event.preventDefault();
      play(input.value);
    });
    gust?.addEventListener("click", rescue);
  }
  document.getElementById("start-button")?.addEventListener("click", () => {
    state.phase = "play";
    state.feedback = { kind: "idle", text: "Leg 1: carry AM and catch G." };
    paint();
  });
  document.getElementById("again-button")?.addEventListener("click", () => {
    state = initialState();
    state.phase = "play";
    state.feedback = { kind: "idle", text: "Leg 1: carry AM and catch G." };
    paint();
  });
}

function accept(word, usedHint) {
  const breakdown = scoreWord(word, state.signal, state.hintsUsed);
  state.chain.push({ word, points: breakdown.total, tail: tailOf(word) });
  state.score += breakdown.total;
  state.used.add(word);
  state.streak += 1;
  if (breakdown.total > state.bestPoints) {
    state.bestPoints = breakdown.total;
    state.bestWord = word;
  }
  state.tail = tailOf(word);
  state.round += 1;
  state.feedback = {
    kind: "ok",
    text: `${word} flew: ${breakdown.total} points. New tail ${state.tail}${usedHint ? " (Gust cost −30)." : "."}`,
  };
  state.hintsUsed = 0;
  if (state.round >= ROUNDS.length) state.phase = "done";
  else state.signal = ROUNDS[state.round].signal;
}

function play(raw) {
  const word = normalizeWord(raw);
  const error = validateWord(word, state.tail, state.signal, state.used);
  if (error) {
    state.feedback = { kind: "bad", text: error };
    paint();
    return;
  }
  accept(word, false);
  paint();
}

function rescue() {
  let word = findRescueWord(state.tail, state.signal, state.used);
  let reset = false;
  if (!word) {
    state.tail = "AM";
    reset = true;
    word = findRescueWord(state.tail, state.signal, state.used) ?? "GAME";
  }
  const error = validateWord(word, state.tail, state.signal, state.used);
  if (error) {
    state.feedback = { kind: "bad", text: `Gust could not find a safe word: ${error}` };
    paint();
    return;
  }
  const breakdown = scoreWord(word, state.signal, 1);
  state.score -= 30;
  state.chain.push({ word, points: Math.max(0, breakdown.total - 30), tail: tailOf(word) });
  state.used.add(word);
  state.gusts += 1;
  state.streak = 0;
  if (breakdown.total > state.bestPoints) {
    state.bestPoints = breakdown.total;
    state.bestWord = word;
  }
  state.tail = tailOf(word);
  state.round += 1;
  state.feedback = {
    kind: "ok",
    text: `${reset ? "Course reset. " : ""}Gust revealed ${word}: +${Math.max(0, breakdown.total - 30)} after the −30 cost. New tail ${state.tail}.`,
  };
  state.hintsUsed = 0;
  if (state.round >= ROUNDS.length) state.phase = "done";
  else state.signal = ROUNDS[state.round].signal;
  paint();
}

function shotState(mode) {
  const s = initialState();
  if (mode === "start" || mode === "rules") {
    s.phase = "intro";
    return s;
  }
  s.phase = "play";
  const words = mode === "cover" ? ["GAME", "TIME", "MEMO", "MOON"]
    : mode === "play" ? ["GAME", "TIME", "MEMO", "MOON", "ONION", "ONCE"]
      : ROUNDS.map((r) => r.intended);
  for (const word of words) {
    const pts = scoreWord(word, s.signal, 0).total;
    s.chain.push({ word, points: pts, tail: tailOf(word) });
    s.score += pts;
    s.used.add(word);
    s.streak += 1;
    if (pts > s.bestPoints) {
      s.bestPoints = pts;
      s.bestWord = word;
    }
    s.tail = tailOf(word);
    s.round += 1;
    if (s.round < ROUNDS.length) s.signal = ROUNDS[s.round].signal;
  }
  const last = words[words.length - 1];
  const lastPoints = s.chain[s.chain.length - 1].points;
  if (mode === "cover") {
    s.feedback = { kind: "ok", text: `${last} flew: ${lastPoints} points. New tail ${s.tail}. Catch the ${s.signal}.` };
  } else if (mode === "play") {
    s.feedback = { kind: "ok", text: `${last} flew: ${lastPoints} points. New tail ${s.tail}. The final signal is ${s.signal}.` };
  } else {
    s.phase = "done";
    s.feedback = { kind: "idle", text: "Relay complete." };
  }
  return s;
}

const shot = new URLSearchParams(location.search).get("shot");
if (shot === "start" || shot === "rules") state = shotState(shot);
if (shot === "cover" || shot === "play" || shot === "end") state = shotState(shot);

paint();
