// Three complete flights through the same word engine.
// Each cup has its own rule, length and signal route.

export const START_WORD = "STREAM";

export const MODES = [
  {
    id: "loop",
    name: "Ember Loop",
    tag: "classic relay",
    blurb: "Carry the tail and catch a moving signal for seven legs.",
    rule: "tail + signal",
    startTail: "AM",
    startSignal: "G",
    intended: ["GAME", "TIME", "MEMO", "MOON", "ONION", "ONCE", "TRACE"],
    signals: ["G", "T", "M", "O", "I", "E", "R"],
    notes: [
      "A board that starts many rivalries.",
      "What every relay is racing.",
      "A tiny note with a long memory.",
      "A night shift's favourite landmark.",
      "A layered little troublemaker.",
      "Not twice, not never.",
      "The mark a runner leaves behind.",
    ],
    medalId: "loopPilot",
  },
  {
    id: "sprint",
    name: "Signal Sprint",
    tag: "start with the signal",
    blurb: "Each word must start with the signal and still carry the tail.",
    rule: "first letter + tail",
    startTail: "AM",
    startSignal: "C",
    intended: [
      "CHAMPION", "CONSIDER", "DISCOVER", "EXERCISE", "SENTENCE", "RESOURCE",
      "CENTURY", "VICTORY", "INDUSTRY", "FEBRUARY", "CRYSTAL", "QUALITY",
    ],
    signals: ["C", "C", "D", "E", "S", "R", "C", "V", "I", "F", "C", "Q"],
    notes: [
      "A title worn after hard work.",
      "Thoughts arriving one by one.",
      "Finding what was hidden.",
      "Work that repeats on purpose.",
      "A page built from sentences.",
      "What a good idea can become.",
      "A hundred years in one word.",
      "The feeling after the finish.",
      "Factories and hard work.",
      "A short month with a long name.",
      "Clear, hard and bright.",
      "How good something feels.",
    ],
    medalId: "signalAce",
  },
  {
    id: "haul",
    name: "Long Haul",
    tag: "long words only",
    blurb: "No signals. Carry the tail with words of six letters or more.",
    rule: "tail + 6+ letters",
    startTail: "AM",
    startSignal: null,
    intended: [
      "CHAMPION", "CONSIDER", "DISCOVER", "EXERCISE", "SENTENCE", "RESOURCE",
      "DISTANCE", "INNOCENT", "CONSTANT", "PLEASANT", "CONTINUE", "QUESTION",
    ],
    signals: [],
    notes: [
      "A long road with a title.",
      "Thinking it through carefully.",
      "The useful side of a search.",
      "Repetition with a purpose.",
      "One line becomes a page.",
      "Ideas are a kind of resource.",
      "The space between two points.",
      "Not guilty, not complicated.",
      "Steady as a drumbeat.",
      "A good word for a good day.",
      "Keep going, one more leg.",
      "Why the road began.",
    ],
    minLength: 6,
    medalId: "longHauler",
  },
];

export function modeById(id) {
  return MODES.find((m) => m.id === id) ?? MODES[0];
}

export function modeSignal(mode, round) {
  return mode.signals[round] ?? null;
}
