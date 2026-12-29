import { FieldTile, TileStrip } from "./Tiles";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { courses, fieldOf, fields } from "../data";
import { useDismiss, useQuery } from "../lib/hooks";
import { useLang, usePath, withLang } from "../lib/i18n";
import { searchConsultations, searchCourses, searchLive, searchProgrammes, searchRecordings } from "../lib/search";
import { countries, currencies, detectCountry, findCountry } from "../lib/currency";
import { actions, getState, useStore } from "../lib/store";
import { Icon, type IconName } from "./Icon";
import { toast } from "./toast";
import { ButtonLink, L, Modal, NL } from "./ui";

export function Brand({ light = false }: { light?: boolean }) {
  return <L to="/" className={light ? "brand brand-light" : "brand"} aria-label="NUBRA نُبرا"><img src="/logo-144.png" alt="" width="44" height="44" /><b>NUBRA</b><span lang="ar">نُبرا</span></L>;
}
export function LangSwitch() {
  const { lang, other } = useLang();
  const path = usePath();
  const { search } = useLocation();
  const navigate = useNavigate();
  const to = withLang(other, path) + search;
  return (
    <a className="lang-switch" href={to} lang={other} hrefLang={other} onClick={(e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      navigate(to, { preventScrollReset: true, state: { keepScroll: true } });
    }}><Icon name="globe" size={18} /><span>{lang === "ar" ? "English" : "العربية"}</span></a>
  );
}
/** Country chooser. A native select, so it works with every keyboard, reader, and phone. */
export function CountrySwitch({ full = false }: { full?: boolean }) {
  const { t, lang, country, currency, currencySign } = useLang();
  const { settings } = useStore();
  const change = (id: string) => {
    actions.saveSettings({ ...getState().settings, country: id });
    const c = findCountry(id) ?? detectCountry();
    toast(t(`الأسعار الآن: ${currencies[c.currency].ar}.`, `Prices now in: ${currencies[c.currency].en}.`));
  };
  return (
    <span className={full ? "country country-full" : "country"}>
      <span aria-hidden="true">{full && <>{findCountry(country)![lang]} · </>}{currencySign}<Icon name="down" size={14} /></span>
      <select aria-label={t("الدولة والعملة", "Country and currency")} value={settings.country && findCountry(settings.country) ? settings.country : ""} onChange={(e) => change(e.target.value)}>
        <option value="">{t(`تلقائي حسب جهازك (${currencies[currency].ar})`, `Automatic, from your device (${currency})`)}</option>
        {countries.map((c) => <option key={c.id} value={c.id}>{t(`${c.ar} · ${currencies[c.currency].ar}`, `${c.en} · ${c.currency}`)}</option>)}
      </select>
    </span>
  );
}

