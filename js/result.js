import { el, fmt, grade } from "./ui.js";

export function showResult(stage, options) {
  const { points, label, detail, onReplay, onHub } = options;

  stage.replaceChildren(
    el(
      "div",
      { class: "result" },
      el("span", { class: "result-badge " + grade(points) }, `${fmt(points)} / 1.0`),
      el("h2", { class: "result-label" }, label),
      detail ? el("p", { class: "hint" }, detail) : null,
      el(
        "div",
        { class: "row" },
        el("button", { class: "btn primary", onclick: onReplay }, "Play again"),
        el("button", { class: "btn ghost", onclick: onHub }, "Back to today's set")
      )
    )
  );
}

export function showSaved(stage, ctx) {
  showResult(stage, {
    points: ctx.saved.points,
    label: ctx.saved.label,
    detail: ctx.saved.detail,
    onReplay: ctx.restart,
    onHub: ctx.hub,
  });
}
