import { FieldTile } from "../../components/Tiles";
import { useMemo, useState } from "react";
import { CourseRow, ExpertCard, LiveRow, ProgrammeCard, RecordingCard } from "../../components/cards";
import { Icon } from "../../components/Icon";
import { SearchForm, useSearchText } from "../../components/site";
import { AtLaunch, Button, ButtonLink, Check, Empty, L, Modal, PageHead, Pagination, SectionHead, Select, Tabs } from "../../components/ui";
import { courses, experts, fieldOf, fields, fromPrice, isVerified, live, programmes, rating, recordings } from "../../data";
import { useQuery } from "../../lib/hooks";
import { useLang } from "../../lib/i18n";
import { searchCourses, searchExperts, searchLive, searchProgrammes, searchRecordings } from "../../lib/search";
import { Seo } from "../../lib/seo";

const PER_PAGE = 24;
const NoResults = ({ clear }: { clear: () => void }) => {
  const { t } = useLang();
  return <Empty title={t("لا توجد نتائج مطابقة", "No matching results")} action={<Button variant="secondary" onClick={clear}>{t("امسح البحث والتصفية", "Clear search and filters")}</Button>}>{t("جرّب كلمة أخرى بالعربية أو الإنجليزية، أو وسّع التصفية.", "Try another word in Arabic or English, or widen the filters.")}</Empty>;
};
function FieldSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { t, lang } = useLang();
  return <Select label={t("المجال", "Field")} value={value} onChange={(e) => onChange(e.target.value)}><option value="">{t("كل المجالات", "All fields")}</option>{fields.map((f) => <option key={f.id} value={f.id}>{f[lang]}</option>)}</Select>;
}

/* ---------- Explore ---------- */
type Kind = "courses" | "experts" | "live" | "recorded";
export function Explore() {
  const { t, lang, n, count } = useLang();
  const { get, set } = useQuery();
  const [q, setQ] = useSearchText();
  const found = useMemo(() => ({ courses: searchCourses(q), programmes: searchProgrammes(q), experts: searchExperts(q), live: searchLive(q), recorded: searchRecordings(q) }), [q]);
  const totals: Record<Kind, number> = { courses: found.courses.length + found.programmes.length, experts: found.experts.length, live: found.live.length, recorded: found.recorded.length };
  const kinds: Kind[] = ["courses", "experts", "live", "recorded"];
  const names: Record<Kind, string> = { courses: t("الدورات", "Courses"), experts: t("الخبراء", "Experts"), live: t("الجلسات", "Sessions"), recorded: t("المسجلة", "Recorded") };
  const asked = get("type") as Kind;
  const kind = kinds.includes(asked) ? asked : kinds.find((k) => totals[k] > 0) ?? "courses";
  return (
    <>
      <Seo title={t("استكشف", "Explore")} description={t("ابحث في الدورات والخبراء والجلسات والمحاضرات في مكان واحد.", "Search courses, experts, sessions, and lectures in one place.")} />
      <PageHead title={t("استكشف", "Explore")} trail={[{ label: t("استكشف", "Explore") }]}><SearchForm autoValue={q} onLive={setQ} /></PageHead>
      <div className="wrap page-body">
        {q.trim() ? (
          <Tabs label={t("نوع النتائج", "Result type")} value={kind} onChange={(k) => set({ type: k })} tabs={kinds.map((k) => ({ id: k, label: <>{names[k]} <span className="count">{n(totals[k])}</span></> }))}>
            {totals[kind] === 0 && <NoResults clear={() => set({ q: null, type: null })} />}
            {kind === "courses" && totals.courses > 0 && <>
              {found.programmes.length > 0 && <div className="grid-programmes compact">{found.programmes.map((p) => <ProgrammeCard key={p.id} programme={p} />)}</div>}
              <ul className="course-list">{found.courses.slice(0, 12).map((c) => <CourseRow key={c.id} course={c} />)}</ul>
              {found.courses.length > 12 && <ButtonLink to={`/courses?q=${encodeURIComponent(q)}`} variant="secondary" arrow>{t(`كل العناوين المطابقة (${n(found.courses.length)})`, `All matching titles (${found.courses.length})`)}</ButtonLink>}</>}
            {kind === "experts" && <div className="grid-experts">{found.experts.map((e) => <ExpertCard key={e.id} expert={e} />)}</div>}
            {kind === "live" && <ul className="live-list">{found.live.map((s) => <LiveRow key={s.id} session={s} />)}</ul>}
            {kind === "recorded" && <div className="grid-recordings">{found.recorded.map((r) => <RecordingCard key={r.id} recording={r} />)}</div>}
          </Tabs>
        ) : (
          <>
            <SectionHead title={t("تصفّح حسب المجال", "Browse by field")} />
            <ul className="field-tiles">{fields.map((f) => <li key={f.id}><L to={`/courses?field=${f.id}`}><FieldTile field={f.id} /><b>{f[lang]}</b><small>{count("title", f.count)}</small><Icon name="arrow" size={18} /></L></li>)}</ul>
            <SectionHead title={t("تصفّح حسب طريقة التعلم", "Browse by format")} />
            <ul className="format-list">
              <li><L to="/courses"><Icon name="book" size={26} /><span><b>{t("الدورات", "Courses")}</b><small>{t("دورات منظمة وكتالوج العناوين", "Structured courses and the title catalogue")}</small></span><Icon name="arrow" /></L></li>
              <li><L to="/live"><Icon name="live" size={26} /><span><b>{t("الجلسات المباشرة", "Live sessions")}</b><small>{t("تفاعل مع الخبير وقت الجلسة", "Interact with the expert in real time")}</small></span><Icon name="arrow" /></L></li>
              <li><L to="/recorded"><Icon name="play" size={26} /><span><b>{t("المحاضرات المسجلة", "Recorded lectures")}</b><small>{t("من ٤٠ إلى ٦٥ دقيقة", "40 to 65 minutes each")}</small></span><Icon name="arrow" /></L></li>
              <li><L to="/experts"><Icon name="user" size={26} /><span><b>{t("استشارة خبير", "Expert consultations")}</b><small>{t("جلسة فردية أو لفريقك", "One to one, or for your team")}</small></span><Icon name="arrow" /></L></li>
            </ul>
          </>
        )}
      </div>
    </>
  );
}

