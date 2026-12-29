import { convert, currencies, symbol, type CurrencyCode, type Rates } from "./currency";
import type { Lang } from "./i18n";

const locale = (lang: Lang) => (lang === "ar" ? "ar-OM-u-nu-arab-ca-gregory" : "en-GB");

export const number = (value: number, lang: Lang, digits = 0) =>
  new Intl.NumberFormat(locale(lang), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);

const label = (text: string, code: CurrencyCode, lang: Lang) => (lang === "ar" ? `${text} ${symbol(code, lang)}` : `${symbol(code, lang)} ${text}`);
/** A catalogue price in rials, shown in the visitor's currency. */
export const money = (rials: number, lang: Lang, code: CurrencyCode = "OMR", rates?: Rates) =>
  label(new Intl.NumberFormat(locale(lang), { maximumFractionDigits: currencies[code].digits }).format(convert(rials, code, rates)), code, lang);
/** An amount someone typed in a currency of their own: shown as typed, never converted. */
export const amount = (value: number, lang: Lang, code: CurrencyCode) =>
  label(new Intl.NumberFormat(locale(lang), { maximumFractionDigits: 3 }).format(value), code, lang);

export const date = (value: string | number | Date, lang: Lang) =>
  new Intl.DateTimeFormat(locale(lang), { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Muscat" }).format(new Date(value));

/** "18:00" in the reader's numerals. */
export const time = (hhmm: string, lang: Lang) =>
  lang === "ar" ? hhmm.replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]!) : hhmm;

/** Arabic needs six plural forms; English needs two. "#" is the number. */
type Forms = { ar: [one: string, two: string, few: string, many: string, other: string]; en: [string, string] };
const nouns = {
  course: { ar: ["دورة واحدة", "دورتان", "# دورات", "# دورة", "# دورة"], en: ["# course", "# courses"] },
  title: { ar: ["عنوان واحد", "عنوانان", "# عناوين", "# عنوانًا", "# عنوان"], en: ["# title", "# titles"] },
  field: { ar: ["مجال واحد", "مجالان", "# مجالات", "# مجالًا", "# مجال"], en: ["# field", "# fields"] },
  expert: { ar: ["خبير واحد", "خبيران", "# خبراء", "# خبيرًا", "# خبير"], en: ["# expert", "# experts"] },
  result: { ar: ["نتيجة واحدة", "نتيجتان", "# نتائج", "# نتيجة", "# نتيجة"], en: ["# result", "# results"] },
  year: { ar: ["سنة خبرة", "سنتا خبرة", "# سنوات خبرة", "# سنة خبرة", "# سنة خبرة"], en: ["# year's experience", "# years' experience"] },
  minute: { ar: ["دقيقة واحدة", "دقيقتان", "# دقائق", "# دقيقة", "# دقيقة"], en: ["# min", "# min"] },
  review: { ar: ["تقييم واحد", "تقييمان", "# تقييمات", "# تقييمًا", "# تقييم"], en: ["# review", "# reviews"] },
  lesson: { ar: ["درس واحد", "درسان", "# دروس", "# درسًا", "# درس"], en: ["# lesson", "# lessons"] },
  seat: { ar: ["مقعد واحد", "مقعدان", "# مقاعد", "# مقعدًا", "# مقعد"], en: ["# seat", "# seats"] },
  item: { ar: ["عنصر واحد", "عنصران", "# عناصر", "# عنصرًا", "# عنصر"], en: ["# item", "# items"] },
  draft: { ar: ["مسودة واحدة", "مسودتان", "# مسودات", "# مسودة", "# مسودة"], en: ["# draft", "# drafts"] },
} satisfies Record<string, Forms>;
export type Noun = keyof typeof nouns;

const rules = { ar: new Intl.PluralRules("ar"), en: new Intl.PluralRules("en") };
export function count(noun: Noun, value: number, lang: Lang) {
  const category = rules[lang].select(value);
  const forms = nouns[noun];
  let form: string;
  if (lang === "en") form = forms.en[category === "one" ? 0 : 1];
  else form = { zero: forms.ar[4], one: forms.ar[0], two: forms.ar[1], few: forms.ar[2], many: forms.ar[3], other: forms.ar[4] }[category];
  return form.replace("#", number(value, lang));
}
export const minutes = (value: number, lang: Lang) => count("minute", value, lang);
