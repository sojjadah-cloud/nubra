import { prerender } from "react-dom/static";
import { StaticRouter } from "react-router";
import { App } from "./App";
import { splitPath, withLang } from "./lib/i18n";
import { HeadSink, type Head } from "./lib/seo";
export { prerenderPaths } from "./routes";
export { withLang };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

export async function render(url: string, site: string) {
  const sink: { head?: Head } = {};
  const { prelude } = await prerender(<HeadSink.Provider value={sink}><StaticRouter location={url}><App /></StaticRouter></HeadSink.Provider>,
    // Keep every boundary inline: the page must be complete HTML with no inline scripts (CSP forbids them).
    { progressiveChunkSize: Number.POSITIVE_INFINITY });
  const html = await new Response(prelude).text();
  if (html.includes("<script")) throw new Error(`Inline script in ${url}`);
  const { lang, path } = splitPath(url);
  const head = sink.head;
  if (!head) throw new Error(`No <Seo> on ${url}`);
  const abs = (l: "ar" | "en") => site + withLang(l, path);
  const meta = [
    `<title>${esc(head.title)}</title>`,
    `<meta name="description" content="${esc(head.description)}">`,
    `<meta name="robots" content="${head.noindex ? "noindex" : "index,follow"}">`,
    `<link rel="canonical" href="${abs(lang)}">`,
    `<link rel="alternate" hreflang="ar" href="${abs("ar")}">`, `<link rel="alternate" hreflang="en" href="${abs("en")}">`,
    `<meta property="og:type" content="website">`, `<meta property="og:site_name" content="NUBRA نُبرا">`,
    `<meta property="og:title" content="${esc(head.title)}">`, `<meta property="og:description" content="${esc(head.description)}">`,
    `<meta property="og:image" content="${site}/logo.png">`, `<meta property="og:locale" content="${lang === "ar" ? "ar_OM" : "en_GB"}">`,
    `<meta name="twitter:card" content="summary">`,
  ].join("\n");
  return { html, meta, lang, dir: lang === "ar" ? "rtl" : "ltr", noindex: head.noindex };
}
