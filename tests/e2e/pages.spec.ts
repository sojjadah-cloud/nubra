import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { watch } from "./watch";

const publicPaths = ["/", "/explore", "/explore?q=AI", "/courses", "/courses?field=cybersecurity", "/courses/a-practical-introduction-to-machine-learning", "/courses/python-programming", "/experts", "/experts/artificial-intelligence", "/live", "/recorded", "/organisations", "/about", "/trust", "/faq", "/contact", "/workspace"];
const learn = ["", "/courses", "/courses/a-practical-introduction-to-machine-learning", "/sessions", "/recorded", "/experts", "/certificates", "/notifications", "/settings"].map((p) => `/learn${p}`);
const studio = ["", "/courses", "/courses/new", "/sessions", "/poster", "/opportunities", "/offers", "/bookings", "/learners", "/profile", "/verification", "/recommendation", "/notifications", "/finance", "/payments", "/invoices", "/settings"].map((p) => `/studio${p}`);
const localise = (lang: string, p: string) => (lang === "ar" ? p : p === "/" ? "/en" : `/en${p}`);

const seed = (page: Page, role: string) => page.addInitScript((r) => {
  if (!localStorage.getItem("nubra.v1")) localStorage.setItem("nubra.v1", JSON.stringify({ role: r, progress: { "a-practical-introduction-to-machine-learning": ["1.1"] }, saved: { courses: ["python-programming"], experts: ["artificial-intelligence"], live: ["generative-ai-in-higher-education"], recorded: ["arabic-nlp-with-artificial-intelligence"] } }));
}, role);

for (const lang of ["ar", "en"]) for (const [area, paths, role] of [["public", publicPaths.slice(0, 9), ""], ["more public", publicPaths.slice(9), ""], ["learner", learn, "learner"], ["studio", studio.slice(0, 9), "expert"], ["more studio", studio.slice(9), "expert"]] as const) {
  test(`${area} pages in ${lang}: no errors, no overflow at any width, no accessibility violations`, async ({ page }) => {
    test.setTimeout(120_000);
    const problems = watch(page);
    if (role) await seed(page, role);
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const path of paths) {
      const url = localise(lang, path);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(url, { waitUntil: "networkidle" });
      await expect(page.locator("h1"), url).toHaveCount(1);
      await expect(page.locator("html"), url).toHaveAttribute("dir", lang === "ar" ? "rtl" : "ltr");
      for (const width of [1920, 1280, 1024, 768, 390, 320]) {
        await page.setViewportSize({ width, height: 860 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${url} overflows at ${width}`).toBeLessThanOrEqual(0);
        if (width === 1280 || width === 390) {
          const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
          expect(violations.map((v) => `${url} @${width} ${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target + " " + (n.any[0]?.message ?? "")).join(" | ")}`)).toEqual([]);
        }
      }
    }
    expect(problems).toEqual([]);
  });
}
test("every internal link resolves", async ({ page, request }) => {
  const found = new Set<string>();
  for (const p of [...publicPaths, ...publicPaths.map((x) => localise("en", x))]) {
    await page.goto(p, { waitUntil: "networkidle" });
    for (const h of await page.locator("a[href^='/']").evaluateAll((els) => els.map((e) => e.getAttribute("href")!.split(/[?#]/)[0]!))) found.add(h);
  }
  expect(found.size).toBeGreaterThan(100);
  const bad = (await Promise.all([...found].map(async (h) => ((await request.get(h || "/")).status() === 200 ? "" : h)))).filter(Boolean);
  expect(bad).toEqual([]);
});
