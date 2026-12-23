import { DAILY_KEY, LIBRARY_KEY } from "./config";

/** Saved prompts and daily usage live in this browser, keyed by the signed-in user. */
export type SavedPrompt = { id: string; prompt: string; engine: string; mode: string; createdAt: number };

const libKey = (uid: string) => `${LIBRARY_KEY}:${uid}`;

export function loadLibrary(uid: string): SavedPrompt[] {
  try {
    const list = JSON.parse(localStorage.getItem(libKey(uid)) || "[]");
    return Array.isArray(list) ? list.filter((p) => p && typeof p.prompt === "string" && typeof p.id === "string") : [];
  } catch { return []; }
}

export function storeLibrary(uid: string, list: SavedPrompt[]) {
  try { localStorage.setItem(libKey(uid), JSON.stringify(list.slice(0, 200))); } catch { /* storage full or blocked */ }
}

const today = () => new Date().toISOString().slice(0, 10);

export function dailyUsed(uid: string): number {
  try {
    const d = JSON.parse(localStorage.getItem(`${DAILY_KEY}:${uid}`) || "{}");
    return d.date === today() && Number.isFinite(d.used) ? d.used : 0;
  } catch { return 0; }
}

export function bumpDaily(uid: string): number {
  const used = dailyUsed(uid) + 1;
  try { localStorage.setItem(`${DAILY_KEY}:${uid}`, JSON.stringify({ date: today(), used })); } catch { /* ignore */ }
  return used;
}