/* ---------- search ---------- */
type Hit = { to: string; title: string; sub: string; icon: IconName };
export function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, lang, pick, n } = useLang();
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [active, setActive] = useState(0);
  const query = useDeferredValue(text);
  const listId = useId();
  const box = useRef<HTMLUListElement>(null);
  const { hits, total } = useMemo(() => {
    if (!query.trim()) return { hits: fields.slice().sort((a, b) => b.count - a.count).slice(0, 5).map((f): Hit => ({ to: `/courses?field=${f.id}`, title: f[lang], sub: t(`${n(f.count)} عنوانًا في الكتالوج`, `${f.count} titles in the catalogue`), icon: "grid" })), total: 0 };
    const ex = searchConsultations(query).slice(0, 3).map((c): Hit => ({ to: `/experts/${c.id}`, title: pick(c.title), sub: t("استشارات ومحاضرات", "Consultations and lectures"), icon: "user" }));
    const pr = searchProgrammes(query).slice(0, 2).map((p): Hit => ({ to: `/courses/${p.id}`, title: pick(p.title), sub: t("دورة منظمة", "Structured course"), icon: "book" }));
    const lv = searchLive(query).slice(0, 2).map((s): Hit => ({ to: "/live", title: pick(s.title), sub: t("جلسة مباشرة", "Live session"), icon: "live" }));
    const rc = searchRecordings(query).slice(0, 2).map((s): Hit => ({ to: "/recorded", title: pick(s.title), sub: t("محاضرة مسجلة", "Recorded lecture"), icon: "play" }));
    const all = searchCourses(query);
    const cs = all.slice(0, 5).map((c): Hit => ({ to: `/courses/${c.id}`, title: c[lang], sub: pick(fieldOf(c.field)), icon: "book" }));
    return { hits: [...ex, ...pr, ...cs, ...lv, ...rc], total: all.length };
  }, [query, lang, pick, t, n]);
  useEffect(() => { setActive(0); }, [query]);
  useEffect(() => { if (!open) setText(""); }, [open]);
  useEffect(() => { box.current?.children[active]?.scrollIntoView({ block: "nearest" }); }, [active]);
  const go = (to: string) => { onClose(); navigate(withLang(lang, to)); };
  const all = `/explore?q=${encodeURIComponent(text.trim())}`;
  return (
    <Modal open={open} onClose={onClose} title={t("البحث في نُبرا", "Search NUBRA")} bare>
      <div className="palette">
        <div className="palette-input"><Icon name="search" />
          <input autoFocus type="search" value={text} onChange={(e) => setText(e.target.value)} role="combobox" aria-expanded="true" aria-controls={listId} aria-autocomplete="list" aria-activedescendant={hits.length ? `${listId}-${active}` : undefined}
            aria-label={t("ابحث عن دورة أو استشارة", "Search courses and consultations")} placeholder={t("دورة، استشارة، أو تخصص", "A course, consultation, or field")}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(hits.length - 1, a + 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
              if (e.key === "Enter") { e.preventDefault(); const h = hits[active]; if (h) go(h.to); else if (text.trim()) go(all); }
            }} />
          <button type="button" className="icon-btn" onClick={onClose} aria-label={t("إغلاق", "Close")}><Icon name="close" /></button></div>
        {!query.trim() && <p className="palette-note">{t("أوسع المجالات في الكتالوج", "Largest fields in the catalogue")}</p>}
        <ul id={listId} role="listbox" aria-label={t("النتائج", "Results")} ref={box}>
          {hits.map((h, i) => <li key={h.to + h.title} id={`${listId}-${i}`} role="option" aria-selected={i === active} onPointerMove={() => setActive(i)} onClick={() => go(h.to)}><Icon name={h.icon} /><span><b>{h.title}</b><small>{h.sub}</small></span></li>)}
        </ul>
        {query.trim() && !hits.length && <p className="palette-note" role="status">{t("لا نتائج. جرّب كلمة أخرى بالعربية أو الإنجليزية.", "No results. Try another word in Arabic or English.")}</p>}
        {query.trim() && hits.length > 0 && <button type="button" className="palette-all" onClick={() => go(all)}>{t(`كل النتائج (${n(total)} في الكتالوج)`, `All results (${total} in the catalogue)`)}<Icon name="arrow" size={18} /></button>}
      </div>
    </Modal>
  );
}
/** Search form used in the hero and on discovery pages. Submitting goes to Explore. */
export function SearchForm({ to = "/explore", autoValue = "", onLive }: { to?: string; autoValue?: string; onLive?: (q: string) => void }) {
  const { t, lang } = useLang();
  const navigate = useNavigate();
  const [text, setText] = useState(autoValue);
  const input = useRef<HTMLInputElement>(null);
  const early = useRef(true);
  useEffect(() => {
    /* Keep anything typed before the scripts finished loading. */
    const typed = early.current ? input.current?.value : "";
    early.current = false;
    setText(autoValue || typed || "");
  }, [autoValue]);
  return (
    <form className="search-form" role="search" action={withLang(lang, to)} onSubmit={(e) => { e.preventDefault(); if (!onLive) navigate(withLang(lang, `${to}?q=${encodeURIComponent((input.current?.value ?? text).trim())}`)); }}>
      <Icon name="search" />
      <input ref={input} name="q" type="search" value={text} aria-label={t("ابحث عن دورة أو استشارة", "Search courses and consultations")} placeholder={t("دورة أو استشارة أو مجال", "Course, consultation, or field")} onChange={(e) => { setText(e.target.value); onLive?.(e.target.value); }} />
      {!onLive && <button className="btn btn-primary btn-md">{t("ابحث", "Search")}</button>}
    </form>
  );
}
export function useSearchText() {
  const { get, set } = useQuery();
  return [get("q"), (q: string) => set({ q: q.trimStart() || null, page: null })] as const;
}

