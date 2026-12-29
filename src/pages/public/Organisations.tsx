import { useEffect, useMemo, useRef, useState } from "react";
import { ConsultationCard } from "../../components/cards";
import { toast } from "../../components/toast";
import { Button, Input, PageHead, RequestLink, SectionHead, Select } from "../../components/ui";
import { consultations, fieldOf, fields } from "../../data";
import { useQuery } from "../../lib/hooks";
import { useLang } from "../../lib/i18n";
import { Seo } from "../../lib/seo";
import { actions, newId, useStore, type RequestDraft } from "../../lib/store";

export function Organisations() {
  const { t, lang, n, date, amount, currency, currencyName } = useLang();
  const { get, hydrated } = useQuery();
  const { requests } = useStore();
  const [v, setV] = useState({ field: "", topic: "", format: "", date: "", budget: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof v, string>>>({});
  const form = useRef<HTMLFormElement>(null);
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }));
  const field = get("field"), topic = get("topic");
  useEffect(() => { if (hydrated && (field || topic)) { setV((s) => ({ ...s, field, topic })); document.getElementById("request")?.scrollIntoView(); } }, [hydrated, field, topic]);
  const matched = useMemo(() => (v.field ? consultations.filter((c) => c.field === v.field) : []), [v.field]);
  const formats = { lecture: t("محاضرة", "Lecture"), consulting: t("استشارة", "Consulting"), training: t("تدريب", "Training"), research: t("بحث", "Research") };
  const steps = [[t("صِف الحاجة", "Describe the need"), t("التخصص والموضوع والموعد والميزانية في طلب واحد.", "Field, topic, timing, and budget in one request.")], [t("مطابقة ذكية", "Smart matching"), t("خبراء موثّقون يناسبون طلبك.", "Verified experts matched to your request.")], [t("عروض ومقارنة", "Proposals and comparison"), t("عروض خاصة وقائمة مختصرة.", "Private proposals and a shortlist.")], [t("تعاقد ودفع محمي", "Contract and protected payment"), t("يُحجز المبلغ أولًا، ويُصرف بعد التنفيذ والتأكيد.", "The amount is held first and paid out after delivery and confirmation.")]];
  const describe = (r: RequestDraft) => [`${t("الموضوع", "Topic")}: ${r.topic}`, `${t("المجال", "Field")}: ${fieldOf(r.field)[lang]}`, `${t("نوع الخدمة", "Type of service")}: ${formats[r.format as keyof typeof formats]}`, r.date && `${t("الموعد المناسب", "Preferred date")}: ${date(r.date)}`, r.budget && `${t("الميزانية", "Budget")}: ${amount(Number(r.budget), r.currency ?? "OMR")}`].filter(Boolean).join("\n");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!v.field) next.field = t("اختر المجال.", "Choose a field.");
    if (v.topic.trim().length < 3) next.topic = t("اكتب الموضوع.", "Enter the topic.");
    if (!v.format) next.format = t("اختر نوع الخدمة.", "Choose the type of service.");
    if (v.budget && !(Number(v.budget) > 0)) next.budget = t("اكتب مبلغًا أكبر من صفر.", "Enter an amount above zero.");
    setErrors(next);
    if (Object.keys(next).length) { requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()); return; }
    actions.saveRequest({ id: newId(), ...v, currency, topic: v.topic.trim(), updated: Date.now() });
    toast(t("طلبك جاهز. أرسله إلى نُبرا من الأسفل.", "Your request is ready. Send it to NUBRA below."));
    setV({ field: v.field, topic: "", format: "", date: "", budget: "" });
  };
  return (
    <>
      <Seo title={t("للمؤسسات", "For organisations")} description={t("اطلب محاضرين وخبراء موثّقين لجهتك وقارن العروض وتعاقد بدفع محمي.", "Request verified lecturers and experts, compare proposals, and contract with protected payment.")} />
      <PageHead title={t("خبير موثّق لكل حاجة في مؤسستك", "A verified expert for every need in your organisation")} lead={t("للجهات الحكومية والجامعات والشركات: محاضرات واستشارات وتدريب وبحث.", "For government bodies, universities, and companies: lectures, consulting, training, and research.")} trail={[{ label: t("للمؤسسات", "For organisations") }]} />
      <section className="band"><div className="wrap"><ol className="org-steps">{steps.map(([a, b], i) => <li key={i}><span className="step-no">{n(i + 1)}</span><h3>{a}</h3><p>{b}</p></li>)}</ol></div></section>
      <section className="band band-cream" id="request"><div className="wrap split">
        <div><h2>{t("جهّز طلبك", "Prepare your request")}</h2><p className="dim">{t("صِف حاجتك، ثم أرسلها إلى فريق نُبرا في رسالة جاهزة. نرد عليك بالخبير المناسب والعرض.", "Describe the need, then send it to the NUBRA team as a ready-made message. We reply with a suitable expert and a proposal.")}</p></div>
        <form ref={form} className="form" noValidate onSubmit={submit}>
          <div className="form-2"><Select label={t("المجال", "Field")} value={v.field} error={errors.field} onChange={set("field")}><option value="">{t("اختر", "Choose")}</option>{fields.map((f) => <option key={f.id} value={f.id}>{f[lang]}</option>)}</Select>
            <Select label={t("نوع الخدمة", "Type of service")} value={v.format} error={errors.format} onChange={set("format")}><option value="">{t("اختر", "Choose")}</option>{Object.entries(formats).map(([k, x]) => <option key={k} value={k}>{x}</option>)}</Select></div>
          <Input label={t("الموضوع", "Topic")} value={v.topic} error={errors.topic} onChange={set("topic")} />
          <div className="form-2"><Input label={t("الموعد المناسب", "Preferred date")} optional type="date" value={v.date} onChange={set("date")} /><Input label={t(`الميزانية (${currencyName()})`, `Budget in ${currency}`)} optional type="number" min="1" inputMode="numeric" value={v.budget} error={errors.budget} onChange={set("budget")} /></div>
          <Button type="submit" size="lg">{t("جهّز الطلب", "Prepare the request")}</Button>
        </form></div>
        {matched.length > 0 && <div className="wrap match"><SectionHead title={t("استشارات جاهزة في هذا المجال", "Ready consultations in this field")} /><div className="grid-experts">{matched.map((c) => <ConsultationCard key={c.id} consultation={c} />)}</div></div>}
        {requests.length > 0 && <div className="wrap match"><SectionHead title={t("طلباتك", "Your requests")} /><ul className="drafts">{requests.map((r) => <li key={r.id}><div><b>{r.topic}</b><small className="dim">{fieldOf(r.field)[lang]} · {formats[r.format as keyof typeof formats]}{r.date && ` · ${date(r.date)}`}{r.budget && ` · ${amount(Number(r.budget), r.currency ?? "OMR")}`}</small></div><span className="row"><RequestLink size="sm" topic="organisation" message={describe(r)}>{t("أرسل", "Send")}</RequestLink><Button variant="quiet" size="sm" icon="trash" aria-label={`${t("احذف", "Delete")}: ${r.topic}`} onClick={() => actions.deleteRequest(r.id)}>{t("احذف", "Delete")}</Button></span></li>)}</ul></div>}
      </section>
    </>
  );
}
