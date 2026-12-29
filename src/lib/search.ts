import { consultations, courses, fieldOf, live, programmes, recordings, type Consultation, type Course } from "../data";

/** Folds Arabic spelling variants, diacritics, and the definite article so both scripts match loosely. */
export function normalize(value: string) {
  return value.toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[إأآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
    .replace(/(^|\s)ال/g, "$1").replace(/\s+/g, " ").trim();
}
const fieldText = (id: string) => { const f = fieldOf(id); return `${f.ar} ${f.en} ${f.aliases}`; };
const index = <T,>(items: T[], text: (item: T) => string) => items.map((item) => ({ item, hay: normalize(text(item)) }));

const words = (query: string) => normalize(query).split(" ").filter(Boolean);
/** Latin abbreviations such as "AI" match whole words, so "ai" does not match "training". */
export function matches(hay: string, terms: string[]) {
  return terms.every((w) => (/^[a-z0-9]{1,2}$/.test(w) ? new RegExp(`(^|[^a-z0-9])${w}([^a-z0-9]|$)`).test(hay) : hay.includes(w)));
}
const run = <T,>(entries: { item: T; hay: string }[], query: string) => {
  const terms = words(query);
  return terms.length ? entries.filter((e) => matches(e.hay, terms)).map((e) => e.item) : entries.map((e) => e.item);
};

const courseIndex = index(courses, (c) => `${c.ar} ${c.en} ${fieldText(c.field)}`);
const consultationIndex = index(consultations, (c) => `${c.title.ar} ${c.title.en} ${c.services.map((x) => `${x.title.ar} ${x.title.en}`).join(" ")} ${fieldText(c.field)}`);
const both = (x: { title: { ar: string; en: string }; field: string }) => `${x.title.ar} ${x.title.en} ${fieldText(x.field)}`;
const liveIndex = index(live, both), recIndex = index(recordings, both), progIndex = index(programmes, both);

/** Title matches rank above matches that come only from the field name. */
export function searchCourses(query: string): Course[] {
  const found = run(courseIndex, query), terms = words(query);
  if (!terms.length) return found;
  const direct = (c: Course) => (matches(normalize(`${c.ar} ${c.en}`), terms) ? 0 : 1);
  return found.map((c) => [direct(c), c] as const).sort((a, b) => a[0] - b[0]).map(([, c]) => c);
}
export const searchConsultations = (query: string): Consultation[] => run(consultationIndex, query);
export const searchLive = (query: string) => run(liveIndex, query);
export const searchRecordings = (query: string) => run(recIndex, query);
export const searchProgrammes = (query: string) => run(progIndex, query);
