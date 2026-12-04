import { ROUNDS } from "./words.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

function rulesList() {
  return `
    <ol class="rules">
      <li><b>Carry the tail:</b> your word must contain the last two letters of the previous word, in order, anywhere.</li>
      <li><b>Catch the signal:</b> the golden letter changes every leg and must appear in your word.</li>
      <li><b>Score:</b> length pays; rare signals pay more; seven unique letters pay a bonus.</li>
      <li><b>Stuck?</b> press Gust to reveal a valid word and keep the relay moving.</li>
    </ol>`;
}

function chainView(state) {
  return state.chain.map((link, i) => `
    <div class="link ${i === state.chain.length - 1 ? "current" : ""}">
      <b>${esc(link.word)}</b>
      <small>tail <span class="tailmark">${esc(link.tail)}</span>${link.points ? ` · +${link.points}` : ""}</small>
    </div>`).join("");
}

function board(state) {
  const round = ROUNDS[Math.min(state.round, ROUNDS.length - 1)];
  return `
    <section class="card">
      <h2>Flight board · leg ${Math.min(state.round + 1, ROUNDS.length)} of ${ROUNDS.length}</h2>
      <div class="constraint">
        <div class="chip tail"><small>carry this tail</small><b>${esc(state.tail)}</b></div>
        <div class="chip signal"><small>catch this signal</small><b>${esc(state.signal)}</b></div>
        <div class="chip"><small>field note</small><b style="font-size:15px;letter-spacing:0">${esc(round.note)}</b></div>
      </div>
      <div class="chain">${chainView(state)}</div>
      <form class="answer" id="answer-form" autocomplete="off">
        <input id="word-input" maxlength="12" placeholder="TYPE YOUR WORD" aria-label="Your word">
        <button type="submit">Fly</button>
        <button class="secondary" type="button" id="gust-button">Gust</button>
      </form>
      <div class="feedback ${esc(state.feedback.kind)}">${esc(state.feedback.text)}</div>
    </section>`;
}

function pilotLog(state) {
  const flown = state.chain.length - 1;
  const best = state.bestWord ? `${state.bestWord} +${state.bestPoints}` : "—";
  const route = ROUNDS.map((r, i) => `<span class="${i === state.round ? "now" : i < state.round ? "done" : ""}">${esc(r.signal)}</span>`).join("");
  return `
    <div class="log">
      <div class="logrow"><span>Relay streak</span><b>${state.streak}</b></div>
      <div class="logrow"><span>Gusts used</span><b>${state.gusts}</b></div>
      <div class="logrow"><span>Best word</span><b>${esc(best)}</b></div>
      <div class="route"><span>Signal route ${flown}/${ROUNDS.length}</span><div>${route}</div></div>
    </div>`;
}

function sidePanel(state) {
  return `
    <aside class="card">
      <h2>How Tailwind works</h2>
      ${rulesList()}
      ${pilotLog(state)}
      <div class="example">
        <b>Example:</b> STREAM leaves tail <b>AM</b>. With signal <b>G</b>, <b>GAME</b> works because it carries AM and G. Its new tail is ME. Scoring is length × 10, plus 5 for the signal (25 for J/K/Q/X/Z), plus 10 when every letter is unique.
      </div>
      <div class="footer-note">Controls: type · Enter · Gust button · click Fly</div>
    </aside>`;
}

function intro() {
  return `<div class="overlay"><div class="sheet">
    <h2>Tailwind</h2>
    <p>A small word relay where every word pulls the next one out of thin air.</p>
    ${rulesList()}
    <button id="start-button" type="button">Take off</button>
  </div></div>`;
}

function finish(state) {
  return `<div class="overlay"><div class="sheet finish">
    <h2>Relay complete</h2>
    <p>Seven legs, one tailwind, and a trail of words.</p>
    <div class="score">${state.score}</div>
    <div class="breakdown">${state.chain.slice(1).map((l) => `${esc(l.word)} +${l.points}`).join(" · ")}</div>
    <button id="again-button" type="button">Fly again</button>
  </div></div>`;
}

export function render(state, root) {
  root.innerHTML = `
    <header class="topbar">
      <div class="brand">
        <div class="mark">TW</div>
        <div><h1>Tailwind</h1><div class="tagline">A word relay with a moving tail</div></div>
      </div>
      <div class="stats">
        <div class="stat"><span>Score</span><strong id="score">${state.score}</strong></div>
        <div class="stat"><span>Leg</span><strong>${Math.min(state.round + 1, ROUNDS.length)}/${ROUNDS.length}</strong></div>
      </div>
    </header>
    <main class="grid">${board(state)}${sidePanel(state)}</main>
    ${state.phase === "intro" ? intro() : ""}
    ${state.phase === "done" ? finish(state) : ""}`;
  document.getElementById("status").textContent = state.feedback.text;
}
