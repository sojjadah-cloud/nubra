import { describe, expect, it } from "vitest";
import { courses, fields, freeSeats, lessonIds, programmes, recommendation } from "../../src/data";
import { codeOf, countries, currencies, detectCountry, readRates } from "../../src/lib/currency";
import { amount, count, money, time } from "../../src/lib/format";
import { splitPath, withLang } from "../../src/lib/i18n";
import { normalize, searchConsultations, searchCourses } from "../../src/lib/search";
import { initial, revive } from "../../src/lib/store";
import { consistency } from "../../src/pages/studio/Profile";

describe("catalogue data", () => {
  it("keeps all 468 titles in 13 fields with unique links", () => {
    expect(courses).toHaveLength(468);
    expect(fields).toHaveLength(13);
    expect(new Set([...courses.map((c) => c.id), ...programmes.map((p) => p.id)]).size).toBe(471);
    expect(courses.every((c) => c.ar && c.en && /^[a-z0-9-]+$/.test(c.id))).toBe(true);
  });
  it("gives every programme six lessons", () => { for (const p of programmes) expect(lessonIds(p)).toHaveLength(6); });
});
describe("search", () => {
  it("finds the same field in Arabic, English, and by abbreviation", () => {
    const inField = (q: string) => searchCourses(q).filter((c) => c.field === "ai-and-data").length;
    expect(inField("الذكاء الاصطناعي")).toBe(76);
    expect(inField("Artificial Intelligence")).toBe(76);
    expect(inField("AI")).toBe(76);
  });
  it("treats short abbreviations as whole words", () => { expect(searchCourses("AI").some((c) => c.field === "languages")).toBe(false); });
  it("ranks title matches first", () => { expect(normalize(searchCourses("عقود")[0]!.ar)).toContain("عقود"); });
  it("ignores Arabic spelling variants", () => { expect(normalize("الإدارةُ")).toBe(normalize("اداره")); });
  it("handles regex characters and no match", () => { expect(searchCourses("(*")).toHaveLength(0); expect(searchConsultations("zzzz")).toHaveLength(0); });
});
describe("platform rules", () => {
  it("adds one free seat for every five paid", () => { expect([0, 4, 5, 9, 10, -3].map(freeSeats)).toEqual([0, 0, 1, 1, 2, 0]); });
  it("recommends only when all three conditions are met", () => {
    const stars = Array.from({ length: 10 }, () => 5);
    expect(recommendation({ stars, badges: 3 }).earned).toBe(true);
    expect(recommendation({ stars, badges: 2 }).earned).toBe(false);
    expect(recommendation({ stars: stars.slice(1), badges: 3 }).earned).toBe(false);
    expect(recommendation({ stars: [], badges: 3 })).toMatchObject({ average: 0, earned: false });
  });
  it("blocks a qualification above the certificates held", () => {
    expect(consistency({ claimed: "doctorate", held: "master" })).toBe("blocked");
    expect(consistency({ claimed: "master", held: "doctorate" })).toBe("ok");
    expect(consistency({ claimed: "master", held: "" })).toBe("unknown");
  });
});
describe("language", () => {
  it("uses the six Arabic plural forms", () => {
    expect([1, 2, 3, 11, 100, 468].map((n) => count("course", n, "ar"))).toEqual(["دورة واحدة", "دورتان", "٣ دورات", "١١ دورة", "١٠٠ دورة", "٤٦٨ دورة"]);
    expect(count("year", 8, "ar")).toBe("٨ سنوات خبرة");
    expect([1, 2].map((n) => count("course", n, "en"))).toEqual(["1 course", "2 courses"]);
  });
  it("formats money and time in each language", () => { expect(money(25, "ar")).toBe("٢٥ ر.ع."); expect(money(25, "en")).toBe("OMR 25"); expect(time("18:00", "ar")).toBe("١٨:٠٠"); });
  it("round-trips language paths", () => {
    expect(withLang("en", "/")).toBe("/en"); expect(withLang("en", "/courses")).toBe("/en/courses");
    expect(splitPath("/en/courses")).toEqual({ lang: "en", path: "/courses" }); expect(splitPath("/energy")).toEqual({ lang: "ar", path: "/energy" });
  });
});
describe("stored data", () => {
  it("survives corrupt or outdated values", () => {
    for (const bad of [null, 5, "x", [], { saved: 3 }, { role: "admin", activity: "no", progress: { a: 1 } }]) expect(revive(bad)).toEqual(initial);
    const s = revive({ role: "expert", saved: { courses: ["a", 4] }, progress: { p: ["1.1"] }, extra: 1 });
    expect(s.role).toBe("expert"); expect(s.saved.courses).toEqual(["a"]); expect(s.saved.live).toEqual([]); expect(s.progress).toEqual({ p: ["1.1"] }); expect(s).not.toHaveProperty("extra");
  });
});
describe("country and currency", () => {
  it("reads the country from the device's time zone", () => {
    expect(["Asia/Muscat", "Asia/Riyadh", "Asia/Dubai", "Asia/Kuwait", "Europe/Berlin", "America/Chicago"].map((z) => detectCountry(z, "en").currency)).toEqual(["OMR", "SAR", "AED", "KWD", "EUR", "USD"]);
    expect(detectCountry("UTC", "ar-OM").id).toBe("OM");
    expect(detectCountry("UTC", "ar").id).toBe("XX");
    expect(detectCountry("Asia/Tokyo", "ar-OM").currency).toBe("USD");
  });
  it("gives every country a currency and every time zone one country", () => {
    expect(countries.every((c) => currencies[c.currency] && c.ar && c.en)).toBe(true);
    const zones = countries.flatMap((c) => c.zones);
    expect(new Set(zones).size).toBe(zones.length);
  });
  it("converts catalogue prices and leaves typed amounts alone", () => {
    expect(money(25, "en", "SAR")).toBe("SAR 244"); expect(money(25, "ar", "SAR")).toBe("٢٤٤ ر.س."); expect(money(25, "en", "BHD")).toBe("BHD 24.4");
    expect(money(10, "en", "KWD", { KWD: 0.9 })).toBe("KWD 9");
    expect(amount(8.5, "en", "OMR")).toBe("OMR 8.5"); expect(codeOf("nonsense")).toBe("OMR"); expect(codeOf("toString")).toBe("OMR");
  });
  it("ignores absurd or malformed rates and never moves pegged currencies", () => {
    expect(readRates({ rates: { KWD: 0.8, EGP: 0, EUR: "2", GBP: 900, SAR: 20 } })).toEqual({ KWD: 0.8 });
    for (const bad of [null, "x", {}, { rates: null }]) expect(readRates(bad)).toEqual({});
  });
});
describe("copy", () => {
  it("never calls the platform unfinished", async () => {
    const files = import.meta.glob("../../src/**/*.{ts,tsx,json}", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
    expect(Object.keys(files).length).toBeGreaterThan(25);
    const found = Object.entries(files).filter(([name]) => !name.endsWith("catalogue.json")).flatMap(([name, text]) => (text.replace("nubra.demo.v1", "").match(/تجريبي|نسخة العرض|نسخة عرض|الإطلاق|\bdemo\b|showcase|\blaunch\b|not a real person|شخصًا حقيقيًا/gi) ?? []).map((w) => `${name}: ${w}`));
    expect(found).toEqual([]);
  });
});
