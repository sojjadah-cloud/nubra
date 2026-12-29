import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useLocation } from "react-router";
import * as fmt from "./format";

export type Lang = "ar" | "en";
export type Tx = { ar: string; en: string };

/** Language is part of the URL: Arabic at "/", English at "/en". */
export function splitPath(pathname: string): { lang: Lang; path: string } {
  if (pathname === "/en" || pathname.startsWith("/en/")) return { lang: "en", path: pathname.slice(3) || "/" };
  return { lang: "ar", path: pathname };
}
export const withLang = (lang: Lang, path: string) =>
  lang === "ar" ? path : path === "/" ? "/en" : path.startsWith("/?") ? "/en" + path.slice(1) : "/en" + path;

function build(lang: Lang) {
  return {
    lang,
    dir: (lang === "ar" ? "rtl" : "ltr") as "rtl" | "ltr",
    other: (lang === "ar" ? "en" : "ar") as Lang,
    /** Inline copy: both languages are always written side by side. */
    t: (ar: string, en: string) => (lang === "ar" ? ar : en),
    pick: (text: Tx) => text[lang],
    path: (to: string) => withLang(lang, to),
    n: (value: number, digits = 0) => fmt.number(value, lang, digits),
    money: (value: number) => fmt.money(value, lang),
    minutes: (value: number) => fmt.minutes(value, lang),
    date: (value: string | number | Date) => fmt.date(value, lang),
    time: (hhmm: string) => fmt.time(hhmm, lang),
    count: (noun: fmt.Noun, value: number) => fmt.count(noun, value, lang),
  };
}
export type I18n = ReturnType<typeof build>;
const table = { ar: build("ar"), en: build("en") };
const Ctx = createContext<I18n>(table.ar);

export function LangProvider({ children }: { children: ReactNode }) {
  const { lang } = splitPath(useLocation().pathname);
  return <Ctx.Provider value={table[lang]}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
/** Current path without its language prefix. */
export function usePath() {
  const { pathname } = useLocation();
  return useMemo(() => splitPath(pathname).path.replace(/(.)\/$/, "$1"), [pathname]);
}
