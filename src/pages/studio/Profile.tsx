import { useState } from "react";
import { Icon } from "../../components/Icon";
import { toast } from "../../components/toast";
import { ActivityList, Panel, WsPage } from "../../components/workspace";
import { AtLaunch, Badge, Button, ButtonLink, Check, DemoTag, Input, L, Progress, Select, Textarea } from "../../components/ui";
import { experts, RECOMMENDATION, recommendation } from "../../data";
import { useLang, type Tx } from "../../lib/i18n";
import { actions, useStore, type State } from "../../lib/store";

type Profile = State["profile"];
const documents = [["id", "وثيقة الهوية", "Identity document"], ["degree", "شهادة المؤهل", "Qualification certificate"], ["cv", "السيرة الذاتية", "CV"], ["experience", "ما يثبت الخبرة", "Proof of experience"]] as const;
const degrees: { id: string; rank: number; label: Tx }[] = [
  { id: "diploma", rank: 1, label: { ar: "دبلوم", en: "Diploma" } }, { id: "bachelor", rank: 2, label: { ar: "بكالوريوس", en: "Bachelor's degree" } },
  { id: "master", rank: 3, label: { ar: "ماجستير", en: "Master's degree" } }, { id: "doctorate", rank: 4, label: { ar: "دكتوراه", en: "Doctorate" } }];
