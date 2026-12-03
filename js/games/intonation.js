import { el } from "../ui.js";
import { showResult, showSaved } from "../result.js";
import * as audio from "../audio.js";
import { midiToFreq, noteName } from "../theory.js";

const CENT_STEPS = [0, 8, 15, 25, 40];

export default {
  id: "intonation",
  title: "Intonation",
  tag: "Ear",
  blurb: "A reference tone, then the same note — slightly off. How far off, in cents?",
  mount(stage, ctx) {
    if (ctx.saved) return showSaved(stage, ctx);

    const cents = ctx.rng.pick(CENT_STEPS);
    const dir = cents === 0 ? 1 : ctx.rng.pick([-1, 1]);
    const midi = 57 + ctx.rng.int(13);
    const base = midiToFreq(midi);
    const name = noteName(midi);

    let answered = false;

    const prompt = el("p", { class: "prompt" }, `A reference ${name}, then a test ${name}.`);
    const hint = el("p", { class: "hint" }, "Replay as often as you like. Then say how far out of tune the second tone is.");
    const playBtn = el("button", { class: "btn primary big" }, "Play the two tones");
    const opts = el("div", { class: "opts" });

    const buttons = CENT_STEPS.map((value) => {
      const button = el("button", { class: "opt" }, value === 0 ? "Dead in tune" : `${value} cents`);
      button.addEventListener("click", () => answer(value, button));
      opts.append(button);
      return { value, button };
    });

    playBtn.addEventListener("click", () => {
      audio.resume();
      audio.tone(base, { at: 0.06, dur: 0.85, type: "sine", gain: 0.22, attack: 0.05, wet: 0.1 });
      audio.tone(base, { at: 1.3, dur: 0.85, type: "sine", gain: 0.22, attack: 0.05, wet: 0.1, detune: dir * cents });
      playBtn.textContent = "Playing…";
      window.setTimeout(() => {
        playBtn.textContent = "Play again";
      }, 2450);
    });

    function answer(guess, button) {
      if (answered) return;
      answered = true;
      buttons.forEach((entry) => {
        entry.button.disabled = true;
        if (entry.value === cents) entry.button.classList.add("correct");
      });

      const diff = Math.abs(CENT_STEPS.indexOf(guess) - CENT_STEPS.indexOf(cents));
      const points = diff === 0 ? 1 : diff === 1 ? 0.5 : 0;
      if (diff > 0) button.classList.add("wrong");

      const where = cents === 0 ? "dead in tune" : `${cents} cents ${dir > 0 ? "sharp" : "flat"}`;
      const label = diff === 0 ? "Spot on" : diff === 1 ? "Close — one step out" : "Not quite";
      const detail = `The second ${name} was ${where}.`;

      ctx.finish({ points, label, detail });
      window.setTimeout(() => {
        showResult(stage, { points, label, detail, onReplay: ctx.restart, onHub: ctx.hub });
      }, 1000);
    }

    stage.append(prompt, playBtn, hint, opts);
  },
};
