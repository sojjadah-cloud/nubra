import { useState } from "react";
import { Icon } from "../../components/Icon";
import { toast } from "../../components/toast";
import { Panel, WsPage } from "../../components/workspace";
import { AtLaunch, Button, ButtonLink, DemoTag, Empty, Input, L, Textarea } from "../../components/ui";
import { freeSeats } from "../../data";
import { useLang } from "../../lib/i18n";
import { actions, useStore } from "../../lib/store";

export const opportunity = {
  id: "ai-lecture-series", deadline: "2027-01-04T08:00:00Z",
  title: { ar: "سلسلة محاضرات الذكاء الاصطناعي في التعليم الجامعي", en: "AI Lecture Series in Higher Education" },
  org: { ar: "مؤسسة تجريبية، مسقط", en: "Demo organisation, Muscat" },
};
/** The demo deadline is a fixed date, so the interface must stay true after it passes. */
export const isOpen = () => Date.now() < Date.parse(opportunity.deadline);
export function Opportunities() {
  const { t, pick, date } = useLang();
  const has = Boolean(useStore().offers[opportunity.id]);
  return (
    <WsPage title={t("الفرص المؤسسية", "Opportunities")} lead={t("دعوات وطلبات من المؤسسات تطابق تخصصك.", "Invitations and requests from organisations that match your field.")}>
      <article className="panel opportunity"><div><p className="over">{pick(opportunity.org)} <DemoTag /></p><h2>{pick(opportunity.title)}</h2><p className="meta"><span><Icon name="calendar" size={18} /> {isOpen() ? t("آخر موعد للتقديم", "Apply by") : t("انتهى التقديم في", "Closed on")} {date(opportunity.deadline)}</span></p></div>
        <ButtonLink to="/studio/offers">{!isOpen() ? t("جرّب إعداد عرض", "Try preparing a proposal") : has ? t("تابع عرضك", "Continue your proposal") : t("جهّز عرضًا", "Prepare a proposal")}</ButtonLink></article>
      <AtLaunch>{t("دعوات المؤسسات الحقيقية", "Real organisation invitations")}</AtLaunch>
    </WsPage>
  );
}
export function Offers() {
  const { t, pick, date } = useLang();
  const saved = useStore().offers[opportunity.id];
  const [approach, setApproach] = useState(saved?.approach ?? "");
  const [price, setPrice] = useState(saved?.price ?? "");
  const [errors, setErrors] = useState<{ approach?: string; price?: string }>({});
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: typeof errors = {};
    if (approach.trim().length < 20) er.approach = t("اكتب ٢٠ حرفًا على الأقل عن طريقة التنفيذ.", "Write at least 20 characters on your approach.");
    if (!(Number(price) > 0)) er.price = t("اكتب مبلغًا أكبر من صفر.", "Enter an amount above zero.");
    setErrors(er);
    if (Object.keys(er).length) return;
    actions.saveOffer(opportunity.id, { approach: approach.trim(), price, updated: Date.now() });
    toast(t("حُفظت مسودة العرض في هذا المتصفح.", "Proposal draft saved in this browser."));
  };
  return (
    <WsPage title={t("عروضي وعقودي", "Offers & contracts")} lead={t("يُحجز مبلغ العقد قبل أن تبدأ، ويصلك بعد التنفيذ والتأكيد.", "The contract amount is held before you start and reaches you after delivery and confirmation.")}>
      <Panel title={<>{pick(opportunity.title)} <DemoTag /></>}><p className="meta"><span>{pick(opportunity.org)}</span><span>{t("آخر موعد", "Deadline")} {date(opportunity.deadline)}</span>{saved && <span className="tag">{t("مسودة", "Draft")}, {date(saved.updated)}</span>}</p>
        <form className="form" noValidate onSubmit={submit}><Textarea label={t("كيف ستنفّذ السلسلة؟", "How will you deliver the series?")} rows={6} value={approach} error={errors.approach} onChange={(e) => setApproach(e.target.value)} /><Input label={t("المبلغ الإجمالي بالريال العُماني", "Total amount in OMR")} type="number" min="1" inputMode="decimal" value={price} error={errors.price} onChange={(e) => setPrice(e.target.value)} />
          <div className="row"><Button type="submit">{t("احفظ المسودة", "Save draft")}</Button>{saved && <Button variant="quiet" icon="trash" onClick={() => { actions.deleteOffer(opportunity.id); setApproach(""); setPrice(""); }}>{t("احذف المسودة", "Delete draft")}</Button>}</div></form></Panel>
      <Panel title={t("مسار العقد", "How a contract proceeds")}><ol className="contract-path">{[[t("تقدّم عرضك", "You submit a proposal"), t("تقارنه المؤسسة مع غيره.", "The organisation compares it with others.")], [t("يُنشأ العقد ويُحجز المبلغ", "The contract is created and funded"), t("تُفتح المحادثة داخل نُبرا.", "Messaging opens inside NUBRA.")], [t("تنفّذ وتؤكد المؤسسة", "You deliver, they confirm"), t("مرحلة بعد مرحلة.", "Milestone by milestone.")], [t("يُصرف صافي المبلغ", "The net amount is paid"), t("مع فاتورة لكل صرف.", "With an invoice for every payout.")]].map(([a, b], i) => <li key={i}><h3>{a}</h3><p>{b}</p></li>)}</ol><AtLaunch>{t("تقديم العروض والعقود والمراسلة", "Submitting proposals, contracts, and messaging")}</AtLaunch></Panel>
    </WsPage>
  );
}
export function Bookings() {
  const { t, time, minutes, date } = useLang();
  const drafts = useStore().sessionDrafts.slice().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  return (
    <WsPage title={t("حجوزاتي وتقويمي", "Bookings & calendar")} lead={t("الاستشارات والجلسات في جدول واحد، بتوقيت مسقط.", "Consultations and sessions in one schedule, in Muscat time.")}>
      <Panel title={<>{t("أسبوع نموذجي", "An example week")} <DemoTag /></>}><ol className="agenda"><li><span><b>{t("الأحد", "Sunday")}</b><small>{time("16:00")}</small></span><div><h3>{t("استشارة ذكاء اصطناعي للفرق", "AI consultation for teams")}</h3><p className="dim">{minutes(60)} · {t("مؤكد", "Confirmed")}</p></div></li><li><span><b>{t("الخميس", "Thursday")}</b><small>{time("18:00")}</small></span><div><h3>{t("الذكاء الاصطناعي التوليدي في التعليم العالي", "Generative AI in Higher Education")}</h3><p className="dim">{minutes(90)} · {t("مؤكدة", "Confirmed")}</p></div></li></ol></Panel>
      <Panel title={t("جلساتك المجدولة", "Your scheduled drafts")}>{drafts.length ? <ol className="agenda">{drafts.map((d) => <li key={d.id}><span><b>{date(`${d.date}T08:00:00Z`)}</b><small>{time(d.time)}</small></span><div><h3>{d.title}</h3><p className="dim">{t("مسودة", "Draft")}</p></div></li>)}</ol> : <p className="dim">{t("أي جلسة تنشئها تظهر هنا بترتيب موعدها.", "Any session you create appears here in date order.")} <L to="/studio/sessions">{t("أنشئ جلسة", "Create a session")}</L></p>}</Panel>
      <AtLaunch>{t("الحجوزات الحقيقية والتذكيرات", "Real bookings and reminders")}</AtLaunch>
    </WsPage>
  );
}
export function Learners() {
  const { t, n, count, money } = useLang();
  const [paid, setPaid] = useState("5");
  const [price, setPrice] = useState("35");
  const seats = Math.min(500, Math.max(0, Math.trunc(Number(paid)) || 0)), free = freeSeats(seats), cost = Math.max(0, Number(price) || 0);
  return (
    <WsPage title={t("المسجلون", "Registered learners")} lead={t("المسجلون في دوراتك وجلساتك، مع تصدير القائمة إلى Excel.", "Learners registered in your courses and sessions, with an Excel export.")}>
      <Panel><Empty icon="clipboard" title={t("لا يوجد مسجلون", "No registered learners")}>{t("لا تُستقبل تسجيلات في نسخة العرض، ولا نعرض أسماء مختلقة. ستظهر القائمة وزر التصدير بعد الإطلاق.", "The showcase takes no registrations, and we do not show invented names. The list and export button appear after launch.")}</Empty></Panel>
      <Panel title={t("حاسبة تسجيل المجموعة", "Group registration calculator")}><div className="calc"><div className="form"><Input label={t("المقاعد المدفوعة", "Paid seats")} type="number" min="0" max="500" inputMode="numeric" value={paid} onChange={(e) => setPaid(e.target.value)} /><Input label={t("سعر المقعد بالريال العُماني", "Seat price in OMR")} type="number" min="0" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} /></div>
        <dl className="calc-out" aria-live="polite"><div><dt>{t("تحصل المجموعة على", "The group gets")}</dt><dd>{count("seat", seats + free)}</dd></div><div><dt>{t("منها مجانًا", "Free seats")}</dt><dd>{n(free)}</dd></div><div><dt>{t("المجموع", "Total")}</dt><dd>{money(seats * cost)}</dd></div></dl></div></Panel>
    </WsPage>
  );
}
