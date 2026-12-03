import { el } from "../ui.js";
import { showResult, showSaved } from "../result.js";
import * as audio from "../audio.js";

const TEMPLATES = ["x.x.x.x.", "x..x..x.", "x.xx..x.", "x.x.x.xx", "x.xxx.x."];

export default {
  id: "rhythm",
  title: "Rhythm Tap",
  tag: "Timing",
  blurb: "One bar of groove. Listen once, then tap it back in time. Space bar works too.",
  mount(stage, ctx) {
    if (ctx.saved) return showSaved(stage, ctx);

    const pattern = ctx.rng.pick(TEMPLATES).split("");
    const onsets = pattern.reduce((acc, cell, i) => (cell === "x" ? acc.concat(i) : acc), []);
    const bpm = 92 + ctx.rng.int(25);
    const beat = 60 / bpm;
    const step = beat / 2;

    const status = el("p", { class: "prompt" }, "Listen first.");
    const cells = pattern.map((cell) => el("div", { class: "step" + (cell === "x" ? " hit" : "") }));
    const strip = el("div", { class: "steps" }, ...cells);
    const listenBtn = el("button", { class: "btn primary big" }, "Listen");
    const pad = el("button", { class: "tap-pad", disabled: true }, "Tap here — or press Space");
    const hint = el("p", { class: "hint" }, `${bpm} BPM · eight eighth-notes per bar · every lit cell is a hit.`);

    stage.append(status, strip, listenBtn, pad, hint);

    let phase = "idle";
    let tapStart = 0;
    let endAt = 0;
    let taps = [];
    let done = false;
    let raf = 0;

    function listen() {
      if (phase === "playing" || phase === "tapping") return;
      const ctx2 = audio.context();
      audio.resume();

      phase = "playing";
      done = false;
      taps = [];
      listenBtn.disabled = true;
      pad.disabled = true;
      cells.forEach((cell) => cell.classList.remove("live"));
      status.textContent = "Count-in…";

      const t0 = ctx2.currentTime + 0.25;
      const barStart = t0 + 4 * beat;
      const count2 = barStart + 4 * beat;
      tapStart = count2 + 4 * beat;
      endAt = tapStart + 4 * beat;

      for (let i = 0; i < 4; i++) audio.click(t0 + i * beat, { freq: i === 0 ? 1600 : 1150, gain: 0.22 });
      for (let i = 0; i < 8; i++) {
        const at = barStart + i * step;
        audio.hat(at, 0.08);
        if (pattern[i] === "x") audio.kick(at, 0.8);
      }
      for (let i = 0; i < 4; i++) audio.click(count2 + i * beat, { freq: 1150, gain: 0.22 });
      for (let i = 0; i < 4; i++) audio.click(tapStart + i * beat, { freq: 850, gain: 0.13 });

      const loop = () => {
        if (done) return;
        const t = ctx2.currentTime;

        if (t >= tapStart - 0.55) {
          if (phase !== "tapping") {
            phase = "tapping";
            pad.disabled = false;
            status.textContent = "Tap the pattern!";
          }
        }

        const inFirstBar = t >= barStart && t < count2;
        const inTapBar = t >= tapStart && t < endAt;
        const headA = inFirstBar ? Math.floor((t - barStart) / step) : -1;
        const headB = inTapBar ? Math.floor((t - tapStart) / step) : -1;

        cells.forEach((cell, i) => {
          cell.classList.toggle("live", i === headA || i === headB);
        });

        if (t >= endAt + 0.25) {
          evaluate();
          return;
        }
        raf = requestAnimationFrame(loop);
      };

      raf = requestAnimationFrame(loop);
    }

    function evaluate() {
      done = true;
      phase = "done";
      cancelAnimationFrame(raf);
      pad.disabled = true;
      cells.forEach((cell) => cell.classList.remove("live"));

      const expected = onsets.map((i) => i * step);
      const used = taps.map(() => false);
      let matched = 0;

      for (const target of expected) {
        let bestIndex = -1;
        let bestDelta = Infinity;
        taps.forEach((t, i) => {
          if (used[i]) return;
          const delta = Math.abs(t - target);
          if (delta < bestDelta) {
            bestDelta = delta;
            bestIndex = i;
          }
        });
        if (bestIndex >= 0 && bestDelta <= 0.13) {
          used[bestIndex] = true;
          matched += 1;
        }
      }

      const extras = Math.max(0, taps.length - expected.length);
      const points = Math.max(0, Math.min(1, matched / expected.length - extras * 0.12));
      const label = `${matched} of ${expected.length} hits in time`;
      const detail = `${bpm} BPM, ${taps.length} tap${taps.length === 1 ? "" : "s"} recorded.`;
      ctx.finish({ points, label, detail });

      window.setTimeout(() => {
        showResult(stage, { points, label, detail, onReplay: ctx.restart, onHub: ctx.hub });
      }, 700);
    }

    function tap() {
      if (phase !== "tapping" || done) return;
      const offset = audio.now() - tapStart;
      if (offset < -0.35) return;
      taps.push(offset);

      const index = Math.max(0, Math.min(7, Math.floor(offset / step)));
      const cell = cells[index];
      if (cell) {
        cell.classList.add("live");
        window.setTimeout(() => cell.classList.remove("live"), 120);
      }
    }

    listenBtn.addEventListener("click", listen);
    pad.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      tap();
    });

    const onKey = (event) => {
      if (!stage.isConnected) {
        document.removeEventListener("keydown", onKey);
        return;
      }
      if (event.code !== "Space") return;
      event.preventDefault();
      if (phase === "idle") listen();
      else tap();
    };
    document.addEventListener("keydown", onKey);
  },
};
