const STORE_KEY = "semitone.v1";

export function dateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function readStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && typeof parsed === "object") return parsed;
  } catch (error) {
    /* storage unavailable or corrupt: start fresh */
  }
  return { days: {} };
}

export function writeStore(store) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  } catch (error) {
    /* private mode: scores just won't persist */
  }
}

export function resultsFor(store, key) {
  return (store.days && store.days[key]) || {};
}

export function record(store, key, gameId, result) {
  if (!store.days) store.days = {};
  if (!store.days[key]) store.days[key] = {};
  store.days[key][gameId] = {
    points: result.points,
    label: result.label,
    detail: result.detail || "",
    at: Date.now(),
  };
  writeStore(store);
  return store;
}

export function streak(store, gameIds, key = dateKey()) {
  let count = 0;
  const cursor = new Date(key + "T12:00:00");

  for (let i = 0; i < 400; i++) {
    const dayResults = resultsFor(store, dateKey(cursor));
    const complete = gameIds.every((id) => Boolean(dayResults[id]));
    if (complete) {
      count += 1;
    } else if (i > 0) {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
  }

  return count;
}
