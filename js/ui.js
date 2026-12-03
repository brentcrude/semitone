export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);

  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key === "class") node.className = value;
    else if (key.startsWith("on") && typeof value === "function") {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (key === "html") {
      node.innerHTML = value;
    } else {
      node.setAttribute(key, value === true ? "" : String(value));
    }
  }

  const list = children.flat(Infinity);
  for (const child of list) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }

  return node;
}

export function clear(node) {
  node.replaceChildren();
}

export function fmt(points) {
  return (Math.round(points * 10) / 10).toFixed(1);
}

export function grade(points) {
  if (points >= 0.85) return "lime";
  if (points >= 0.45) return "amber";
  return "coral";
}

export function square(points) {
  if (points >= 0.85) return "🟩";
  if (points >= 0.45) return "🟨";
  return "🟥";
}

export function formatDate(key) {
  const date = new Date(key + "T12:00:00");
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

let toastNode = null;
let toastTimer = 0;

export function toast(message) {
  if (!toastNode) {
    toastNode = el("div", { class: "toast", role: "status" });
    document.body.append(toastNode);
  }
  toastNode.textContent = message;
  toastNode.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastNode && toastNode.classList.remove("show"), 1900);
}

export function clamp(value, min = 0, max = 1) {
  return Math.max(min, Math.min(max, value));
}