/* ---------- header ---------- */
const formats = [
  { to: "/courses", icon: "book", ar: "الدورات", en: "Courses", subAr: "الكتالوج والدورات المنظمة", subEn: "Catalogue and structured courses" },
  { to: "/live", icon: "live", ar: "الجلسات المباشرة", en: "Live sessions", subAr: "محاضرات تفاعلية بتوقيت مسقط", subEn: "Interactive lectures, Muscat time" },
  { to: "/recorded", icon: "play", ar: "المحاضرات المسجلة", en: "Recorded lectures", subAr: "شاهد في وقتك", subEn: "Watch in your own time" },
  { to: "/experts", icon: "user", ar: "الاستشارات", en: "Consultations", subAr: "جلسة خاصة لك أو لفريقك", subEn: "A private session for you or your team" },
] as const;
function MegaMenu() {
  const { t, lang, n } = useLang();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const { pathname, search } = useLocation();
  const id = useId();
  useDismiss(ref, open, () => { setOpen(false); if (ref.current?.contains(document.activeElement)) button.current?.focus(); });
  useEffect(() => { setOpen(false); }, [pathname, search]);
  return (
    <div className="mega" ref={ref} onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <button ref={button} type="button" className="nav-link" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{t("استكشف", "Explore")}<Icon name="down" size={16} /></button>
      <AnimatePresence>
        {open && (
          <m.div id={id} className="mega-panel" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}>
            <div className="mega-in">
              <div className="mega-formats"><p className="mega-title">{t("طريقة التعلم", "Ways to learn")}</p>
                {formats.map((f) => <L key={f.to} to={f.to}><Icon name={f.icon} /><span><b>{t(f.ar, f.en)}</b><small>{t(f.subAr, f.subEn)}</small></span></L>)}</div>
              <div><p className="mega-title">{t("المجالات", "Fields")}</p>
                <ul className="mega-fields">{fields.map((f) => <li key={f.id}><L to={`/courses?field=${f.id}`}><FieldTile field={f.id} /><span>{f[lang]}</span><small>{n(f.count)}</small></L></li>)}</ul></div>
            </div>
            <L to="/explore" className="mega-all">{t("استكشف كل شيء في مكان واحد", "Explore everything in one place")}<Icon name="arrow" size={18} /></L>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
const mainNav = [["/courses", "الدورات", "Courses"], ["/experts", "الاستشارات", "Consultations"], ["/live", "الجلسات", "Sessions"], ["/organisations", "للمؤسسات", "Organisations"], ["/about", "عن نُبرا", "About"]] as const;

function MenuDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useLang();
  const { pathname } = useLocation();
  const first = useRef(pathname);
  useEffect(() => { if (first.current !== pathname) { first.current = pathname; onClose(); } }, [pathname, onClose]);
  const group = (title: string, items: (readonly [string, string, string])[]) => <div><p className="mega-title">{title}</p>{items.map(([to, ar, en]) => <NL key={to} to={to} end>{t(ar, en)}</NL>)}</div>;
  return (
    <Modal open={open} onClose={onClose} title={t("القائمة", "Menu")} side>
      <nav className="drawer-nav" aria-label={t("القائمة", "Menu")}>
        {group(t("تعلّم", "Learn"), [["/explore", "استكشف", "Explore"], ["/courses", "الدورات", "Courses"], ["/experts", "الاستشارات", "Consultations"], ["/live", "الجلسات المباشرة", "Live sessions"], ["/recorded", "المحاضرات المسجلة", "Recorded lectures"]])}
        {group(t("مساحات العمل", "Workspaces"), [["/learn", "تعلّمي", "My learning"], ["/studio", "استوديو الخبير", "Expert studio"], ["/organisations", "للمؤسسات", "For organisations"]])}
        {group(t("نُبرا", "NUBRA"), [["/about", "عن نُبرا", "About"], ["/trust", "الثقة والحماية", "Trust & safety"], ["/faq", "الأسئلة الشائعة", "FAQ"], ["/contact", "تواصل معنا", "Contact"]])}
        <CountrySwitch full /><LangSwitch />
      </nav>
    </Modal>
  );
}
export function Header() {
  const { t } = useLang();
  const [search, setSearch] = useState(false);
  const [menu, setMenu] = useState(false);
  const [closeMenu] = useState(() => () => setMenu(false));
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setSearch(true); } };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, []);
  return (
    <>
      <header className="site-header"><div className="wrap">
        <Brand />
        <nav className="main-nav" aria-label={t("التنقل الرئيسي", "Main")}>
          <MegaMenu />
          {mainNav.map(([to, ar, en]) => <NL key={to} to={to} className="nav-link">{({ isActive }) => <>{t(ar, en)}{isActive && <m.span className="nav-line" layoutId="nav-line" transition={{ type: "tween", duration: 0.32, ease: [0.22, 1, 0.36, 1] }} />}</>}</NL>)}
        </nav>
        <div className="header-tools">
          <button type="button" className="icon-btn" onClick={() => setSearch(true)} aria-label={t("بحث", "Search")} aria-keyshortcuts="Control+K Meta+K"><Icon name="search" /></button>
          <CountrySwitch /><LangSwitch />
          <ButtonLink to="/workspace" size="sm" className="header-cta">{t("مساحتي", "My workspace")}</ButtonLink>
          <button type="button" className="icon-btn menu-btn" onClick={() => setMenu(true)} aria-label={t("القائمة", "Menu")}><Icon name="menu" /></button>
        </div>
      </div></header>
      <SearchPalette open={search} onClose={() => setSearch(false)} />
      <MenuDrawer open={menu} onClose={closeMenu} />
      <nav className="bottom-nav" aria-label={t("تنقل سريع", "Quick navigation")}>
        <NL to="/" end><Icon name="home" />{t("الرئيسية", "Home")}</NL>
        <NL to="/explore"><Icon name="grid" />{t("استكشف", "Explore")}</NL>
        <button type="button" onClick={() => setSearch(true)}><Icon name="search" />{t("بحث", "Search")}</button>
        <NL to="/learn"><Icon name="book" />{t("تعلّمي", "Learning")}</NL>
        <button type="button" onClick={() => setMenu(true)}><Icon name="menu" />{t("المزيد", "More")}</button>
      </nav>
    </>
  );
}
export function Footer() {
  const { t, n, currency } = useLang();
  const col = (title: string, items: (readonly [string, string, string])[]) => <nav aria-label={title}><h2>{title}</h2><ul>{items.map(([to, ar, en]) => <li key={to}><L to={to}>{t(ar, en)}</L></li>)}</ul></nav>;
  return (
    <footer className="site-footer"><TileStrip /><div className="wrap">
      <div className="footer-top">
        <div><Brand light /><p className="footer-line">{t("للخبرةِ صوتٌ يُسمَع", "Where Expertise Finds Its Voice")}</p><p>{t("منصة خبرة أكاديمية ومهنية، عُمان أولًا.", "An academic and professional expertise platform, Oman first.")}</p></div>
        {col(t("استكشف", "Explore"), [["/courses", `الدورات (${n(courses.length)})`, `Courses (${courses.length})`], ["/experts", "الاستشارات", "Consultations"], ["/live", "الجلسات المباشرة", "Live sessions"], ["/recorded", "المحاضرات المسجلة", "Recorded lectures"]])}
        {col(t("مساحات العمل", "Workspaces"), [["/learn", "تعلّمي", "My learning"], ["/studio", "استوديو الخبير", "Expert studio"], ["/studio/verification", "التحقق الأكاديمي", "Academic verification"], ["/organisations", "للمؤسسات", "For organisations"]])}
        {col(t("نُبرا", "NUBRA"), [["/about", "عن نُبرا", "About"], ["/trust", "الثقة والحماية", "Trust & safety"], ["/faq", "الأسئلة الشائعة", "FAQ"], ["/contact", "تواصل معنا", "Contact"]])}
      </div>
      <p className="footer-money"><CountrySwitch full />{currency !== "OMR" && <span>{t("محوّلة من الريال العُماني بسعر صرف تقريبي.", "Converted from Omani rials at an approximate rate.")} <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener">Rates By Exchange Rate API</a></span>}</p>
      <div className="footer-end"><p>NUBRA نُبرا، {t("مسقط، سلطنة عُمان", "Muscat, Sultanate of Oman")}</p><a href="https://www.instagram.com/nubra.intl" rel="noopener" target="_blank" dir="ltr">Instagram @nubra.intl</a></div>
    </div></footer>
  );
}
