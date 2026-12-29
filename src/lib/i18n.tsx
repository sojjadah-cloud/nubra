import { createContext, startTransition, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useLocation } from "react-router";
import { BASE, codeOf, currencies, detectCountry, findCountry, HOME, readRates, symbol, type CurrencyCode, type Rates } from "./currency";
import * as fmt from "./format";
import { useStore } from "./store";

export type Lang = "ar" | "en";
export type Tx = { ar: string; en: string };

/** Language is part of the URL: Arabic at "/", English at "/en". */
export function splitPath(pathname: string): { lang: Lang; path: string } {
  if (pathname === "/en" || pathname.startsWith("/en/")) return { lang: "en", path: pathname.slice(3) || "/" };
  return { lang: "ar", path: pathname };
}
export const withLang = (lang: Lang, path: string) =>
  lang === "ar" ? path : path === "/" ? "/en" : path.startsWith("/?") ? "/en" + path.slice(1) : "/en" + path;

function build(lang: Lang, country = HOME, rates: Rates = {}) {
  const currency: CurrencyCode = findCountry(country)?.currency ?? BASE;
  return {
    lang,
    dir: (lang === "ar" ? "rtl" : "ltr") as "rtl" | "ltr",
    other: (lang === "ar" ? "en" : "ar") as Lang,
    /** Inline copy: both languages are always written side by side. */
    t: (ar: string, en: string) => (lang === "ar" ? ar : en),
    pick: (text: Tx) => text[lang],
    path: (to: string) => withLang(lang, to),
    n: (value: number, digits = 0) => fmt.number(value, lang, digits),
    country, currency,
    currencyName: (code?: string) => currencies[code === undefined ? currency : codeOf(code)][lang],
    currencySign: symbol(currency, lang),
    /** Catalogue price, converted from rials to the visitor's currency. */
    money: (rials: number) => fmt.money(rials, lang, currency, rates),
    /** The same price as set, in rials. */
    basePrice: (rials: number) => fmt.money(rials, lang),
    /** An amount the visitor typed, in the currency they typed it in. */
    amount: (value: number, code: string = currency) => fmt.amount(value, lang, codeOf(code)),
    minutes: (value: number) => fmt.minutes(value, lang),
    date: (value: string | number | Date) => fmt.date(value, lang),
    time: (hhmm: string) => fmt.time(hhmm, lang),
    count: (noun: fmt.Noun, value: number) => fmt.count(noun, value, lang),
  };
}
export type I18n = ReturnType<typeof build>;
const Ctx = createContext<I18n>(build("ar"));

export function LangProvider({ children }: { children: ReactNode }) {
  const { lang } = splitPath(useLocation().pathname);
  const chosen = useStore().settings.country;
  /* The prerendered page shows rials; the visitor's country replaces them right after it wakes up. */
  const [country, setCountry] = useState(HOME);
  const [rates, setRates] = useState<Rates>({});
  const [ready, setReady] = useState(false);
  useEffect(() => { startTransition(() => { setCountry((findCountry(chosen) ?? detectCountry()).id); setReady(true); }); }, [chosen]);
  useEffect(() => { if (ready) delete document.documentElement.dataset.fx; }, [ready]);
  const floating = !currencies[findCountry(country)!.currency].fixed;
  useEffect(() => {
    if (!floating) return;
    const stop = new AbortController();
    fetch("/rates.json", { signal: stop.signal }).then((r) => (r.ok ? r.json() : null)).then((v) => { startTransition(() => setRates(readRates(v))); }).catch(() => { /* offline: built-in rates stay */ });
    return () => stop.abort();
  }, [floating]);
  const value = useMemo(() => build(lang, country, rates), [lang, country, rates]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
/** Current path without its language prefix. */
export function usePath() {
  const { pathname } = useLocation();
  return useMemo(() => splitPath(pathname).path.replace(/(.)\/$/, "$1"), [pathname]);
}
