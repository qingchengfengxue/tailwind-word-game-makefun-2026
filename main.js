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
  if (mode === "start") {
    s.phase = "intro";
    return s;
  }
  s.phase = "play";
  if (mode === "play") {
    for (const word of ["GAME", "TIME", "MEMO"]) {
      const pts = scoreWord(word, s.signal, 0).total;
      s.chain.push({ word, points: pts, tail: tailOf(word) });
      s.score += pts;
      s.used.add(word);
      s.tail = tailOf(word);
      s.round += 1;
      s.signal = ROUNDS[Math.min(s.round, ROUNDS.length - 1)].signal;
    }
    s.feedback = { kind: "ok", text: "MEMO flew: 45 points. New tail MO. Catch the O." };
  } else if (mode === "end") {
    for (let i = 0; i < ROUNDS.length; i++) {
      const word = ROUNDS[i].intended;
      const pts = scoreWord(word, s.signal, 0).total;
      s.chain.push({ word, points: pts, tail: tailOf(word) });
      s.score += pts;
      s.used.add(word);
      s.tail = tailOf(word);
      s.round += 1;
      if (i + 1 < ROUNDS.length) s.signal = ROUNDS[i + 1].signal;
    }
    s.phase = "done";
    s.feedback = { kind: "idle", text: "Relay complete." };
  }
  return s;
}

const shot = new URLSearchParams(location.search).get("shot");
if (shot === "start") state = shotState("start");
if (shot === "play") state = shotState("play");
if (shot === "end") state = shotState("end");

paint();
