import { useState } from "react";
import { toast } from "../../components/toast";
import { Panel, WsPage } from "../../components/workspace";
import { Button, ButtonLink, Empty, Input, RequestLink, Textarea } from "../../components/ui";
import { freeSeats } from "../../data";
import { codeOf } from "../../lib/currency";
import { useLang } from "../../lib/i18n";
import { actions, newId, useStore, type OfferDraft } from "../../lib/store";

export function Opportunities() {
  const { t } = useLang();
  const p = useStore().profile;
  return (
    <WsPage title={t("الفرص المؤسسية", "Opportunities")} lead={t("محاضرات واستشارات وتدريب تطلبها المؤسسات.", "Lectures, consulting, and training requested by organisations.")}>
      <Panel><Empty icon="briefcase" title={t("لا توجد فرص مفتوحة لك", "No open opportunities for you")} action={<div className="row"><RequestLink topic="join" message={[t("أريد أن تصلني فرص المؤسسات في تخصصي.", "I would like to receive organisation opportunities in my field."), p.name, p.bio].filter(Boolean).join("\n")}>{t("أخبرنا بتخصصك", "Tell us your field")}</RequestLink><ButtonLink to="/studio/offers" variant="secondary">{t("جهّز عرضًا", "Prepare a proposal")}</ButtonLink></div>}>{t("عرّفنا بتخصصك لنراسلك عندما تطلبه مؤسسة.", "Tell us your field and we will write to you when an organisation asks for it.")}</Empty></Panel>
    </WsPage>
  );
}
export function Offers() {
  const { t, date, amount, currency, currencyName } = useLang();
  const { proposals } = useStore();
  const empty = { title: "", approach: "", price: "" };
  const [v, setV] = useState<Pick<OfferDraft, "title" | "approach" | "price">>(empty);
  const [editing, setEditing] = useState<OfferDraft | null>(null);
  const [errors, setErrors] = useState<Partial<typeof empty>>({});
  const code = editing ? codeOf(editing.currency) : currency;
  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }));
  const open = (o: OfferDraft | null) => { setEditing(o); setV(o ?? empty); setErrors({}); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: typeof errors = {};
    if (v.title.trim().length < 3) er.title = t("اكتب عنوان العرض.", "Enter a proposal title.");
    if (v.approach.trim().length < 20) er.approach = t("اكتب ٢٠ حرفًا على الأقل عن طريقة التنفيذ.", "Write at least 20 characters on your approach.");
    if (!(Number(v.price) > 0)) er.price = t("اكتب مبلغًا أكبر من صفر.", "Enter an amount above zero.");
    setErrors(er);
    if (Object.keys(er).length) return;
    actions.saveOffer({ id: editing?.id ?? newId(), title: v.title.trim(), approach: v.approach.trim(), price: v.price, currency: code, updated: Date.now() });
    open(null);
    toast(t("حُفظ العرض.", "Proposal saved."));
  };
  return (
    <WsPage title={t("عروضي وعقودي", "Offers & contracts")} lead={t("يُحجز مبلغ العقد قبل أن تبدأ، ويصلك بعد التنفيذ والتأكيد.", "The contract amount is held before you start and reaches you after delivery and confirmation.")}>
      {proposals.length > 0 && <Panel title={t("عروضك", "Your proposals")}><ul className="drafts">{proposals.map((o) => <li key={o.id}><div><b>{o.title}</b><small className="dim">{amount(Number(o.price), o.currency ?? "OMR")} · {date(o.updated)}</small></div><span className="row"><RequestLink size="sm" topic="join" message={`${t("عرض لمؤسسة", "Proposal for an organisation")}: ${o.title}\n${o.approach}\n${t("المبلغ الإجمالي", "Total amount")}: ${amount(Number(o.price), o.currency ?? "OMR")}`}>{t("أرسل", "Send")}</RequestLink><Button size="sm" variant="secondary" aria-label={`${t("عدّل", "Edit")}: ${o.title}`} onClick={() => open(o)}>{t("عدّل", "Edit")}</Button><Button size="sm" variant="quiet" icon="trash" aria-label={`${t("احذف", "Delete")}: ${o.title}`} onClick={() => { actions.deleteOffer(o.id); if (editing?.id === o.id) open(null); }}>{t("احذف", "Delete")}</Button></span></li>)}</ul></Panel>}
      <Panel title={editing ? t("تعديل العرض", "Edit proposal") : t("عرض جديد", "New proposal")}>
        <form className="form" noValidate onSubmit={submit}><Input label={t("عنوان العرض", "Proposal title")} maxLength={120} value={v.title} error={errors.title} onChange={set("title")} /><Textarea label={t("كيف ستنفّذ العمل؟", "How will you deliver the work?")} rows={6} value={v.approach} error={errors.approach} onChange={set("approach")} /><Input label={t(`المبلغ الإجمالي (${currencyName(code)})`, `Total amount in ${code}`)} type="number" min="1" step="any" inputMode="decimal" value={v.price} error={errors.price} onChange={set("price")} />
          <div className="row"><Button type="submit">{t("احفظ العرض", "Save proposal")}</Button>{editing && <Button variant="quiet" onClick={() => open(null)}>{t("إلغاء", "Cancel")}</Button>}</div></form></Panel>
      <Panel title={t("مسار العقد", "How a contract proceeds")}><ol className="contract-path">{[[t("تقدّم عرضك", "You submit a proposal"), t("تقارنه المؤسسة مع غيره.", "The organisation compares it with others.")], [t("يُنشأ العقد ويُحجز المبلغ", "The contract is created and funded"), t("تُفتح المحادثة داخل نُبرا.", "Messaging opens inside NUBRA.")], [t("تنفّذ وتؤكد المؤسسة", "You deliver, they confirm"), t("مرحلة بعد مرحلة.", "Milestone by milestone.")], [t("يُصرف صافي المبلغ", "The net amount is paid"), t("مع فاتورة لكل صرف.", "With an invoice for every payout.")]].map(([a, b], i) => <li key={i}><h3>{a}</h3><p>{b}</p></li>)}</ol></Panel>
    </WsPage>
  );
}
export function Bookings() {
  const { t, time, date } = useLang();
  const drafts = useStore().sessionDrafts.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  return (
    <WsPage title={t("حجوزاتي وتقويمي", "Bookings & calendar")} lead={t("جلساتك في جدول واحد بترتيب موعدها، بتوقيت مسقط.", "Your sessions in one schedule, in date order and Muscat time.")}>
      {drafts.length ? <Panel title={t("جدولك", "Your schedule")}><ol className="agenda">{drafts.map((d) => <li key={d.id}><span><b>{date(`${d.date}T08:00:00Z`)}</b><small>{time(d.time)}</small></span><div><h3>{d.title}</h3></div></li>)}</ol></Panel>
        : <Panel><Empty icon="calendar" title={t("جدولك فارغ", "Your schedule is clear")} action={<ButtonLink to="/studio/sessions">{t("أنشئ جلسة", "Create a session")}</ButtonLink>}>{t("أي جلسة تنشئها تظهر هنا بترتيب موعدها.", "Any session you create appears here in date order.")}</Empty></Panel>}
    </WsPage>
  );
}
export function Learners() {
  const { t, n, count, amount, currency, currencyName } = useLang();
  const [paid, setPaid] = useState("5");
  const [price, setPrice] = useState("35");
  const seats = Math.min(500, Math.max(0, Math.trunc(Number(paid)) || 0)), free = freeSeats(seats), cost = Math.max(0, Number(price) || 0);
  return (
    <WsPage title={t("المسجلون", "Registered learners")} lead={t("المسجلون في دوراتك وجلساتك، وحساب مقاعد المجموعات.", "Learners registered in your courses and sessions, and group seat totals.")}>
      <Panel><Empty icon="clipboard" title={t("لا يوجد مسجلون بعد", "No registered learners yet")}>{t("تظهر القائمة هنا مع أول تسجيل في دوراتك.", "The list appears here with your first registration.")}</Empty></Panel>
      <Panel title={t("حاسبة تسجيل المجموعة", "Group registration calculator")}><div className="calc"><div className="form"><Input label={t("المقاعد المدفوعة", "Paid seats")} type="number" min="0" max="500" inputMode="numeric" value={paid} onChange={(e) => setPaid(e.target.value)} /><Input label={t(`سعر المقعد (${currencyName()})`, `Seat price in ${currency}`)} type="number" min="0" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} /></div>
        <dl className="calc-out" aria-live="polite"><div><dt>{t("تحصل المجموعة على", "The group gets")}</dt><dd>{count("seat", seats + free)}</dd></div><div><dt>{t("منها مجانًا", "Free seats")}</dt><dd>{n(free)}</dd></div><div><dt>{t("المجموع", "Total")}</dt><dd>{amount(seats * cost)}</dd></div></dl></div></Panel>
    </WsPage>
  );
}
