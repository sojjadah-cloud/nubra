import { useSyncExternalStore } from "react";
import type { Tx } from "./i18n";

/**
 * Personal state: saved items, progress, drafts, and settings. It lives on the visitor's device only,
 * and every screen that writes to it says so.
 */
export type CourseDraft = {
  id: string; titleAr: string; titleEn: string; field: string; summary: string; objectives: string;
  price: string; currency?: string; group: boolean; kitProvided: string; kitBring: string; updated: number;
};
export type SessionDraft = { id: string; title: string; date: string; time: string; price: string; currency?: string; seats: string; updated: number };
export type OfferDraft = { id: string; title: string; approach: string; price: string; currency?: string; updated: number };
export type RequestDraft = { id: string; field: string; topic: string; format: string; date: string; budget: string; currency?: string; updated: number };
export type Activity = { id: string; at: number; text: Tx; area: "learn" | "studio"; read: boolean };
export type State = {
  role: "learner" | "expert" | null;
  saved: { courses: string[]; experts: string[]; live: string[]; recorded: string[] };
  progress: Record<string, string[]>;
  courseDrafts: CourseDraft[];
  sessionDrafts: SessionDraft[];
  proposals: OfferDraft[];
  requests: RequestDraft[];
  profile: { name: string; city: string; bio: string; claimed: string; held: string; documents: string[] };
  activity: Activity[];
  /** country: a code from countries.json, or empty to follow the device. */
  settings: { name: string; reduceMotion: boolean; country: string };
};
export type SavedKind = keyof State["saved"];

const KEY = "nubra.v1";
const OLD_KEY = "nubra.demo.v1";
export const initial: State = {
  role: null,
  saved: { courses: [], experts: [], live: [], recorded: [] },
  progress: {}, courseDrafts: [], sessionDrafts: [], proposals: [], requests: [],
  profile: { name: "", city: "", bio: "", claimed: "", held: "", documents: [] },
  activity: [],
  settings: { name: "", reduceMotion: false, country: "" },
};

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
/** Keeps only values whose shape matches the defaults, so old or edited storage cannot crash the app. */
export function revive(value: unknown, base: State = initial): State {
  if (!isObject(value)) return base;
  const out: Record<string, unknown> = { ...base };
  for (const [key, fallback] of Object.entries(base)) {
    const v = value[key];
    if (key === "role") out[key] = v === "learner" || v === "expert" ? v : null;
    else if (Array.isArray(fallback)) out[key] = Array.isArray(v) ? v.filter(isObject) : fallback;
    else if (isObject(fallback)) {
      if (!isObject(v)) continue;
      const merged: Record<string, unknown> = Object.keys(fallback).length ? { ...fallback } : {};
      for (const [k, inner] of Object.entries(v)) {
        const expected = (fallback as Record<string, unknown>)[k];
        if (expected === undefined && Object.keys(fallback).length) continue;
        if (Array.isArray(expected) || key === "progress") { if (Array.isArray(inner)) merged[k] = inner.filter((x) => typeof x === "string"); }
        else if (expected === undefined ? isObject(inner) : typeof inner === typeof expected) merged[k] = inner;
      }
      out[key] = merged;
    } else if (typeof v === typeof fallback) out[key] = v;
  }
  return out as State;
}

let state = initial;
let loaded = false;
const listeners = new Set<() => void>();
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { state = revive(JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY) ?? "null")); } catch { /* blocked or corrupt storage */ }
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    try { state = revive(JSON.parse(e.newValue ?? "null")); } catch { state = initial; }
    listeners.forEach((l) => l());
  });
}
/** Returns false when the browser refused to persist the change. */
export function update(change: (s: State) => State): boolean {
  load();
  state = change(state);
  let ok = true;
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { ok = false; }
  listeners.forEach((l) => l());
  return ok;
}
const subscribe = (l: () => void) => { load(); listeners.add(l); return () => { listeners.delete(l); }; };
export const getState = () => { load(); return state; };
export const useStore = () => useSyncExternalStore(subscribe, getState, () => initial);

