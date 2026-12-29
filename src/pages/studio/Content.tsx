import { isOpen } from "./Work";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { Icon } from "../../components/Icon";
import { toast } from "../../components/toast";
import { ActivityList, Panel, Stat, WsPage } from "../../components/workspace";
import { AtLaunch, Button, ButtonLink, Check, DemoTag, Empty, Input, L, Progress, Select, Textarea } from "../../components/ui";
import { fieldOf, fields, findCourse, live, programmes, recordings } from "../../data";
import { useQuery } from "../../lib/hooks";
import { useLang, withLang } from "../../lib/i18n";
import { actions, getState, newId, useStore, type CourseDraft } from "../../lib/store";
import { profileSteps } from "./Profile";

export function Overview() {
  const { t, n } = useLang();
  const s = useStore();
  const steps = profileSteps(s.profile);
  const done = steps.filter((x) => x.done).length;
  const drafts = s.courseDrafts.length + s.sessionDrafts.length + Object.keys(s.offers).length;
  return (
    <WsPage title={t("نظرة عامة", "Overview")} lead={t("جهّز ملفك ومحتواك الآن لتكون مستعدًا يوم الإطلاق.", "Prepare your profile and content now, ready for launch day.")} action={<ButtonLink to="/studio/courses/new" icon="plus">{t("أنشئ دورة", "Create a course")}</ButtonLink>}>
      <dl className="stats"><Stat label={t("خطوات الملف المكتملة", "Profile steps complete")} value={t(`${n(done)} من ${n(steps.length)}`, `${done} of ${steps.length}`)} /><Stat label={t("مسودات", "Drafts")} value={n(drafts)} /><Stat label={t("فرص مفتوحة", "Open opportunities")} value={<>{n(isOpen() ? 1 : 0)} <DemoTag /></>} /><Stat label={t("مبالغ محجوزة", "Amount held")} value="—" note={t("لا توجد مدفوعات في نسخة العرض", "No payments in the showcase")} /></dl>
      <div className="ws-grid">
        <Panel title={t("جاهزيتك للإطلاق", "Your launch readiness")} className="wide"><Progress value={(done / steps.length) * 100} label={t("اكتمال الملف", "Profile completion")} /><ul className="checklist">{steps.map((x) => <li key={x.to + x.label.en} className={x.done ? "met" : ""}><Icon name={x.done ? "check" : "minus"} size={18} /><L to={x.to}>{t(x.label.ar, x.label.en)}</L></li>)}</ul></Panel>
        <Panel title={t("أكمل ما بدأته", "Finish what you started")} action={<L to="/studio/courses">{t("الكل", "All")}</L>}>{s.courseDrafts.length ? <DraftList items={s.courseDrafts.slice(0, 3)} /> : <p className="dim">{t("لا توجد مسودات. ابدأ بدورتك الأولى.", "No drafts yet. Start with your first course.")}</p>}</Panel>
        <Panel title={t("آخر نشاط", "Recent activity")} action={<L to="/studio/notifications">{t("الكل", "All")}</L>}><ActivityList area="studio" /></Panel>
      </div>
    </WsPage>
  );
}
function DraftList({ items }: { items: CourseDraft[] }) {
  const { t, lang, date } = useLang();
  return <ul className="drafts">{items.map((d) => { const title = (lang === "ar" ? d.titleAr || d.titleEn : d.titleEn || d.titleAr) || t("بلا عنوان", "Untitled"); return <li key={d.id}><div><b><L to={`/studio/courses/new?draft=${d.id}`}>{title}</L></b><small className="dim">{d.field ? fieldOf(d.field)[lang] : t("بلا مجال", "No field")} · {date(d.updated)}</small></div><span className="row"><ButtonLink to={`/studio/courses/new?draft=${d.id}`} size="sm" variant="secondary">{t("تابع", "Continue")}</ButtonLink><Button size="sm" variant="quiet" icon="trash" aria-label={`${t("احذف", "Delete")}: ${title}`} onClick={() => actions.deleteCourseDraft(d.id)}>{t("احذف", "Delete")}</Button></span></li>; })}</ul>;
}
export function MyContent() {
  const { t, pick, money, minutes } = useLang();
  const s = useStore();
  const demo = [{ x: programmes[0]!, kind: t("دورة منظمة", "Structured course") }, { x: recordings[0]!, kind: t("محاضرة مسجلة", "Recorded lecture") }];
  return (
    <WsPage title={t("دوراتي ومحاضراتي", "Published courses")} lead={t("المنشور والمسودات في مكان واحد.", "Published content and drafts in one place.")} action={<ButtonLink to="/studio/courses/new" icon="plus">{t("أنشئ دورة", "Create a course")}</ButtonLink>}>
      <Panel title={t("مسوداتي", "My drafts")}>{s.courseDrafts.length ? <DraftList items={s.courseDrafts} /> : <Empty icon="bookPlus" title={t("لا توجد مسودات", "No drafts")} action={<ButtonLink to="/studio/courses/new">{t("أنشئ دورتك الأولى", "Create your first course")}</ButtonLink>} />}</Panel>
      <Panel title={<>{t("مثال لمحتوى منشور", "Example of published content")} <DemoTag /></>}><div className="table-wrap"><table><thead><tr><th scope="col">{t("العنوان", "Title")}</th><th scope="col">{t("النوع", "Type")}</th><th scope="col">{t("المدة", "Length")}</th><th scope="col">{t("السعر", "Price")}</th><th scope="col">{t("الحالة", "Status")}</th></tr></thead><tbody>{demo.map(({ x, kind }) => <tr key={x.id}><th scope="row">{pick(x.title)}</th><td data-label={t("النوع", "Type")}>{kind}</td><td data-label={t("المدة", "Length")}>{minutes(x.minutes)}</td><td data-label={t("السعر", "Price")}>{money(x.price)}</td><td data-label={t("الحالة", "Status")}><span className="tag tag-green">{t("منشورة", "Published")}</span></td></tr>)}</tbody></table></div></Panel>
    </WsPage>
  );
}