/* ---------- Courses ---------- */
export function Courses() {
  const { t, lang, count, pick } = useLang();
  const { get, set } = useQuery();
  const [q, setQ] = useSearchText();
  const [sheet, setSheet] = useState(false);
  const field = get("field"), sort = get("sort");
  const list = useMemo(() => {
    const base = (q ? searchCourses(q) : courses).filter((c) => !field || c.field === field);
    return sort === "az" ? base.slice().sort((a, b) => a[lang].localeCompare(b[lang], lang)) : base;
  }, [q, field, sort, lang]);
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(get("page"))) || 1));
  const clear = () => set({ q: null, field: null, sort: null, page: null });
  const active = field ? fieldOf(field) : null;
  const filters = <ul className="filter-fields"><li><button type="button" aria-pressed={!field} onClick={() => { set({ field: null, page: null }); setSheet(false); }}>{t("كل المجالات", "All fields")}<small>{courses.length.toLocaleString(lang === "ar" ? "ar-OM-u-nu-arab" : "en")}</small></button></li>
    {fields.map((f) => <li key={f.id}><button type="button" aria-pressed={field === f.id} onClick={() => { set({ field: f.id, page: null }); setSheet(false); }}>{f[lang]}<small>{f.count.toLocaleString(lang === "ar" ? "ar-OM-u-nu-arab" : "en")}</small></button></li>)}</ul>;
  return (
    <>
      <Seo title={active ? pick(active) : t("الدورات", "Courses")} description={t("٤٦٨ عنوان دورة في ١٣ مجالًا، بالعربية والإنجليزية.", "468 course titles in 13 fields, in Arabic and English.")} />
      <PageHead field={active?.id} title={active ? pick(active) : t("الدورات", "Courses")} lead={t("دورات منظمة جاهزة للاطلاع، وكتالوج عناوين يختار منه الخبراء ما يقدّمونه.", "Structured courses to look through, and a catalogue of titles experts choose from when they publish.")} trail={active ? [{ label: t("الدورات", "Courses"), to: "/courses" }, { label: pick(active) }] : [{ label: t("الدورات", "Courses") }]} />
      <div className="wrap page-body">
        {!q && !field && page === 1 && <section className="block"><SectionHead title={t("دورات منظمة", "Structured courses")} /><div className="grid-programmes compact">{programmes.map((p) => <ProgrammeCard key={p.id} programme={p} />)}</div></section>}
        <section className="catalogue" id="catalogue">
          <aside className="filters" aria-label={t("التصفية", "Filters")}><h2>{t("المجال", "Field")}</h2>{filters}</aside>
          <div>
            <div className="toolbar"><SearchForm autoValue={q} onLive={setQ} />
              <Button variant="secondary" icon="filter" className="filter-btn" onClick={() => setSheet(true)}>{active ? pick(active) : t("المجال", "Field")}</Button>
              <Select label={t("الترتيب", "Sort by")} value={sort} onChange={(e) => set({ sort: e.target.value || null, page: null })}><option value="">{q ? t("الأقرب لبحثك", "Best match") : t("ترتيب الكتالوج", "Catalogue order")}</option><option value="az">{t("أبجديًا", "Alphabetical")}</option></Select></div>
            <p className="result-count" role="status">{count("title", list.length)}{(q || field) && <button type="button" className="text-btn" onClick={clear}>{t("امسح الكل", "Clear all")}</button>}</p>
            {list.length ? <ul className="course-list">{list.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((c) => <CourseRow key={c.id} course={c} />)}</ul> : <NoResults clear={clear} />}
            <Pagination page={page} pages={pages} onPage={(p) => { set({ page: p === 1 ? null : String(p) }); document.getElementById("catalogue")?.scrollIntoView(); }} />
          </div>
        </section>
      </div>
      <Modal open={sheet} onClose={() => setSheet(false)} title={t("اختر مجالًا", "Choose a field")} side>{filters}</Modal>
    </>
  );
}