const rank = (id: string) => degrees.find((d) => d.id === id)?.rank ?? 0;
/** The published rule: a claim above the certificates held blocks verification. */
export const consistency = (p: Pick<Profile, "claimed" | "held">) => (!p.claimed || !p.held ? "unknown" : rank(p.claimed) > rank(p.held) ? "blocked" : "ok");
export const profileSteps = (p: Profile): { label: Tx; done: boolean; to: string }[] => [
  { label: { ar: "الاسم والمدينة", en: "Name and city" }, done: Boolean(p.name.trim() && p.city.trim()), to: "/studio/profile" },
  { label: { ar: "نبذة عن خبرتك", en: "A summary of your expertise" }, done: p.bio.trim().length >= 40, to: "/studio/profile" },
  { label: { ar: "مؤهل متسق مع شهاداتك", en: "Qualification consistent with certificates" }, done: consistency(p) === "ok", to: "/studio/verification" },
  { label: { ar: "المستندات جاهزة", en: "Documents ready" }, done: documents.every(([id]) => p.documents.includes(id)), to: "/studio/verification" },
];
export function PublicProfile() {
  const { t } = useLang();
  const s = useStore();
  const [v, setV] = useState(s.profile);
  const name = v.name.trim() || t("اسمك هنا", "Your name here");
  return (
    <WsPage title={t("ملفي العام وخدماتي", "Public profile & services")} lead={t("ما يراه الزائر دون تسجيل دخول. أصول مستنداتك لا تظهر لأحد.", "What visitors see without signing in. Your original documents are never shown.")}>
      <div className="editor"><Panel title={t("البيانات", "Details")}><form className="form" onSubmit={(e) => { e.preventDefault(); actions.saveProfile({ ...s.profile, name: v.name.trim(), city: v.city.trim(), bio: v.bio.trim() }); toast(t("حُفظ الملف في هذا المتصفح.", "Profile saved in this browser.")); }}>
        <Input label={t("الاسم كما سيظهر", "Name as it will appear")} maxLength={60} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /><Input label={t("المدينة", "City")} maxLength={40} value={v.city} onChange={(e) => setV({ ...v, city: e.target.value })} />
        <Textarea label={t("نبذة", "Summary")} hint={t("٤٠ حرفًا على الأقل: ما تتقنه ومن تساعد.", "At least 40 characters: what you do and who you help.")} rows={6} maxLength={600} value={v.bio} onChange={(e) => setV({ ...v, bio: e.target.value })} /><Button type="submit">{t("احفظ الملف", "Save profile")}</Button></form></Panel>
        <Panel title={t("المعاينة", "Preview")} className="preview"><h3>{name}</h3><p className="dim">{v.city.trim() || t("مدينتك", "Your city")}</p><p className="chips"><Badge on={false}>{t("الهوية", "Identity")}</Badge><Badge on={false}>{t("المؤهل", "Qualification")}</Badge><Badge on={false}>{t("الخبرة", "Experience")}</Badge></p><p className="pre">{v.bio.trim() || t("تظهر نبذتك هنا أثناء الكتابة.", "Your summary appears here as you type.")}</p><p className="dim">{t("لا تظهر أي شارة قبل التحقق.", "No badge appears before verification.")} <L to="/studio/verification">{t("التحقق", "Verification")}</L></p></Panel></div>
    </WsPage>
  );
}
export function Verification() {
  const { t, pick, n } = useLang();
  const p = useStore().profile;
  const state = consistency(p), steps = profileSteps(p), done = steps.filter((x) => x.done).length;
  const save = (patch: Partial<Profile>) => actions.saveProfile({ ...p, ...patch });
  const options = <><option value="">{t("اختر", "Choose")}</option>{degrees.map((d) => <option key={d.id} value={d.id}>{pick(d.label)}</option>)}</>;
  return (
    <WsPage title={t("التحقق الأكاديمي", "Academic verification")} lead={t("مقارنة اتساق، ثم مراجعة بشرية. التحقق والشارات لا تُشترى أبدًا.", "A consistency check, then human review. Verification and badges are never bought.")}>
      <Panel title={t("جاهزية طلبك", "Your application")}><Progress value={(done / steps.length) * 100} label={t("اكتمال الطلب", "Application completion")} /><p role="status">{t(`${n(done)} من ${n(steps.length)} خطوات مكتملة`, `${done} of ${steps.length} steps complete`)}</p><ul className="checklist">{steps.map((x) => <li key={x.label.en} className={x.done ? "met" : ""}><Icon name={x.done ? "check" : "minus"} size={18} />{x.to === "/studio/verification" ? pick(x.label) : <L to={x.to}>{pick(x.label)}</L>}</li>)}</ul></Panel>
      <Panel title={t("فحص الاتساق", "Consistency check")}><div className="form"><div className="form-2"><Select label={t("المؤهل الذي ستذكره في ملفك", "Qualification you will state")} value={p.claimed} onChange={(e) => save({ claimed: e.target.value })}>{options}</Select><Select label={t("أعلى شهادة تملك أصلها", "Highest certificate you hold")} value={p.held} onChange={(e) => save({ held: e.target.value })}>{options}</Select></div></div>
        <div role="status">{state === "ok" && <div className="notice ok"><Icon name="check" /><p>{t("مؤهلك متسق مع شهاداتك.", "Your stated qualification matches your certificates.")}</p></div>}{state === "blocked" && <div className="notice"><Icon name="alert" /><p>{t("المؤهل المذكور أعلى من شهاداتك. في هذه الحالة يتوقف التوثيق والنشر والحجز والصرف حتى تصحيح الملف.", "The stated qualification is above your certificates. In this case verification, publishing, bookings, and payouts stop until the profile is corrected.")}</p></div>}</div></Panel>
      <Panel title={t("المستندات", "Documents")}><p className="dim">{t("علّم ما لديه نسخة جاهزة. لا تُرفع أي ملفات في نسخة العرض.", "Mark what you have ready. No files are uploaded in the showcase.")}</p><div className="lessons">{documents.map(([id, ar, en]) => <Check key={id} label={t(ar, en)} checked={p.documents.includes(id)} onChange={(e) => save({ documents: e.target.checked ? [...p.documents, id] : p.documents.filter((x) => x !== id) })} />)}</div><AtLaunch>{t("رفع المستندات وإرسال الطلب للمراجعة", "Uploading documents and submitting for review")}</AtLaunch></Panel>
    </WsPage>
  );
}
export function Recommendation() {
  const { t, pick, n } = useLang();
  const e = experts[0]!, r = recommendation(e);
  const rows = [
    { label: t("متوسط التقييم", "Average rating"), now: n(r.average, 1), need: n(RECOMMENDATION.minAverage, 1), pct: Math.min(100, (r.average / RECOMMENDATION.minAverage) * 100), met: r.average >= RECOMMENDATION.minAverage, note: t("يشمل كل التقييمات.", "Counts every review.") },
    { label: t("تقييمات من ٤ إلى ٥ نجوم", "Reviews of 4 to 5 stars"), now: n(r.positive), need: n(RECOMMENDATION.minPositive), pct: (r.positive / RECOMMENDATION.minPositive) * 100, met: r.positive >= RECOMMENDATION.minPositive, note: t("الإيجابية فقط.", "Positive reviews only.") },
    { label: t("شارات التوثيق", "Verification badges"), now: n(r.badges), need: n(3), pct: (r.badges / 3) * 100, met: r.badges === 3, note: t("الهوية والمؤهل والخبرة.", "Identity, qualification, and experience.") }];
  return (
    <WsPage title={t("التوصية التلقائية", "Recommendation")} lead={t("تُحسب تلقائيًا وتتحدث مع كل تقييم أو جلسة أو شارة. وإذا نقص شرط واحد تُزال.", "Calculated automatically and updated with every review, session, or badge. If one condition lapses, the mark is removed.")}>
      <Panel title={<>{t("مثال:", "Example:")} {pick(e.name)} <DemoTag /></>}><p>{r.earned ? t("يستوفي الشروط الثلاثة.", "Meets all three conditions.") : t("لم يستوفِ كل الشروط بعد، لذلك لا تظهر علامة «موصى به» على ملفه.", "Not all conditions are met yet, so the Recommended mark does not appear on this profile.")}</p>
        <ul className="meters">{rows.map((x) => <li key={x.label} className={x.met ? "met" : ""}><div><b>{x.label}</b><small className="dim">{x.note}</small></div><Progress value={x.pct} label={x.label} /><span>{t(`${x.now} من ${x.need}`, `${x.now} of ${x.need}`)}{x.met && <Icon name="check" size={18} />}</span></li>)}</ul><ButtonLink to={`/experts/${e.id}`} variant="secondary">{t("افتح الملف التجريبي", "Open the demo profile")}</ButtonLink></Panel>
    </WsPage>
  );
}
export function StudioNotifications() {
  const { t } = useLang();
  return <WsPage title={t("الإشعارات", "Notifications")} lead={t("الحجوزات والعروض والتحقق والمدفوعات.", "Bookings, proposals, verification, and payments.")} action={<Button variant="secondary" onClick={() => actions.readAll("studio")}>{t("علّم الكل كمقروء", "Mark all as read")}</Button>}><Panel><ActivityList area="studio" /></Panel></WsPage>;
}
