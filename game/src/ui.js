import { MODES } from "./modes.js";
import { MEDALS } from "./medals.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const initials = (name) => name.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();

function modeTabs(state) {
  return MODES.map((m) => `
    <button class="mode-tab ${m.id === state.modeId ? "active" : ""}" data-mode="${m.id}" type="button">
      <b>${esc(m.name)}</b><small>${esc(m.tag)}</small>
    </button>`).join("");
}

function rulesList() {
  return `
    <ol class="rules compact">
      <li><b>Carry the tail:</b> your word must contain the last two letters of the previous word.</li>
      <li><b>Follow the cup:</b> Ember Loop catches a signal, Signal Sprint starts with it, Long Haul uses long words.</li>
      <li><b>Score:</b> length pays; rare signals, unique letters and streaks pay more.</li>
      <li><b>Stuck?</b> Gust reveals a valid word and costs points.</li>
    </ol>`;
}

function chainView(state) {
  return state.chain.map((link, i) => `
    <div class="link ${i === state.chain.length - 1 ? "current" : ""}">
      <b>${esc(link.word)}</b>
      <small>tail <span class="tailmark">${esc(link.tail)}</span>${link.points ? ` · +${link.points}` : ""}</small>
    </div>`).join("");
}

function constraintChips(state) {
  const mode = state.mode;
  const signal = state.signal ? esc(state.signal) : "—";
  const rule = mode.id === "sprint" ? `start ${signal}` : mode.id === "haul" ? `6+ letters` : `catch ${signal}`;
  const note = mode.notes[Math.min(state.round, mode.notes.length - 1)];
  return `
    <div class="constraint">
      <div class="chip tail"><small>carry tail</small><b>${esc(state.tail)}</b></div>
      <div class="chip signal"><small>${mode.id === "haul" ? "no signal" : "signal"}</small><b>${signal}</b></div>
      <div class="chip rule"><small>cup rule</small><b style="font-size:16px;letter-spacing:0">${esc(rule)}</b></div>
      <div class="chip note"><small>field note</small><b style="font-size:13px;letter-spacing:0">${esc(note)}</b></div>
    </div>`;
}

function ledgerView(state) {
  if (!state.ledger.length) return "";
  const rows = state.ledger.slice(-6).map((row) => `
    <div class="ledger-row">
      <b>${esc(row.word)}</b>
      <span>len ${Math.floor(row.base / 10)}</span>
      <span>route +${row.routeBonus}</span>
      <span>uniq +${row.unique}</span>
      <span>streak +${row.streakBonus}</span>
      <strong>+${row.total - row.hintPenalty}</strong>
    </div>`).join("");
  return `<div class="ledger"><div class="ledger-head"><span>Score ledger</span><span>last ${state.ledger.length} words · Gust penalty shown in total</span></div>${rows}</div>`;
}

function board(state) {
  const leg = Math.min(state.round + 1, state.mode.intended.length);
  return `
    <section class="card board">
      <h2>${esc(state.mode.name)} · leg ${leg} of ${state.mode.intended.length} <span class="rule-tag">${esc(state.mode.rule)}</span></h2>
      ${constraintChips(state)}
      <div class="chain">${chainView(state)}</div>
      <form class="answer" id="answer-form" autocomplete="off">
        <input id="word-input" maxlength="14" placeholder="TYPE YOUR WORD" aria-label="Your word">
        <button type="submit">Fly</button>
        <button class="secondary" type="button" id="gust-button">Gust</button>
        <button class="secondary" type="button" id="cupboard-button">Cups</button>
      </form>
      <div class="feedback ${esc(state.feedback.kind)}">${esc(state.feedback.text)}</div>
      ${ledgerView(state)}
    </section>`;
}

function pilotLog(state) {
  const best = state.bestWord ? `${state.bestWord} +${state.bestPoints}` : "—";
  const route = state.mode.signals.length
    ? state.mode.signals.map((s, i) => `<span class="${i === state.round ? "now" : i < state.round ? "done" : ""}">${esc(s)}</span>`).join("")
    : MODES[2].intended.map((_, i) => `<span class="${i === state.round ? "now" : i < state.round ? "done" : ""}">${i + 1}</span>`).join("");
  return `
    <div class="log">
      <div class="logrow"><span>Streak</span><b>${state.streak}</b></div>
      <div class="logrow"><span>Gusts used</span><b>${state.gusts}</b></div>
      <div class="logrow"><span>Best word</span><b>${esc(best)}</b></div>
      <div class="route"><span>${state.mode.id === "haul" ? "Leg route" : "Signal route"} ${Math.min(state.round, state.mode.intended.length)}/${state.mode.intended.length}</span><div>${route}</div></div>
    </div>`;
}