/* ---------- Experts ---------- */
export function Experts() {
  const { t, count } = useLang();
  const { get, set } = useQuery();
  const [q, setQ] = useSearchText();
  const field = get("field"), sort = get("sort"), verified = get("verified") === "1", available = get("available") === "1";
  const list = useMemo(() => {
    const base = (q ? searchExperts(q) : experts).filter((e) => (!field || e.field === field) && (!verified || isVerified(e)) && (!available || e.available));
    const by = { rating: (a: typeof base[0], b: typeof base[0]) => rating(b) - rating(a), price: (a: typeof base[0], b: typeof base[0]) => fromPrice(a) - fromPrice(b), years: (a: typeof base[0], b: typeof base[0]) => b.years - a.years }[sort];
    return by ? base.slice().sort(by) : base;
  }, [q, field, sort, verified, available]);
  return (
    <>
      <Seo title={t("الخبراء", "Experts")} description={t("ملفات خبراء تجريبية بشارات منفصلة للهوية والمؤهل والخبرة.", "Demo expert profiles with separate badges for identity, qualification, and experience.")} />
      <PageHead title={t("الخبراء", "Experts")} lead={t("كل شارة تُمنح وحدها بعد التحقق منها. الملفات هنا تجريبية وليست لأشخاص حقيقيين.", "Each badge is granted on its own after a check. The profiles here are demo examples, not real people.")} trail={[{ label: t("الخبراء", "Experts") }]} />
      <div className="wrap page-body">
        <div className="toolbar toolbar-experts"><SearchForm autoValue={q} onLive={setQ} /><FieldSelect value={field} onChange={(v) => set({ field: v || null })} />
          <Select label={t("الترتيب", "Sort by")} value={sort} onChange={(e) => set({ sort: e.target.value || null })}><option value="">{t("الافتراضي", "Default")}</option><option value="rating">{t("الأعلى تقييمًا", "Highest rated")}</option><option value="price">{t("الأقل سعرًا", "Lowest price")}</option><option value="years">{t("الأكثر خبرة", "Most experienced")}</option></Select></div>
        <div className="toggles"><Check label={t("توثيق كامل", "Fully verified")} checked={verified} onChange={(e) => set({ verified: e.target.checked ? "1" : null })} /><Check label={t("متاح للحجز", "Available to book")} checked={available} onChange={(e) => set({ available: e.target.checked ? "1" : null })} /></div>
        <p className="result-count" role="status">{count("expert", list.length)}</p>
        {list.length ? <div className="grid-experts">{list.map((e) => <ExpertCard key={e.id} expert={e} />)}</div> : <NoResults clear={() => set({ q: null, field: null, verified: null, available: null, sort: null })} />}
      </div>
    </>
  );
}

