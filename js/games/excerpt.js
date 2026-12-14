import { el, toast } from "../ui.js";
import { showResult, showSaved } from "../result.js";
import * as audio from "../audio.js";
import { LIBRARY } from "../theory.js";

function pointsFor(seconds) {
  if (seconds <= 3) return 1;
  if (seconds <= 6) return 0.85;
  if (seconds <= 10) return 0.65;
  if (seconds <= 18) return 0.4;
  return 0.2;
}

export default {
  id: "excerpt",
  title: "Excerpt",
  tag: "Listening",
  blurb: "A few notes of a tune you know. Name it — the clock is already running.",
  mount(stage, ctx) {
    if (ctx.saved) return showSaved(stage, ctx);

    const piece = ctx.rng.pick(LIBRARY);
    const others = ctx.rng.shuffle(LIBRARY.filter((entry) => entry.id !== piece.id)).slice(0, 5);
    const choices = ctx.rng.shuffle([piece, ...others]);
    const bpm = 88 + ctx.rng.int(16);

    let startedAt = 0;
    let penalty = 0;
    let finished = false;
    let ticker = 0;
    let beats = 6;
    let plays = 0;

    const timer = el("div", { class: "big" }, "0.0s");
    const meterBar = el("span");
    const meter = el("div", { class: "meter" }, meterBar);
    const playBtn = el("button", { class: "btn primary big" }, "Play the excerpt");
    const hint = el(
      "p",
      { class: "hint" },
      "The clip is the opening of one of the tunes below. Each replay adds a few more notes. A wrong guess costs you two seconds."
    );
    const opts = el("div", { class: "opts two" });

    for (const candidate of choices) {
      const button = el("button", { class: "opt" }, candidate.title);
      button.addEventListener("click", () => guess(candidate, button));
      opts.append(button);
    }

    function elapsed() {
      if (!startedAt) return 0;
      return (performance.now() - startedAt) / 1000 + penalty;
    }

    function tick() {
      if (finished) return;
      const seconds = elapsed();
      timer.textContent = seconds.toFixed(1) + "s";
      meterBar.style.width = Math.min(100, (seconds / 20) * 100) + "%";
    }

    playBtn.addEventListener("click", () => {
      audio.resume();
      audio.playPiece(piece, 0.12, { bpm, beats });
      beats += 6;
      plays += 1;
      if (!startedAt) {
        startedAt = performance.now();
        ticker = window.setInterval(tick, 80);
        timer.textContent = "0.0s";
      }
      playBtn.textContent = plays === 1 ? "Play more of it" : "Play more again";
    });

    function guess(candidate, button) {
      if (finished) return;
      if (!startedAt) {
        toast("Play the clip first");
        return;
      }

      if (candidate.id === piece.id) {
        finished = true;
        window.clearInterval(ticker);
        button.classList.add("correct");
        const seconds = elapsed();
        const points = pointsFor(seconds);
        const label = `Named it in ${seconds.toFixed(1)}s`;
        const detail = `${piece.title} — ${piece.credit}.`;
        ctx.finish({ points, label, detail });
        window.setTimeout(() => {
          showResult(stage, { points, label, detail, onReplay: ctx.restart, onHub: ctx.hub });
        }, 800);
      } else {
        button.classList.add("wrong");
        button.disabled = true;
        penalty += 2;
      }
    }

    stage.append(
      timer,
      meter,
      playBtn,
      hint,
      el("p", { class: "eyebrow" }, "Which tune is it?"),
      opts
    );
  },
};