const blank = (): CourseDraft => ({ id: newId(), titleAr: "", titleEn: "", field: "", summary: "", objectives: "", price: "", group: false, kitProvided: "", kitBring: "", updated: Date.now() });
type Errors = Partial<Record<keyof CourseDraft, string>>;
export function CreateCourse() {
  const { t, lang, n, money } = useLang();
  const { get } = useQuery();
  const navigate = useNavigate();
  const [d, setD] = useState<CourseDraft>(() => {
    const saved = getState().courseDrafts.find((x) => x.id === get("draft"));
    if (saved) return { ...blank(), ...saved };
    const c = findCourse(get("title"));
    return c ? { ...blank(), titleAr: c.ar, titleEn: c.en, field: c.field } : blank();
  });
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [dirty, setDirty] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const set = (k: keyof CourseDraft) => (e: { target: { value: string } }) => { setD((s) => ({ ...s, [k]: e.target.value })); setDirty(true); };
  const names = [t("العنوان والمجال", "Title and field"), t("الوصف والأهداف", "Description and objectives"), t("السعر والمجموعات", "Price and groups"), t("الحقيبة التدريبية", "Training package"), t("المراجعة", "Review")];
  const check = (i: number): Errors => {
    const e: Errors = {};
    if (i === 0) { if (d.titleAr.trim().length < 3) e.titleAr = t("اكتب العنوان بالعربية.", "Enter the Arabic title."); if (d.titleEn.trim().length < 3) e.titleEn = t("اكتب العنوان بالإنجليزية.", "Enter the English title."); if (!d.field) e.field = t("اختر المجال.", "Choose a field."); }
    if (i === 1 && d.summary.trim().length < 20) e.summary = t("اكتب وصفًا من ٢٠ حرفًا على الأقل.", "Write a description of at least 20 characters.");
    if (i === 2 && !(Number(d.price) > 0)) e.price = t("اكتب سعرًا أكبر من صفر.", "Enter a price above zero.");
    return e;
  };
  const save = () => { const draft = { ...d, updated: Date.now() }; const ok = actions.saveCourseDraft(draft); setD(draft); setDirty(false); return ok; };
  const show = (i: number) => { setStep(i); setErrors({}); requestAnimationFrame(() => heading.current?.focus()); };
  const next = () => {
    const e = check(step);
    setErrors(e);
    if (Object.keys(e).length) { requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()); return; }
    save(); show(step + 1);
  };
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);
  const missing = [0, 1, 2].filter((i) => Object.keys(check(i)).length);
  return (
    <WsPage title={d.titleAr || d.titleEn ? (lang === "ar" ? d.titleAr || d.titleEn : d.titleEn || d.titleAr) : t("إنشاء دورة", "Create a course")} parent={{ label: t("دوراتي", "My courses"), to: "/studio/courses" }} lead={dirty ? t("تغييرات غير محفوظة.", "Unsaved changes.") : t("تُحفظ المسودة مع كل خطوة.", "The draft is saved at each step.")}
      action={<Button variant="secondary" onClick={() => toast(save() ? t("حُفظت المسودة في هذا المتصفح.", "Draft saved in this browser.") : t("تعذّر الحفظ. التخزين محجوب في متصفحك.", "Could not save. Storage is blocked in your browser."))}>{t("احفظ المسودة", "Save draft")}</Button>}>
      <div className="wizard">
        <ol className="steps">{names.map((name, i) => <li key={i} className={i < step ? "done" : ""}><button type="button" aria-current={i === step ? "step" : undefined} onClick={() => show(i)}><span className="step-no">{i < step ? <Icon name="check" size={16} /> : n(i + 1)}</span>{name}</button></li>)}</ol>
        <form ref={form} className="form panel" noValidate onSubmit={(e) => { e.preventDefault(); if (step < 4) next(); }}>
          <h2 ref={heading} tabIndex={-1}>{names[step]}</h2>
          {step === 0 && <><Input label={t("العنوان بالعربية", "Title in Arabic")} dir="rtl" lang="ar" value={d.titleAr} error={errors.titleAr} onChange={set("titleAr")} /><Input label={t("العنوان بالإنجليزية", "Title in English")} dir="ltr" lang="en" value={d.titleEn} error={errors.titleEn} onChange={set("titleEn")} /><Select label={t("المجال", "Field")} value={d.field} error={errors.field} onChange={set("field")}><option value="">{t("اختر", "Choose")}</option>{fields.map((f) => <option key={f.id} value={f.id}>{f[lang]}</option>)}</Select></>}
          {step === 1 && <><Textarea label={t("وصف الدورة", "Course description")} rows={5} value={d.summary} error={errors.summary} onChange={set("summary")} /><Textarea label={t("ماذا سيتقن المشارك؟", "What will participants be able to do?")} hint={t("هدف واحد في كل سطر.", "One objective per line.")} optional rows={5} value={d.objectives} onChange={set("objectives")} /></>}
          {step === 2 && <><Input label={t("سعر المقعد بالريال العُماني", "Seat price in OMR")} type="number" min="1" inputMode="decimal" value={d.price} error={errors.price} onChange={set("price")} /><Check label={t("فعّل تسجيل المجموعة", "Enable group registration")} note={Number(d.price) > 0 ? t(`٦ مقاعد مقابل ${money(Number(d.price) * 5)}`, `6 seats for ${money(Number(d.price) * 5)}`) : t("كل ٥ مقاعد مدفوعة تضيف مقعدًا مجانيًا.", "Every 5 paid seats add one free seat.")} checked={d.group} onChange={(e) => { setD((s) => ({ ...s, group: e.target.checked })); setDirty(true); }} /></>}
          {step === 3 && <><p className="dim">{t("يراها المشارك قبل التسجيل.", "Participants see this before they register.")}</p><Textarea label={t("ما توفّره أنت", "What you provide")} optional value={d.kitProvided} onChange={set("kitProvided")} /><Textarea label={t("ما يحضره المشارك", "What participants bring")} hint={t("مثل حاسوبه المحمول.", "Such as their own laptop.")} optional value={d.kitBring} onChange={set("kitBring")} /></>}
          {step === 4 && <><dl className="defs">
            <div><dt>{t("العنوان", "Title")}</dt><dd><span lang="ar" dir="rtl">{d.titleAr || "—"}</span><br /><span lang="en" dir="ltr">{d.titleEn || "—"}</span></dd></div><div><dt>{t("المجال", "Field")}</dt><dd>{d.field ? fieldOf(d.field)[lang] : "—"}</dd></div>
            <div><dt>{t("الوصف", "Description")}</dt><dd className="pre">{d.summary || "—"}</dd></div>{d.objectives.trim() && <div><dt>{t("الأهداف", "Objectives")}</dt><dd><ul>{d.objectives.split("\n").filter((x) => x.trim()).map((x, i) => <li key={i}>{x}</li>)}</ul></dd></div>}
            <div><dt>{t("السعر", "Price")}</dt><dd>{Number(d.price) > 0 ? money(Number(d.price)) : "—"}{d.group && ` · ${t("تسجيل المجموعة مفعّل", "Group registration on")}`}</dd></div>
            {d.kitProvided && <div><dt>{t("توفّره أنت", "You provide")}</dt><dd className="pre">{d.kitProvided}</dd></div>}{d.kitBring && <div><dt>{t("يحضره المشارك", "Participants bring")}</dt><dd className="pre">{d.kitBring}</dd></div>}</dl>
            {missing.length > 0 && <div className="notice"><Icon name="alert" /><p>{t("أكمل قبل النشر: ", "Complete before publishing: ")}{missing.map((i, k) => <span key={i}>{k > 0 && t("، ", ", ")}<button type="button" className="text-btn" onClick={() => show(i)}>{names[i]}</button></span>)}</p></div>}
            <AtLaunch why={t("يتطلب النشر حسابًا موثّقًا. مسودتك محفوظة وجاهزة.", "Publishing needs a verified account. Your draft is saved and ready.")}>{t("النشر", "Publishing")}</AtLaunch></>}
          <div className="row form-nav">{step > 0 && <Button variant="quiet" onClick={() => show(step - 1)}>{t("السابق", "Back")}</Button>}
            {step < 4 ? <Button type="submit">{t("احفظ وتابع", "Save and continue")}</Button> : <Button onClick={() => { save(); toast(t("حُفظت المسودة في هذا المتصفح.", "Draft saved in this browser.")); navigate(withLang(lang, "/studio/courses")); }}>{t("احفظ وأغلق", "Save and close")}</Button>}</div>
        </form>
      </div>
    </WsPage>
  );
}
export function MySessions() {
  const { t, pick, time, minutes, n, money, date } = useLang();
  const s = useStore();
  const empty = { title: "", date: "", time: "", price: "", seats: "" };
  const [v, setV] = useState(empty);
  const [errors, setErrors] = useState<Partial<typeof empty>>({});
  const form = useRef<HTMLFormElement>(null);
  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) => setV((x) => ({ ...x, [k]: e.target.value }));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: typeof errors = {};
    if (v.title.trim().length < 3) er.title = t("اكتب عنوان الجلسة.", "Enter the session title.");
    if (!v.date) er.date = t("اختر التاريخ.", "Choose a date.");
    if (!v.time) er.time = t("اختر الوقت.", "Choose a time.");
    if (!(Number(v.price) > 0)) er.price = t("اكتب سعرًا أكبر من صفر.", "Enter a price above zero.");
    if (!(Number.isInteger(Number(v.seats)) && Number(v.seats) > 0)) er.seats = t("اكتب عددًا صحيحًا من المقاعد.", "Enter a whole number of seats.");
    setErrors(er);
    if (Object.keys(er).length) { requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()); return; }
    actions.saveSessionDraft({ id: newId(), ...v, title: v.title.trim(), updated: Date.now() });
    setV(empty);
    toast(t("حُفظت مسودة الجلسة في هذا المتصفح.", "Session draft saved in this browser."));
  };
  return (
    <WsPage title={t("جلساتي المباشرة", "My sessions")} lead={t("الموعد بتوقيت مسقط، ويظهر لكل مشارك بتوقيته أيضًا.", "Times are Muscat time. Participants also see their local time.")}>
      <Panel title={t("القادمة", "Upcoming")}><ul className="drafts"><li><div><b>{pick(live[0]!.title)} <DemoTag /></b><small className="dim">{t("الخميس", "Thursday")} {time("18:00")} · {minutes(90)}</small></div><span className="tag tag-green">{t("مؤكدة", "Confirmed")}</span></li>
        {s.sessionDrafts.map((d) => <li key={d.id}><div><b>{d.title}</b><small className="dim">{date(`${d.date}T08:00:00Z`)} · {time(d.time)} · {t(`${n(Number(d.seats))} مقعد`, `${d.seats} seats`)} · {money(Number(d.price))}</small></div><span className="row"><span className="tag">{t("مسودة", "Draft")}</span><Button size="sm" variant="quiet" icon="trash" aria-label={`${t("احذف", "Delete")}: ${d.title}`} onClick={() => actions.deleteSessionDraft(d.id)}>{t("احذف", "Delete")}</Button></span></li>)}</ul></Panel>
      <Panel title={t("جلسة جديدة", "New session")}><form ref={form} className="form" noValidate onSubmit={submit}><Input label={t("عنوان الجلسة", "Session title")} value={v.title} error={errors.title} onChange={set("title")} />
        <div className="form-2"><Input label={t("التاريخ", "Date")} type="date" value={v.date} error={errors.date} onChange={set("date")} /><Input label={t("الوقت بتوقيت مسقط", "Time in Muscat")} type="time" value={v.time} error={errors.time} onChange={set("time")} /><Input label={t("السعر بالريال العُماني", "Price in OMR")} type="number" min="1" inputMode="decimal" value={v.price} error={errors.price} onChange={set("price")} /><Input label={t("عدد المقاعد", "Seats")} hint={t("يُغلق التسجيل عند اكتمالها.", "Registration closes when full.")} type="number" min="1" inputMode="numeric" value={v.seats} error={errors.seats} onChange={set("seats")} /></div>
        <Button type="submit">{t("احفظ المسودة", "Save draft")}</Button></form><AtLaunch>{t("نشر الجلسة وفتح المقاعد", "Publishing the session and opening seats")}</AtLaunch></Panel>
    </WsPage>
  );
}
