import { createContext, useContext, useEffect } from "react";
import { useLang, usePath, withLang } from "./i18n";

export type Head = { title: string; description: string; noindex: boolean; status: number };
/** During prerendering the page writes its metadata here; in the browser it updates the document. */
export const HeadSink = createContext<{ head?: Head } | null>(null);

export function Seo({ title, description, noindex = false, status = 200 }: { title: string; description?: string; noindex?: boolean; status?: number }) {
  const { t, lang } = useLang();
  const path = usePath();
  const sink = useContext(HeadSink);
  const full = path === "/" ? title : `${title} — NUBRA ${t("نُبرا", "")}`.trim();
  const desc = description ?? t("منصة عُمانية أولًا تصل الأكاديميين والخبراء الموثّقين بالأفراد والمؤسسات.", "An Oman-first platform connecting verified academics and experts with individuals and organisations.");
  if (sink) sink.head = { title: full, description: desc, noindex, status };
  useEffect(() => {
    document.title = full;
    const set = (selector: string, attr: string, value: string) => document.head.querySelector(selector)?.setAttribute(attr, value);
    set('meta[name="description"]', "content", desc);
    set('meta[property="og:title"]', "content", full);
    set('meta[property="og:description"]', "content", desc);
    set('meta[name="robots"]', "content", noindex ? "noindex" : "index,follow");
    const origin = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href;
    if (origin) set('link[rel="canonical"]', "href", new URL(withLang(lang, path), origin).href);
  }, [full, desc, noindex, lang, path]);
  return null;
}
