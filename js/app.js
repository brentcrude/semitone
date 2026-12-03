import { el, fmt, formatDate, square, toast } from "./ui.js";
import { rngFor } from "./rng.js";
import { dateKey, readStore, resultsFor, record, streak } from "./daily.js";
import intonation from "./games/intonation.js";
import excerpt from "./games/excerpt.js";
import chords from "./games/chords.js";
import trivia from "./games/trivia.js";
import rhythm from "./games/rhythm.js";
import tempo from "./games/tempo.js";

const GAMES = [intonation, excerpt, chords, trivia, rhythm, tempo];
const GAME_IDS = GAMES.map((game) => game.id);
const root = document.getElementById("app");

let store = readStore();
let attempt = 0;

const THEME_KEY = "semitone.theme";
const THEME_META = document.querySelector('meta[name="theme-color"]');

function currentTheme() {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function syncThemeButtons() {
  const theme = currentTheme();
  document.querySelectorAll(".theme-toggle").forEach((button) => {
    button.textContent = theme === "light" ? "Dark mode" : "Light mode";
    button.setAttribute(
      "aria-label",
      theme === "light" ? "Switch to dark mode" : "Switch to light mode"
    );
  });
}

function applyTheme(theme, save) {
  document.documentElement.dataset.theme = theme;
  if (THEME_META) {
    THEME_META.setAttribute("content", theme === "light" ? "#F4EDE4" : "#0B0A0F");
  }
  if (save) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
      /* storage unavailable: the choice just won't stick */
    }
  }
  syncThemeButtons();
}

function themeButton() {
  const theme = currentTheme();
  const button = el(
    "button",
    {
      class: "theme-toggle",
      type: "button",
      "aria-label": theme === "light" ? "Switch to dark mode" : "Switch to light mode",
    },
    theme === "light" ? "Dark mode" : "Light mode"
  );
  button.addEventListener("click", () => {
    applyTheme(currentTheme() === "light" ? "dark" : "light", true);
  });
  return button;
}

function render() {
  const hash = location.hash.replace(/^#\/?/, "");
  const parts = hash.split("/");
  const id = parts[0] === "g" ? parts[1] : "";
  if (id) renderGame(id);
  else renderHub();
}

function shareText() {
  const key = dateKey();
  const today = resultsFor(store, key);
  const squares = GAMES.map((game) => square(today[game.id] ? today[game.id].points : 0)).join("");
  const total = GAMES.reduce((sum, game) => sum + (today[game.id] ? today[game.id].points : 0), 0);
  const run = streak(store, GAME_IDS, key);
  const lines = [`Semitone · ${formatDate(key)}`, squares, `${fmt(total)} / ${GAMES.length}`];
  if (run > 1) lines.push(`streak ${run}`);
  return lines.join("\n");
}

async function share() {
  const text = shareText();
  try {
    await navigator.clipboard.writeText(text);
    toast("Copied to clipboard");
  } catch (error) {
    window.prompt("Copy your score:", text);
  }
}

function renderHub() {
  attempt = 0;

  const key = dateKey();
  const today = resultsFor(store, key);
  const played = GAMES.filter((game) => today[game.id]).length;
  const total = GAMES.reduce((sum, game) => sum + (today[game.id] ? today[game.id].points : 0), 0);
  const run = streak(store, GAME_IDS, key);

  const cards = GAMES.map((game) => {
    const result = today[game.id];
    const status = result ? `${fmt(result.points)}/1` : "Play";
    const card = el(
      "button",
      { class: "card" + (result ? " done" : ""), type: "button" },
      el(
        "div",
        { class: "card-top" },
        el("span", { class: "card-num" }, game.tag),
        el("span", { class: "card-status" + (result ? " done" : "") }, status)
      ),
      el("h3", { class: "card-title" }, game.title),
      el("p", { class: "card-blurb" }, game.blurb)
    );
    card.addEventListener("click", () => {
      location.hash = `#/g/${game.id}`;
    });
    return card;
  });

  const shell = el(
    "div",
    { class: "wrap" },
    el(
      "header",
      { class: "hub-head" },
      el(
        "div",
        {},
        el(
          "div",
          { class: "head-row" },
          el("p", { class: "eyebrow" }, formatDate(key)),
          themeButton()
        ),
        el("h1", { class: "brand" }, "Semi", el("em", {}, "tone")),
        el(
          "p",
          { class: "lede" },
          "Six short music puzzles. A new set every day, the same for everyone playing it."
        )
      ),
      el(
        "div",
        { class: "stats" },
        el("div", { class: "stat" }, el("span", { class: "stat-num" }, `${played}/6`), el("span", { class: "stat-label" }, "played")),
        el("div", { class: "stat" }, el("span", { class: "stat-num" }, String(run)), el("span", { class: "stat-label" }, "day streak")),
        el("div", { class: "stat" }, el("span", { class: "stat-num" }, fmt(total)), el("span", { class: "stat-label" }, "of 6 points"))
      )
    ),
    el("div", { class: "grid" }, ...cards),
    el(
      "footer",
      { class: "hub-foot" },
      el(
        "div",
        { class: "col" },
        el(
          "button",
          { class: "btn primary", type: "button", onclick: share },
          played === GAMES.length ? "Share today's clean sweep" : "Share today's score"
        ),
        el(
          "p",
          { class: "hint" },
          "Sound on. Every tone, chord and drum is synthesised in your browser — no audio files, nothing to download."
        )
      ),
      el(
        "p",
        { class: "hint" },
        played === GAMES.length
          ? "Set complete. Come back tomorrow for a fresh set."
          : "Scores are kept on this device. The set changes at local midnight."
      )
    )
  );

  root.replaceChildren(shell);
}

function renderGame(id) {
  const game = GAMES.find((candidate) => candidate.id === id);
  if (!game) {
    location.hash = "#/";
    return;
  }

  const key = dateKey();
  const saved = resultsFor(store, key)[game.id] || null;
  const stage = el("div", { class: "stage" });

  const shell = el(
    "div",
    { class: "wrap game" },
    el(
      "div",
      { class: "game-top" },
      el("a", { class: "back", href: "#/" }, "← Today's set"),
      themeButton()
    ),
    el(
      "header",
      { class: "game-head" },
      el("p", { class: "tag" }, game.tag),
      el("h1", { class: "game-title" }, game.title),
      el("p", { class: "game-blurb" }, game.blurb)
    ),
    stage
  );

  root.replaceChildren(shell);

  game.mount(stage, {
    rng: rngFor(key, game.id + (attempt ? `:${attempt}` : "")),
    saved,
    restart: () => {
      attempt += 1;
      renderGame(id);
    },
    hub: () => {
      location.hash = "#/";
    },
    finish: (result) => {
      store = record(store, key, game.id, result);
    },
  });
}

window.addEventListener("hashchange", render);
applyTheme(currentTheme(), false);
render();
