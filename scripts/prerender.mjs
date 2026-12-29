/* Turns every route into HTML in both languages, then writes the sitemap and compressed assets. */
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { brotliCompressSync, gzipSync } from "node:zlib";
import { prerenderPaths, render, withLang } from "../.ssr/entry-server.js";

const site = (process.env.SITE_URL ?? "https://nubra-production.up.railway.app").replace(/\/$/, "");
const template = await readFile("dist/index.html", "utf8");
const indexed = [];
const write = async (file, page) => {
  const out = template.replace('<html lang="ar" dir="rtl">', `<html lang="${page.lang}" dir="${page.dir}">`)
    .replace("<!--head-->", () => page.meta).replace("<!--app-->", () => page.html);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, out);
};
for (const path of prerenderPaths) for (const lang of ["ar", "en"]) {
  const url = withLang(lang, path);
  const page = await render(url, site);
  await write(join("dist", url, "index.html"), page);
  if (!page.noindex) indexed.push(url);
}
for (const [file, url] of [["dist/404.html", "/not-found"], ["dist/en/404.html", "/en/not-found"]]) {
  await write(file, await render(url, site));
  await writeFile(file, (await readFile(file, "utf8")).replace('<div id="root">', '<div id="root" data-fresh="1">').replace(/<link rel="(canonical|alternate)"[^>]*>\n/g, ""));
}
await writeFile("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexed.map((u) => `<url><loc>${site}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
const { updated, currencies } = JSON.parse(await readFile("src/data/countries.json", "utf8"));
await writeFile("dist/rates.json", JSON.stringify({ updated, rates: Object.fromEntries(Object.entries(currencies).map(([code, c]) => [code, c.rate])) }));
await writeFile("dist/robots.txt", `User-agent: *\nAllow: /\nSitemap: ${site}/sitemap.xml\n`);
for (const name of await readdir("dist/assets")) if (/\.(js|css)$/.test(name)) {
  const body = await readFile(join("dist/assets", name));
  await writeFile(join("dist/assets", name + ".br"), brotliCompressSync(body));
  await writeFile(join("dist/assets", name + ".gz"), gzipSync(body));
}
await rm(".ssr", { recursive: true });
console.log(`Prerendered ${prerenderPaths.length * 2} pages; ${indexed.length} in the sitemap.`);
