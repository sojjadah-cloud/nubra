import { useParams } from "react-router";
import { ConsultationCard, CourseRow, SaveButton } from "../../components/cards";
import { Icon } from "../../components/Icon";
import { FieldTile, Words } from "../../components/Tiles";
import { Voiceprint } from "../../components/Wave";
import { Button, ButtonLink, Crumbs, L, RequestLink, SectionHead } from "../../components/ui";
import { consultations, courses, fieldOf, findConsultation, findCourse, findProgramme, fromPrice, type Course, type Programme } from "../../data";
import { useLang } from "../../lib/i18n";
import { Seo } from "../../lib/seo";
import { actions, useStore } from "../../lib/store";
import { NotFound } from "./Info";

export function CourseDetails() {
  const { id } = useParams();
  const programme = findProgramme(id), course = findCourse(id);
  return programme ? <ProgrammePage p={programme} /> : course ? <TitlePage c={course} /> : <NotFound />;
}
function FieldConsultations({ field }: { field: string }) {
  const { t } = useLang();
  const list = consultations.filter((c) => c.field === field);
  if (!list.length) return null;
  return <section className="block"><SectionHead title={t("استشارة في هذا المجال", "Consultations in this field")} /><div className="grid-experts">{list.map((c) => <ConsultationCard key={c.id} consultation={c} />)}</div></section>;
}
/** Converted prices say what they were converted from. */
function PriceTag({ rials, from = false }: { rials: number; from?: boolean }) {
  const { t, money, basePrice, currency } = useLang();
  return <div><p className="price-lg">{from && <small>{t("من", "from")} </small>}{money(rials)}</p>{currency !== "OMR" && <p className="dim">{t(`السعر الأساسي ${basePrice(rials)}`, `Base price ${basePrice(rials)}`)}</p>}</div>;
}
function ProgrammePage({ p }: { p: Programme }) {
  const { t, pick, count, minutes, money, n } = useLang();
  const started = Boolean(useStore().progress[p.id]);
  const field = fieldOf(p.field);
  return (
    <>
      <Seo title={pick(p.title)} description={pick(p.summary)} />
      <header className="detail-head"><div className="wrap detail-grid">
        <div><Crumbs trail={[{ label: t("الدورات", "Courses"), to: "/courses" }, { label: pick(field), to: `/courses?field=${field.id}` }, { label: pick(p.title) }]} />
          <h1><Words text={pick(p.title)} /></h1><p className="lead">{pick(p.summary)}</p><p className="meta"><span>{count("lesson", 6)}</span><span>{minutes(p.minutes)}</span></p></div>
        <div className="head-art"><FieldTile field={p.field} /><Voiceprint seed={p.id} bars={33} className="big" /></div>
      </div></header>
      <div className="wrap page-body detail-grid">
        <div>
          <h2>{t("محتوى الدورة", "Course content")}</h2>
          <ol className="outline">{p.modules.map((mod, i) => <li key={i}><span className="step-no">{n(i + 1)}</span><div><h3>{pick(mod.title)}</h3><p className="dim">{count("lesson", mod.lessons)}</p></div></li>)}</ol>
          <h2>{t("قبل أن تسجّل", "Before you register")}</h2>
          <ul className="facts"><li><Icon name="wallet" />{t("يبقى المبلغ محجوزًا حتى تأكيد التنفيذ.", "Your payment is held until delivery is confirmed.")}</li><li><Icon name="rosette" />{t("الشهادة، إن وُجدت، يصدرها المحاضر لا نُبرا.", "A certificate, if offered, is issued by the lecturer, not NUBRA.")}</li><li><Icon name="users" />{t("تسجيل المجموعة (٥ مدفوعة + ١ مجاني) متاح حيث يفعّله المحاضر.", "Group registration (5 paid + 1 free) applies where the lecturer enables it.")}</li></ul>
        </div>
        <aside className="buy-box"><PriceTag rials={p.price} />
          <RequestLink size="lg" topic="booking" message={t(`أريد التسجيل في دورة «${p.title.ar}»، ${money(p.price)}.`, `I would like to register for the course “${p.title.en}”, ${money(p.price)}.`)}>{t("سجّل في الدورة", "Register for this course")}</RequestLink>
          {started ? <ButtonLink to={`/learn/courses/${p.id}`} variant="secondary" size="lg" arrow>{t("تابع في مساحتك", "Continue in your workspace")}</ButtonLink>
            : <Button variant="secondary" size="lg" onClick={() => actions.startProgramme(p.id, p.title)}>{t("أضفها إلى تعلّمي", "Add to my learning")}</Button>}
          <p className="dim">{t("نجهّز لك رسالة التسجيل، ومساحتك تتابع تقدمك درسًا بدرس.", "We prepare your registration message, and your workspace tracks progress lesson by lesson.")}</p></aside>
      </div>
      <div className="wrap"><FieldConsultations field={p.field} /></div>
    </>
  );
}
function TitlePage({ c }: { c: Course }) {
  const { t, lang, other, pick } = useLang();
  const field = fieldOf(c.field);
  const at = courses.filter((x) => x.field === c.field);
  const i = at.findIndex((x) => x.id === c.id);
  const related = [...at.slice(i + 1), ...at.slice(0, i)].slice(0, 5);
  return (
    <>
      <Seo title={c[lang]} description={t(`${c.ar}، ضمن مجال ${field.ar} في كتالوج نُبرا.`, `${c.en}, in the ${field.en} field of the NUBRA catalogue.`)} />
      <header className="detail-head"><div className="wrap detail-grid">
        <div><Crumbs trail={[{ label: t("الدورات", "Courses"), to: "/courses" }, { label: pick(field), to: `/courses?field=${field.id}` }, { label: c[lang] }]} />
          <h1><Words text={c[lang]} /></h1><p className="alt-title lg" lang={other} dir={other === "ar" ? "rtl" : "ltr"}>{c[other]}</p></div>
        <div className="head-art"><FieldTile field={c.field} /><Voiceprint seed={c.id} bars={33} className="big" /></div>
      </div></header>
      <div className="wrap page-body detail-grid">
        <div>
          <h2>{t("دورة تُصمَّم على حاجتك", "A course shaped around your needs")}</h2>
          <p className="prose">{t("متاحة بالطلب للأفراد والمجموعات والمؤسسات. أخبرنا بما تريد، ونطابق طلبك مع خبير في المجال ونتفق معك على الأهداف والموعد والسعر قبل أن تلتزم بشيء.", "Available on request for individuals, groups, and organisations. Tell us what you need. We match it with an expert in the field and agree the objectives, date, and price with you before you commit to anything.")}</p>
          <h2>{t("لمؤسستك، أو لتقدّمها أنت", "For your organisation, or to teach it yourself")}</h2>
          <ul className="choices"><li><L to={`/organisations?field=${c.field}&topic=${encodeURIComponent(c[lang])}#request`}><Icon name="building" /><span><b>{t("جهّز طلبًا لمؤسستك", "Prepare a request for your organisation")}</b><small>{t("حدد الصيغة والموعد والميزانية", "Set the format, timing, and budget")}</small></span><Icon name="arrow" size={18} /></L></li>
            <li><L to={`/studio/courses/new?title=${c.id}`}><Icon name="bookPlus" /><span><b>{t("أنت خبير؟ جهّز هذه الدورة", "Are you an expert? Prepare this course")}</b><small>{t("يبدأ النموذج بالعنوان والمجال معبّأين", "The form starts with the title and field filled in")}</small></span><Icon name="arrow" size={18} /></L></li></ul>
        </div>
        <aside className="buy-box"><h2>{t("اطلب هذه الدورة", "Request this course")}</h2><RequestLink size="lg" topic="booking" message={t(`أريد دورة «${c.ar}» (${field.ar}).`, `I would like the course “${c.en}” (${field.en}).`)}>{t("أرسل طلبك", "Send a request")}</RequestLink><SaveButton kind="courses" id={c.id} title={c} full /></aside>
      </div>
      <div className="wrap"><FieldConsultations field={c.field} /><section className="block"><SectionHead title={t("عناوين قريبة", "Related titles")} action={<ButtonLink to={`/courses?field=${field.id}`} variant="quiet" arrow>{t("كل المجال", "The whole field")}</ButtonLink>} /><ul className="course-list">{related.map((x) => <CourseRow key={x.id} course={x} />)}</ul></section></div>
    </>
  );
}

