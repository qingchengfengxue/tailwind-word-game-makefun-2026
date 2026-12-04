// Twelve medals are earned by real play and shown in the cup board.

export const MEDALS = [
  { id: "firstFlight", name: "First Flight", hint: "Score your first word." },
  { id: "rareSignal", name: "Rare Signal", hint: "Catch J, K, Q, X or Z." },
  { id: "longWord", name: "Long Word", hint: "Play a word of 9+ letters." },
  { id: "sevenUnique", name: "Seven Unique", hint: "Play seven different letters." },
  { id: "streak3", name: "Three in a Row", hint: "Reach a streak of 3." },
  { id: "streak6", name: "Six in a Row", hint: "Reach a streak of 6." },
  { id: "noReject", name: "Clean Sheets", hint: "Finish a cup with no rejected words." },
  { id: "noGust", name: "Own Wings", hint: "Finish a cup without Gust." },
  { id: "loopPilot", name: "Loop Pilot", hint: "Finish Ember Loop." },
  { id: "signalAce", name: "Signal Ace", hint: "Finish Signal Sprint." },
  { id: "longHauler", name: "Long Hauler", hint: "Finish Long Haul." },
  { id: "keeper", name: "Word Keeper", hint: "Finish all three cups." },
];

const RARE = new Set(["J", "K", "Q", "X", "Z"]);

export function grantMedal(state, id) {
  if (!state.medals.has(id)) {
    state.medals.add(id);
    state.feedback = {
      kind: "medal",
      text: `MEDAL · ${MEDALS.find((m) => m.id === id)?.name ?? id}`,
    };
  }
}

export function checkPlayMedals(state, word, signal) {
  grantMedal(state, "firstFlight");
  if (RARE.has(signal)) grantMedal(state, "rareSignal");
  if (word.length >= 9) grantMedal(state, "longWord");
  if (new Set(word).size >= 7) grantMedal(state, "sevenUnique");
  if (state.streak >= 3) grantMedal(state, "streak3");
  if (state.streak >= 6) grantMedal(state, "streak6");
}

export function checkFinishMedals(state, mode) {
  state.completedCups.add(mode.id);
  grantMedal(state, mode.medalId);
  if (state.gusts === 0) grantMedal(state, "noGust");
  if (state.rejects === 0) grantMedal(state, "noReject");
  if (state.completedCups.size === 3) grantMedal(state, "keeper");
}