export const newId = () => Math.random().toString(36).slice(2, 10);
const log = (s: State, area: Activity["area"], ar: string, en: string): State => ({
  ...s, activity: [{ id: newId(), at: Date.now(), text: { ar, en }, area, read: false }, ...s.activity].slice(0, 40),
});

export const actions = {
  setRole: (role: State["role"]) => update((s) => ({ ...s, role })),
  toggleSaved(kind: SavedKind, id: string, title: Tx) {
    update((s) => {
      const has = s.saved[kind].includes(id);
      const next = { ...s, saved: { ...s.saved, [kind]: has ? s.saved[kind].filter((x) => x !== id) : [id, ...s.saved[kind]] } };
      return has ? next : log(next, "learn", `حفظتَ «${title.ar}» في قائمتك.`, `You saved “${title.en}” to your list.`);
    });
  },
  startProgramme(id: string, title: Tx) {
    update((s) => (s.progress[id] ? s : log({ ...s, progress: { ...s.progress, [id]: [] } }, "learn", `أضفتَ «${title.ar}» إلى تعلمك.`, `You added “${title.en}” to your learning.`)));
  },
  leaveProgramme: (id: string) => update((s) => { const { [id]: _gone, ...progress } = s.progress; return { ...s, progress }; }),
  toggleLesson(id: string, lesson: string) {
    update((s) => {
      const done = s.progress[id] ?? [];
      return { ...s, progress: { ...s.progress, [id]: done.includes(lesson) ? done.filter((x) => x !== lesson) : [...done, lesson] } };
    });
  },
  saveCourseDraft(draft: CourseDraft) {
    return update((s) => {
      const exists = s.courseDrafts.some((d) => d.id === draft.id);
      const next = { ...s, courseDrafts: exists ? s.courseDrafts.map((d) => (d.id === draft.id ? draft : d)) : [draft, ...s.courseDrafts] };
      return exists ? next : log(next, "studio", `أنشأتَ مسودة دورة «${draft.titleAr}».`, `You created the course draft “${draft.titleEn || draft.titleAr}”.`);
    });
  },
  deleteCourseDraft: (id: string) => update((s) => ({ ...s, courseDrafts: s.courseDrafts.filter((d) => d.id !== id) })),
  saveSessionDraft: (draft: SessionDraft) =>
    update((s) => log({ ...s, sessionDrafts: [draft, ...s.sessionDrafts] }, "studio", `أنشأتَ مسودة جلسة «${draft.title}».`, `You created the session draft “${draft.title}”.`)),
  deleteSessionDraft: (id: string) => update((s) => ({ ...s, sessionDrafts: s.sessionDrafts.filter((d) => d.id !== id) })),
  saveOffer: (offer: OfferDraft) =>
    update((s) => log({ ...s, proposals: [offer, ...s.proposals.filter((o) => o.id !== offer.id)] }, "studio", `حفظتَ مسودة عرض «${offer.title}».`, `You saved the proposal draft “${offer.title}”.`)),
  deleteOffer: (id: string) => update((s) => ({ ...s, proposals: s.proposals.filter((o) => o.id !== id) })),
  saveRequest: (r: RequestDraft) => update((s) => ({ ...s, requests: [r, ...s.requests].slice(0, 10) })),
  deleteRequest: (id: string) => update((s) => ({ ...s, requests: s.requests.filter((r) => r.id !== id) })),
  saveProfile: (profile: State["profile"]) => update((s) => ({ ...s, profile })),
  saveSettings: (settings: State["settings"]) => update((s) => ({ ...s, settings })),
  readAll: (area: Activity["area"]) =>
    update((s) => ({ ...s, activity: s.activity.map((a) => (a.area === area ? { ...a, read: true } : a)) })),
  reset() {
    try { localStorage.removeItem(OLD_KEY); } catch { /* storage blocked */ }
    return update((s) => ({ ...initial, role: s.role, settings: { ...initial.settings, country: s.settings.country } }));
  },
};
