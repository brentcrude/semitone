import { el } from "../ui.js";
import { showResult, showSaved } from "../result.js";
import { QUESTIONS } from "../trivia-data.js";

const ROUND_SIZE = 5;

export default {
  id: "trivia",
  title: "Trivia",
  tag: "Knowledge",
  blurb: "Five questions about instruments, theory and the people who made it all.",
  mount(stage, ctx) {
    if (ctx.saved) return showSaved(stage, ctx);

    const bank = ctx.rng.shuffle(QUESTIONS).slice(0, ROUND_SIZE);
    const rounds = bank.map((item) => ({
      question: item.q,
      answer: item.a,
      options: ctx.rng.shuffle([item.a, ...item.d]),
    }));

    const counter = el("p", { class: "eyebrow" }, `Question 1 of ${ROUND_SIZE}`);
    const prompt = el("p", { class: "prompt" }, rounds[0].question);
    const opts = el("div", { class: "opts" });
    stage.append(counter, prompt, opts);

    let index = 0;
    let correct = 0;
    let locked = false;

    function renderRound() {
      const round = rounds[index];
      locked = false;
      counter.textContent = `Question ${index + 1} of ${ROUND_SIZE}`;
      prompt.textContent = round.question;
      opts.replaceChildren();

      for (const option of round.options) {
        const button = el("button", { class: "opt" }, option);
        button.addEventListener("click", () => answer(round, option, button));
        opts.append(button);
      }
    }

    function answer(round, choice, button) {
      if (locked) return;
      locked = true;

      const right = choice === round.answer;
      if (right) correct += 1;

      Array.from(opts.children).forEach((node, i) => {
        node.disabled = true;
        if (round.options[i] === round.answer) node.classList.add("correct");
      });
      if (!right) button.classList.add("wrong");

      index += 1;
      if (index < rounds.length) {
        window.setTimeout(renderRound, 950);
      } else {
        const points = correct / rounds.length;
        const label = correct === rounds.length ? "Clean sweep" : `${correct} of ${rounds.length} correct`;
        ctx.finish({ points, label, detail: "" });
        window.setTimeout(() => {
          showResult(stage, { points, label, detail: "", onReplay: ctx.restart, onHub: ctx.hub });
        }, 900);
      }
    }

    renderRound();
  },
};
