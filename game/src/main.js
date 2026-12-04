import { WORD_BANK, findRescueWord } from "./words.js";
import { modeSignal } from "./modes.js";
import {
  initialState, normalizeWord, validateWord, scoreWord, tailOf, snapshotProgress,
} from "./engine.js";
import { checkPlayMedals, checkFinishMedals } from "./medals.js";
import { render } from "./ui.js";

const root = document.getElementById("app");
let progress = {};
let state = initialState("loop", progress);

function seedProgress(target) {
  target.medals.add("firstFlight");
  target.medals.add("longWord");
  target.medals.add("sevenUnique");
  target.medals.add("streak3");
  target.medals.add("streak6");
  target.medals.add("loopPilot");
  target.completedCups.add("loop");
  target.bestScores.loop = 375;
}

function seedAllProgress(target) {
  seedProgress(target);
  target.medals.add("signalAce");
  target.medals.add("longHauler");
  target.medals.add("rareSignal");
  target.medals.add("noReject");
  target.medals.add("noGust");
  target.medals.add("keeper");
  target.completedCups.add("sprint");
  target.completedCups.add("haul");
  target.bestScores.sprint = 1080;
  target.bestScores.haul = 900;
}

function applyWord(target, word, usedHint = false) {
  const beforeSignal = target.signal;
  const breakdown = scoreWord(word, beforeSignal, usedHint ? 1 : 0, target.mode, target.streak);
  target.chain.push({ word, points: breakdown.total, tail: tailOf(word) });
  target.score += breakdown.total;
  target.used.add(word);
  target.streak += 1;
  if (breakdown.total > target.bestPoints) {
    target.bestPoints = breakdown.total;
    target.bestWord = word;
  }
  target.tail = tailOf(word);
  target.round += 1;
  target.history.push({ word, breakdown });
  target.ledger.push({ word, ...breakdown });
  if (target.ledger.length > 6) target.ledger.shift();
  checkPlayMedals(target, word, beforeSignal);

  if (target.round >= target.mode.intended.length) {
    target.bestScores[target.mode.id] = Math.max(target.bestScores[target.mode.id] ?? 0, target.score);
    checkFinishMedals(target, target.mode);
    target.phase = "done";
    target.feedback = { kind: "ok", text: `${target.mode.name} complete. Final score ${target.score}.` };
  } else {
    target.signal = modeSignal(target.mode, target.round);
    target.feedback = {
      kind: "ok",
      text: `${word} flew: +${breakdown.total}. New tail ${target.tail}${usedHint ? " after Gust." : "."}`,
    };
  }
  target.hintsUsed = 0;
}

function play(raw) {
  const word = normalizeWord(raw);
  const error = validateWord(word, state);
  if (error) {
    state.rejects += 1;
    state.streak = 0;
    state.feedback = { kind: "bad", text: error };
    paint();
    return;
  }
  applyWord(state, word, false);
  paint();
}

function rescue() {
  const mode = state.mode;
  const options = mode.id === "sprint"
    ? { startsWith: state.signal, minLength: 4 }
    : mode.id === "haul" ? { minLength: mode.minLength } : { minLength: 4 };
  const fallbackSignal = mode.id === "loop" ? state.signal : null;
  let word = findRescueWord(state.tail, fallbackSignal, state.used, options);
  let reset = false;
  if (!word) {
    state.tail = "AM";
    reset = true;
    word = findRescueWord("AM", fallbackSignal, state.used, options);
  }
  if (!word) {
    state.feedback = { kind: "bad", text: "Gust could not find a safe word." };
    paint();
    return;
  }
  state.gusts += 1;
  state.streak = 0;
  state.hintsUsed = 1;
  applyWord(state, word, true);
  if (reset) state.feedback.text = `Course reset. ${state.feedback.text}`;
  paint();
}

function switchMode(modeId) {
  progress = snapshotProgress(state);
  state = initialState(modeId, progress);
  state.phase = "play";
  state.feedback = { kind: "idle", text: `${state.mode.name}: carry ${state.tail}.` };
  paint();
}

function paint() {
  render(state, root, WORD_BANK.size);
  const input = document.getElementById("word-input");
  const form = document.getElementById("answer-form");
  if (state.phase === "play") input?.focus();
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    play(input.value);
  });
  document.getElementById("gust-button")?.addEventListener("click", rescue);
  document.querySelectorAll("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => switchMode(button.dataset.mode));
  });
  document.getElementById("start-button")?.addEventListener("click", () => {
    state.phase = "play";
    state.feedback = { kind: "idle", text: `${state.mode.name}: carry ${state.tail}.` };
    paint();
  });
  document.getElementById("again-button")?.addEventListener("click", () => {
    const id = state.mode.id;
    progress = snapshotProgress(state);
    state = initialState(id, progress);
    state.phase = "play";
    state.feedback = { kind: "idle", text: `${state.mode.name}: carry ${state.tail}.` };
    paint();
  });
  document.querySelectorAll("#cupboard-button").forEach((button) => {
    button.addEventListener("click", () => {
      state.previousPhase = state.phase;
      state.phase = "cups";
      paint();
    });
  });
  document.getElementById("close-cupboard")?.addEventListener("click", () => {
    state.phase = state.previousPhase === "done" ? "done" : "play";
    paint();
  });
}

function shotState(mode) {
  if (mode === "start") return initialState("loop");
  if (mode === "cups") {
    const s = initialState("loop");
    seedAllProgress(s);
    s.phase = "cups";
    s.previousPhase = "play";
    return s;
  }
  const id = mode === "sprint" || mode === "cover" ? "sprint" : mode === "end" ? "haul" : "loop";
  const s = initialState(id);
  if (mode === "cover" || mode === "loop" || mode === "sprint") seedProgress(s);
  if (mode === "end") seedAllProgress(s);
  s.phase = "play";
  const words = mode === "cover"
    ? ["CHAMPION", "CONSIDER", "DISCOVER", "EXERCISE"]
    : mode === "sprint"
      ? ["CHAMPION", "CONSIDER", "DISCOVER", "EXERCISE", "SENTENCE", "RESOURCE"]
      : mode === "end"
        ? s.mode.intended
        : ["GAME", "TIME", "MEMO", "MOON"];
  for (const word of words) applyWord(s, word, false);
  if (mode === "cover") {
    s.feedback = { kind: "ok", text: "EXERCISE flew: +31. New tail SE. Catch the S." };
  }
  if (mode === "sprint") {
    s.feedback = { kind: "ok", text: "RESOURCE flew: +102. New tail CE. Catch the C." };
  }
  if (mode === "loop") {
    s.feedback = { kind: "ok", text: "MOON flew: +45. New tail ON. Catch the I." };
  }
  return s;
}

const shot = new URLSearchParams(location.search).get("shot");
if (shot && ["start", "cover", "loop", "sprint", "cups", "end"].includes(shot)) {
  state = shotState(shot);
  progress = snapshotProgress(state);
}
paint();
