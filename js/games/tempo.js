import { el } from "../ui.js";
import { showResult, showSaved } from "../result.js";
import * as audio from "../audio.js";

function pointsForError(percent) {
  if (percent <= 2) return 1;
  if (percent <= 5) return 0.7;
  if (percent <= 10) return 0.4;
  return 0.1;
}

export default {
  id: "tempo",
  title: "Tempo",
  tag: "Pulse",
  blurb: "Two stages: pin the BPM of a groove by ear, then tap it back and see how steady you are.",
  mount(stage, ctx) {
    if (ctx.saved) return showSaved(stage, ctx);

    const bpm = 72 + ctx.rng.int(77);
    const beat = 60 / bpm;
    const pane = el("div", { class: "pane" });
    stage.append(pane);

    let guess = 100;
    let stageOnePoints = 0;
    let stageOneError = 0;
    let stageIndex = 1;

    function playGroove(bars) {
      const audioCtx = audio.context();
      audio.resume();
      const t0 = audioCtx.currentTime + 0.2;
      for (let bar = 0; bar < bars; bar++) {
        const barStart = t0 + bar * 4 * beat;
        for (let i = 0; i < 4; i++) {
          audio.kick(barStart + i * beat, i % 2 === 0 ? 0.8 : 0.45);
          audio.snare(barStart + i * beat, i % 2 === 1 ? 0.28 : 0.1);
          audio.hat(barStart + i * beat, 0.09);
          audio.hat(barStart + (i + 0.5) * beat, 0.06);
        }
      }
    }

    function renderStageOne() {
      const readout = el("div", { class: "big" }, `${guess} BPM`);
      const slider = el("input", {
        type: "range",
        min: "60",
        max: "180",
        step: "1",
        value: String(guess),
        class: "slider",
        "aria-label": "Guessed tempo in beats per minute",
      });

      slider.addEventListener("input", () => {
        guess = Number(slider.value);
        readout.textContent = `${guess} BPM`;
      });

      const listenBtn = el("button", { class: "btn" }, "Play the groove");
      listenBtn.addEventListener("click", () => playGroove(3));

      const lockBtn = el("button", { class: "btn primary" }, "Lock in");
      lockBtn.addEventListener("click", () => {
        stageOneError = (Math.abs(guess - bpm) / bpm) * 100;
        stageOnePoints = pointsForError(stageOneError);
        stageIndex = 2;

        pane.replaceChildren(
          el("p", { class: "eyebrow" }, "Stage 1 of 2 · by ear"),
          el("p", { class: "prompt" }, `It was ${bpm} BPM.`),
          el(
            "p",
            { class: "hint" },
            `You said ${guess} — ${stageOneError.toFixed(1)}% out. ${pointsForError(stageOneError) >= 0.7 ? "Good ear." : "Now let your hands have a go."}`
          ),
          el(
            "div",
            { class: "row" },
            el("button", { class: "btn primary", onclick: renderStageTwo }, "Now tap it out"),
            el("button", { class: "btn ghost", onclick: () => playGroove(3) }, "Hear it again")
          )
        );
      });

      pane.replaceChildren(
        el("p", { class: "eyebrow" }, "Stage 1 of 2 · by ear"),
        el("h3", { class: "subhead" }, "How fast is this groove?"),
        el("p", { class: "hint" }, "Listen to a few bars, then nudge the slider until the number feels right."),
        listenBtn,
        readout,
        slider,
        lockBtn
      );
    }

    function renderStageTwo() {
      let taps = [];
      const readout = el("div", { class: "big" }, "— BPM");
      const count = el("p", { class: "hint" }, "Tap along with the groove at least four times.");
      const pad = el("button", { class: "tap-pad" }, "Tap here — or press Space");
      const playBtn = el("button", { class: "btn" }, "Play the groove again");
      const doneBtn = el("button", { class: "btn primary", disabled: true }, "Lock in my taps");

      playBtn.addEventListener("click", () => playGroove(3));

      function tap() {
        taps.push(audio.now());
        if (taps.length >= 2) {
          const span = taps[taps.length - 1] - taps[0];
          const tapped = 60 / (span / (taps.length - 1));
          readout.textContent = `${tapped.toFixed(0)} BPM`;
        }
        doneBtn.disabled = taps.length < 4;
        pad.classList.add("live");
        window.setTimeout(() => pad.classList.remove("live"), 110);
      }

      pad.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        tap();
      });

      doneBtn.addEventListener("click", () => {
        if (taps.length < 4) return;
        const intervals = [];
        for (let i = 1; i < taps.length; i++) intervals.push(taps[i] - taps[i - 1]);
        const average = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        const tapped = 60 / average;
        const tapError = (Math.abs(tapped - bpm) / bpm) * 100;
        const tapPoints = pointsForError(tapError);
        const points = (stageOnePoints + tapPoints) / 2;
        const label = `${tapped.toFixed(0)} BPM tapped · the groove was ${bpm}`;
        const detail = `Ear guess ${stageOneError.toFixed(1)}% out, taps ${tapError.toFixed(1)}% out.`;
        ctx.finish({ points, label, detail });
        showResult(stage, { points, label, detail, onReplay: ctx.restart, onHub: ctx.hub });
      });

      const onKey = (event) => {
        if (!stage.isConnected) {
          document.removeEventListener("keydown", onKey);
          return;
        }
        if (event.code !== "Space") return;
        event.preventDefault();
        tap();
      };
      document.addEventListener("keydown", onKey);

      pane.replaceChildren(
        el("p", { class: "eyebrow" }, `Stage 2 of 2 · taps · ${stageIndex === 2 ? bpm + " BPM" : ""}`),
        el("h3", { class: "subhead" }, "Now tap the pulse back."),
        count,
        playBtn,
        pad,
        readout,
        doneBtn
      );
    }

    renderStageOne();
  },
};