function cupRail(state) {
  return MODES.map((m) => {
    const done = state.completedCups.has(m.id);
    const best = state.bestScores[m.id] ?? 0;
    return `<div class="cup ${done ? "done" : ""}">
      <b>${esc(m.name)}</b><small>${done ? "cup won" : `${m.intended.length} legs`} · best ${best}</small>
    </div>`;
  }).join("");
}

function medalRack(state) {
  return `<div class="medal-count">Medals <b>${state.medals.size}/${MEDALS.length}</b></div>
    <div class="medal-rack">${MEDALS.map((m) => `
      <span class="medal ${state.medals.has(m.id) ? "earned" : ""}" title="${esc(m.name)}: ${esc(m.hint)}">
        ${state.medals.has(m.id) ? esc(initials(m.name)) : "·"}
      </span>`).join("")}</div>`;
}

function sidePanel(state, bankSize) {
  return `
    <aside class="card side">
      <div class="side-head"><h2>Flight manual</h2><span class="bank">${bankSize} words</span></div>
      ${rulesList()}
      ${pilotLog(state)}
      ${cupRail(state)}
      ${medalRack(state)}
      <div class="footer-note">Controls: type · Enter · Gust · Cups · click a cup tab</div>
    </aside>`;
}

function intro() {
  return `<div class="overlay"><div class="sheet intro-sheet">
    <div class="eyebrow">THREE CUPS · TWELVE MEDALS · ONE WORD RELAY</div>
    <h2>Tailwind</h2>
    <p>Carry the tail. Follow the cup rule. Build a chain that stays readable from first word to finish.</p>
    <div class="mode-cards">${MODES.map((m) => `
      <div><b>${esc(m.name)}</b><span>${esc(m.blurb)}</span><small>${m.intended.length} legs · ${esc(m.rule)}</small></div>`).join("")}</div>
    ${rulesList()}
    <button id="start-button" type="button">Take off</button>
  </div></div>`;
}

function finish(state) {
  return `<div class="overlay"><div class="sheet finish">
    <div class="eyebrow">CUP COMPLETE</div>
    <h2>${esc(state.mode.name)}</h2>
    <div class="score">${state.score}</div>
    <p>${state.mode.intended.length} legs · ${state.gusts} gusts · ${state.rejects} rejects · ${state.medals.size}/${MEDALS.length} medals</p>
    <div class="breakdown">${state.chain.slice(1).map((l) => `${esc(l.word)} +${l.points}`).join(" · ")}</div>
    <button id="again-button" type="button">Fly again</button>
    <button class="secondary" id="cupboard-button" type="button">Cup board</button>
  </div></div>`;
}

function cupboard(state) {
  return `<div class="overlay"><div class="sheet cup-sheet">
    <div class="eyebrow">HANGAR RECORDS</div>
    <h2>Cup board</h2>
    <div class="cup-grid">${MODES.map((m) => {
      const done = state.completedCups.has(m.id);
      return `<div class="cup-card ${done ? "done" : ""}">
        <b>${esc(m.name)}</b><span>${esc(m.blurb)}</span>
        <small>${m.intended.length} legs · ${esc(m.rule)}</small>
        <strong>${done ? "CUP WON" : `best ${state.bestScores[m.id] ?? 0}`}</strong>
      </div>`;
    }).join("")}</div>
    <div class="medal-list">${MEDALS.map((m) => `
      <div class="${state.medals.has(m.id) ? "earned" : ""}"><b>${esc(initials(m.name))}</b><span>${esc(m.name)}</span><small>${esc(m.hint)}</small></div>`).join("")}</div>
    <button id="close-cupboard" type="button">Back to flight</button>
  </div></div>`;
}

export function render(state, root, bankSize) {
  root.innerHTML = `
    <header class="topbar">
      <div class="brand">
        <div class="mark">TW</div>
        <div><h1>Tailwind</h1><div class="tagline">A word relay with three cups</div></div>
      </div>
      <nav class="mode-tabs">${modeTabs(state)}</nav>
      <div class="stats">
        <div class="stat"><span>Score</span><strong id="score">${state.score}</strong></div>
        <div class="stat"><span>Leg</span><strong>${Math.min(state.round + 1, state.mode.intended.length)}/${state.mode.intended.length}</strong></div>
      </div>
    </header>
    <main class="grid">${board(state)}${sidePanel(state, bankSize)}</main>
    ${state.phase === "intro" ? intro() : ""}
    ${state.phase === "done" ? finish(state) : ""}
    ${state.phase === "cups" ? cupboard(state) : ""}`;
  document.getElementById("status").textContent = state.feedback.text;
}