/* ---------- Live and recorded ---------- */
export function Live() {
  const { t } = useLang();
  const list = live.slice().sort((a, b) => a.time.localeCompare(b.time));
  return (
    <>
      <Seo title={t("الجلسات المباشرة", "Live sessions")} description={t("محاضرات وجلسات تفاعلية مباشرة بتوقيت مسقط.", "Interactive live lectures and sessions, in Muscat time.")} />
      <PageHead title={t("الجلسات المباشرة", "Live sessions")} lead={t("محاضرات تفاعلية بمقاعد محددة. الموعد بتوقيت مسقط، ويظهر بتوقيتك إن اختلف.", "Interactive lectures with limited seats. Times are Muscat time, and yours is shown too if it differs.")} trail={[{ label: t("الجلسات المباشرة", "Live sessions") }]} />
      <div className="wrap page-body"><ul className="live-list">{list.map((s) => <LiveRow key={s.id} session={s} summary />)}</ul>
        <AtLaunch why={t("تُعلن التواريخ وتُفتح المقاعد عند الإطلاق. احفظ ما يهمك لتجده في مساحتك.", "Dates are announced and seats open at launch. Save the sessions you want and find them in your workspace.")}>{t("حجز المقاعد", "Seat booking")}</AtLaunch></div>
    </>
  );
}
export function Recorded() {
  const { t, count } = useLang();
  const { get, set } = useQuery();
  const field = get("field"), sort = get("sort");
  const list = recordings.filter((r) => !field || r.field === field).sort((a, b) => (sort === "short" ? a.minutes - b.minutes : sort === "price" ? a.price - b.price : 0));
  const used = fields.filter((f) => recordings.some((r) => r.field === f.id));
  const { lang } = useLang();
  return (
    <>
      <Seo title={t("المحاضرات المسجلة", "Recorded lectures")} description={t("محاضرات مسجلة قصيرة تشاهدها في وقتك.", "Short recorded lectures to watch in your own time.")} />
      <PageHead title={t("المحاضرات المسجلة", "Recorded lectures")} lead={t("موضوع واحد في كل محاضرة، تشاهده في وقتك.", "One topic per lecture, watched in your own time.")} trail={[{ label: t("المحاضرات المسجلة", "Recorded lectures") }]} />
      <div className="wrap page-body">
        <div className="toolbar toolbar-short"><Select label={t("المجال", "Field")} value={field} onChange={(e) => set({ field: e.target.value || null })}><option value="">{t("كل المجالات", "All fields")}</option>{used.map((f) => <option key={f.id} value={f.id}>{f[lang]}</option>)}</Select>
          <Select label={t("الترتيب", "Sort by")} value={sort} onChange={(e) => set({ sort: e.target.value || null })}><option value="">{t("الافتراضي", "Default")}</option><option value="short">{t("الأقصر أولًا", "Shortest first")}</option><option value="price">{t("الأقل سعرًا", "Lowest price")}</option></Select></div>
        <p className="result-count" role="status">{count("result", list.length)}</p>
        {list.length ? <div className="grid-recordings">{list.map((r) => <RecordingCard key={r.id} recording={r} />)}</div> : <NoResults clear={() => set({ field: null, sort: null })} />}
        <AtLaunch why={t("هذه أمثلة لشكل المكتبة، ولا يوجد ملف فيديو خلفها بعد.", "These are examples of how the library will look. There is no video behind them yet.")}>{t("المشاهدة والشراء", "Watching and buying")}</AtLaunch></div>
    </>
  );
}