export function ConsultationDetails() {
  const { id } = useParams();
  const { t, pick, money, minutes } = useLang();
  const c = findConsultation(id);
  if (!c) return <NotFound />;
  const field = fieldOf(c.field);
  const near = courses.filter((x) => x.field === c.field).slice(0, 4);
  return (
    <>
      <Seo title={pick(c.title)} description={pick(c.about)} />
      <header className="detail-head"><div className="wrap detail-grid">
        <div><Crumbs trail={[{ label: t("الاستشارات", "Consultations"), to: "/experts" }, { label: pick(c.title) }]} />
          <h1><Words text={pick(c.title)} /></h1><p className="lead">{pick(c.audience)}</p></div>
        <div className="head-art"><FieldTile field={c.field} /><Voiceprint seed={c.id} bars={33} className="big" /></div>
      </div></header>
      <div className="wrap page-body detail-grid">
        <div>
          <h2>{t("ماذا تغطي؟", "What it covers")}</h2><p className="prose">{pick(c.about)}</p>
          <h2>{t("اختر ما يناسبك", "Choose what suits you")}</h2>
          <ul className="services">{c.services.map((s) => <li key={s.title.en}><div><h3>{pick(s.title)}</h3><p className="dim">{minutes(s.minutes)}</p></div><div className="row row-actions"><span className="price">{money(s.price)}</span><RequestLink size="sm" variant="secondary" topic="booking" message={t(`أريد حجز «${s.title.ar}»، ${minutes(s.minutes)}، ${money(s.price)}.`, `I would like to book “${s.title.en}”, ${minutes(s.minutes)}, ${money(s.price)}.`)}>{t("احجز", "Book")}</RequestLink></div></li>)}</ul>
        </div>
        <aside className="stack">
          <div className="buy-box"><PriceTag rials={fromPrice(c)} from={c.services.length > 1} /><SaveButton kind="experts" id={c.id} title={c.title} full /></div>
          <div className="side-note"><h2>{t("قبل أن تحجز", "Before you book")}</h2>
            <ul className="facts"><li><Icon name="wallet" />{t("يبقى المبلغ محجوزًا حتى تأكيد التنفيذ.", "Your payment is held until delivery is confirmed.")}</li><li><Icon name="rosette" />{t("تعرف اسم الخبير وما وُثّق عنه قبل أن تدفع.", "You see who the expert is, and what is verified, before you pay.")}</li><li><Icon name="clock" />{t("الموعد بتوقيت مسقط، ونتفق عليه معك.", "Times are Muscat time, agreed with you.")}</li></ul></div>
        </aside>
      </div>
      <div className="wrap"><section className="block"><SectionHead title={t(`عناوين في مجال ${field.ar}`, `Titles in ${field.en}`)} action={<ButtonLink to={`/courses?field=${field.id}`} variant="quiet" arrow>{t("كل المجال", "The whole field")}</ButtonLink>} /><ul className="course-list">{near.map((x) => <CourseRow key={x.id} course={x} />)}</ul></section></div>
    </>
  );
}
