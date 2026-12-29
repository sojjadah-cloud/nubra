import type { Tx } from "../lib/i18n";
import catalogue from "./catalogue.json";
import consultationsJson from "./consultations.json";
import learningJson from "./learning.json";

export type Field = { id: string; ar: string; en: string; aliases: string; count: number };
export type Course = { id: string; field: string; ar: string; en: string };
export type Service = { title: Tx; minutes: number; price: number };
export type Consultation = { id: string; field: string; title: Tx; audience: Tx; about: Tx; services: Service[] };
export type LiveSession = { id: string; field: string; title: Tx; summary: Tx; minutes: number; price: number; time: string };
export type Recording = { id: string; field: string; title: Tx; minutes: number; price: number };
export type Module = { title: Tx; lessons: number };
export type Programme = { id: string; field: string; title: Tx; summary: Tx; minutes: number; price: number; modules: [Module, Module] };

type RawField = { id: string; ar: string; en: string; aliases: string; courses: [string, string, string][] };
const raw = catalogue as unknown as RawField[];

export const fields: Field[] = raw.map(({ courses: list, ...field }) => ({ ...field, count: list.length }));
export const courses: Course[] = raw.flatMap((f) => f.courses.map(([id, ar, en]) => ({ id, ar, en, field: f.id })));
export const consultations = consultationsJson as Consultation[];
export const live = learningJson.live as LiveSession[];
export const recordings = learningJson.recorded as Recording[];

const modules: [Module, Module][] = [
  [{ title: { ar: "الأساسيات", en: "Foundations" }, lessons: 3 },
   { title: { ar: "بناء أول نموذج: من تجهيز البيانات إلى التدريب والتقييم", en: "Building your first model: data prep to training and evaluation" }, lessons: 3 }],
  [{ title: { ar: "هيكل الدورة", en: "Course structure" }, lessons: 3 },
   { title: { ar: "التقديم بالعربية والإنجليزية بجودة متساوية", en: "Equal-quality delivery in Arabic and English" }, lessons: 3 }],
  [{ title: { ar: "المبادئ والصيغ", en: "Principles and modes" }, lessons: 3 },
   { title: { ar: "الحوكمة والامتثال وحالات من السوق الخليجي", en: "Governance, compliance, and Gulf market cases" }, lessons: 3 }],
];
export const programmes: Programme[] = learningJson.programmes.map((p, i) => ({ ...p, modules: modules[i]! }));

const fieldMap = new Map(fields.map((f) => [f.id, f]));
const courseMap = new Map(courses.map((c) => [c.id, c]));
export const fieldOf = (id: string) => fieldMap.get(id) ?? fields[0]!;
export const findCourse = (id = "") => courseMap.get(id);
export const findConsultation = (id = "") => consultations.find((c) => c.id === id);
export const findProgramme = (id = "") => programmes.find((p) => p.id === id);
export const lessonIds = (p: Programme) => p.modules.flatMap((m, mi) => Array.from({ length: m.lessons }, (_, li) => `${mi + 1}.${li + 1}`));

export const fromPrice = (c: Consultation) => Math.min(...c.services.map((s) => s.price));

/** The platform's published recommendation rule. It is never bought and all three conditions are required. */
export const RECOMMENDATION = { minAverage: 4.5, minPositive: 10, badges: 3 } as const;
export function recommendation({ stars, badges }: { stars: number[]; badges: number }) {
  const positive = stars.filter((x) => x >= 4).length;
  const average = stars.length ? stars.reduce((sum, x) => sum + x, 0) / stars.length : 0;
  return { average, positive, badges, earned: average >= RECOMMENDATION.minAverage && positive >= RECOMMENDATION.minPositive && badges === RECOMMENDATION.badges };
}

/** Group registration: every 5 paid seats add one free seat. */
export const freeSeats = (paid: number) => Math.floor(Math.max(0, paid) / 5);
