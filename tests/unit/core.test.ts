import { describe, expect, it } from "vitest";
import { courses, experts, fields, freeSeats, lessonIds, programmes, recommendation } from "../../src/data";
import { count, money, time } from "../../src/lib/format";
import { splitPath, withLang } from "../../src/lib/i18n";
import { normalize, searchCourses, searchExperts } from "../../src/lib/search";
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
  it("handles regex characters and no match", () => { expect(searchCourses("(*")).toHaveLength(0); expect(searchExperts("zzzz")).toHaveLength(0); });
});
describe("platform rules", () => {
  it("adds one free seat for every five paid", () => { expect([0, 4, 5, 9, 10, -3].map(freeSeats)).toEqual([0, 0, 1, 1, 2, 0]); });
  it("recommends only when all three conditions are met", () => {
    expect(experts.some((e) => recommendation(e).earned)).toBe(false);
    const e = experts[0]!;
    expect(recommendation({ ...e, reviews: Array.from({ length: 10 }, () => e.reviews[0]!) }).earned).toBe(true);
    expect(recommendation({ ...e, badges: { ...e.badges, experience: false }, reviews: Array.from({ length: 10 }, () => e.reviews[0]!) }).earned).toBe(false);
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
