import data from "../data/countries.json";
import type { Lang, Tx } from "./i18n";

export type CurrencyCode = keyof typeof data.currencies;
export type Currency = { rate: number; fixed: boolean; digits: number; symbol: string } & Tx;
export type Country = { id: string; currency: CurrencyCode; zones: string[] } & Tx;
export type Rates = Partial<Record<CurrencyCode, number>>;

/** Catalogue prices are set in Omani rials. Everything a visitor sees is converted from there. */
export const BASE: CurrencyCode = "OMR";
export const HOME = "OM";
export const currencies = data.currencies as Record<CurrencyCode, Currency>;
export const countries = data.countries as Country[];
const isCode = (code: string | undefined): code is CurrencyCode => code !== undefined && Object.hasOwn(currencies, code);
/** Amounts saved before currencies existed were in rials. */
export const codeOf = (code?: string): CurrencyCode => (isCode(code) ? code : BASE);
export const findCountry = (id: string) => countries.find((c) => c.id === id);

/** The device's time zone names the country without asking for a location or sending anything anywhere. */
export function detectCountry(zone = Intl.DateTimeFormat().resolvedOptions().timeZone, language = navigator.language): Country {
  const byZone = countries.find((c) => c.zones.includes(zone));
  if (byZone) return byZone;
  const region = !zone || /^(UTC|Etc\/)/.test(zone) ? language.split("-").at(-1)!.toUpperCase() : "";
  return findCountry(region) ?? findCountry("XX")!;
}
export const convert = (rials: number, code: CurrencyCode, rates: Rates = {}) => rials * (rates[code] ?? currencies[code].rate);

/** Keeps the built-in rate for pegged currencies and for anything missing or absurd in the daily file. */
export function readRates(value: unknown): Rates {
  const rates = (value as { rates?: Record<string, unknown> } | null)?.rates ?? {};
  const out: Rates = {};
  for (const [code, c] of Object.entries(currencies)) {
    const r = rates[code];
    if (!c.fixed && typeof r === "number" && r > c.rate / 5 && r < c.rate * 5) out[code as CurrencyCode] = r;
  }
  return out;
}
export const symbol = (code: CurrencyCode, lang: Lang) => (lang === "ar" ? currencies[code].symbol : code);
