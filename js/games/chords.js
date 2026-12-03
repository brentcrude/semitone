import { el } from "../ui.js";
import { showResult, showSaved } from "../result.js";
import * as audio from "../audio.js";
import { CHORD_TYPES } from "../theory.js";

const ROUNDS = 3;

export default {
  id: "chords",
  title: "Chords",
  tag: "Harmony",
  blurb: "Three chords, one at a time. Name the quality of each — major, sus4, min7, and friends.",
  mount(stage, ctx) {
    if (ctx.saved) return showSaved(stage, ctx);

    const rounds = [];
    for (let i = 0; i < ROUNDS; i++) {
      const type = ctx.rng.pick(CHORD_TYPES);
      const others = ctx.rng.shuffle(CHORD_TYPES.filter((c) => c.id !== type.id)).slice(0, 3);
      rounds.push({
        type,
        root: 52 + ctx.rng.int(12),
        options: ctx.rng.shuffle([type, ...others]),
      });
    }

    const header = el("p", { class: "eyebrow" }, `Chord 1 of ${ROUNDS}`);
    const prompt = el("p", { class: "prompt" }, "Listen, then pick the chord quality.");
    const playBtn = el("button", { class: "btn primary big" }, "Play the chord");
    const opts = el("div", { class: "opts two" });
    const hint = el("p", { class: "hint" }, "Each chord is played as a quick arpeggio, then held together.");

    stage.append(header, prompt, playBtn, hint, opts);

    let index = 0;
    let correct = 0;
    let locked = false;

    function play(round) {
      audio.resume();
      const midis = round.type.intervals.map((step) => round.root + step);
      midis.forEach((midi, i) => {
        audio.playNote(midi, 0.08 + i * 0.12, 1.6, { gain: 0.2, wet: 0.45 });
      });
      audio.playChord(midis, 0.08 + midis.length * 0.12 + 0.35, 1.5, { gain: 0.13 });
      playBtn.textContent = "Play again";
    }

    function renderRound() {
      const round = rounds[index];
      locked = false;
      header.textContent = `Chord ${index + 1} of ${ROUNDS}`;
      prompt.textContent = "Listen, then pick the chord quality.";
      playBtn.textContent = "Play the chord";
      opts.replaceChildren();

      for (const option of round.options) {
        const button = el("button", { class: "opt" }, option.name);
        button.addEventListener("click", () => answer(round, option, button));
        opts.append(button);
      }

      play(round);
    }

    function answer(round, option, button) {
      if (locked) return;
      locked = true;

      const right = option.id === round.type.id;
      if (right) correct += 1;

      Array.from(opts.children).forEach((node, i) => {
        node.disabled = true;
        if (round.options[i].id === round.type.id) node.classList.add("correct");
      });
      if (!right) button.classList.add("wrong");

      index += 1;
      if (index < ROUNDS) {
        window.setTimeout(renderRound, 1100);
      } else {
        const points = correct / ROUNDS;
        const detail = rounds.map((r) => r.type.name).join(" · ");
        const label = correct === ROUNDS ? "All three" : `${correct} of ${ROUNDS} correct`;
        ctx.finish({ points, label, detail });
        window.setTimeout(() => {
          showResult(stage, { points, label, detail, onReplay: ctx.restart, onHub: ctx.hub });
        }, 900);
      }
    }

    playBtn.addEventListener("click", () => {
      const round = rounds[index];
      if (round) play(round);
    });
    renderRound();
  },
};
