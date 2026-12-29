import { useParams } from "react-router";
import { CourseRow, ExpertCard, SaveButton } from "../../components/cards";
import { Icon } from "../../components/Icon";
import { FieldTile, Words } from "../../components/Tiles";
import { Voiceprint } from "../../components/Wave";
import { AtLaunch, Badge, Button, ButtonLink, Crumbs, DemoTag, L, SectionHead, Stars } from "../../components/ui";
import { courses, experts, fieldOf, findCourse, findExpert, findProgramme, RECOMMENDATION, rating, recommendation, type Course, type Programme } from "../../data";
import { useLang } from "../../lib/i18n";
import { Seo } from "../../lib/seo";
import { actions, useStore } from "../../lib/store";
import { NotFound } from "./Info";

export function CourseDetails() {
  const { id } = useParams();
  const programme = findProgramme(id), course = findCourse(id);
  return programme ? <ProgrammePage p={programme} /> : course ? <TitlePage c={course} /> : <NotFound />;
}
function FieldExperts({ field }: { field: string }) {
  const { t } = useLang();
  const list = experts.filter((e) => e.field === field);
  if (!list.length) return null;
  return <section className="block"><SectionHead title={t("خبراء في هذا المجال", "Experts in this field")} /><div className="grid-experts">{list.map((e) => <ExpertCard key={e.id} expert={e} />)}</div></section>;
}
function ProgrammePage({ p }: { p: Programme }) {
  const { t, pick, count, minutes, money, n } = useLang();
  const started = Boolean(useStore().progress[p.id]);
  const field = fieldOf(p.field);
  return (
    <>
      <Seo title={pick(p.title)} description={pick(p.summary)} noindex />
      <header className="detail-head"><div className="wrap detail-grid">
        <div><Crumbs trail={[{ label: t("الدورات", "Courses"), to: "/courses" }, { label: pick(field), to: `/courses?field=${field.id}` }, { label: pick(p.title) }]} />
          <h1><Words text={pick(p.title)} /></h1><p className="lead">{pick(p.summary)}</p><p className="meta"><DemoTag /><span>{count("lesson", 6)}</span><span>{minutes(p.minutes)}</span></p></div>
        <div className="head-art"><FieldTile field={p.field} /><Voiceprint seed={p.id} bars={33} className="big" /></div>
      </div></header>
      <div className="wrap page-body detail-grid">
        <div>
          <h2>{t("محتوى الدورة", "Course content")}</h2>
          <ol className="outline">{p.modules.map((mod, i) => <li key={i}><span className="step-no">{n(i + 1)}</span><div><h3>{pick(mod.title)}</h3><p className="dim">{count("lesson", mod.lessons)}</p></div></li>)}</ol>
          <h2>{t("قبل أن تسجّل", "Before you register")}</h2>
          <ul className="facts"><li><Icon name="wallet" />{t("يبقى المبلغ محجوزًا حتى تأكيد التنفيذ.", "Your payment is held until delivery is confirmed.")}</li><li><Icon name="rosette" />{t("الشهادة، إن وُجدت، يصدرها المحاضر لا نُبرا.", "A certificate, if offered, is issued by the lecturer, not NUBRA.")}</li><li><Icon name="users" />{t("تسجيل المجموعة (٥ مدفوعة + ١ مجاني) متاح حيث يفعّله المحاضر.", "Group registration (5 paid + 1 free) applies where the lecturer enables it.")}</li></ul>
        </div>
        <aside className="buy-box"><p className="price-lg">{money(p.price)}</p>
          {started ? <ButtonLink to={`/learn/courses/${p.id}`} size="lg" arrow>{t("تابع في مساحتك", "Continue in your workspace")}</ButtonLink>
            : <Button size="lg" onClick={() => actions.startProgramme(p.id, p.title)}>{t("أضفها إلى تعلّمي", "Add to my learning")}</Button>}
          <p className="dim">{started ? t("أُضيفت في هذا المتصفح. لم يتم أي تسجيل أو دفع.", "Added in this browser. No registration or payment took place.") : t("تجربة مجانية لمتابعة الدروس، بلا تسجيل أو دفع.", "A free trial of lesson tracking. No registration or payment.")}</p>
          <AtLaunch>{t("التسجيل والدفع", "Registration and payment")}</AtLaunch></aside>
      </div>
      <div className="wrap"><FieldExperts field={p.field} /></div>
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
          <h2>{t("عن هذا العنوان", "About this title")}</h2>
          <p className="prose">{t("هذا عنوان في كتالوج نُبرا، ولم يُنشر له موعد بعد. عندما يقدّمه خبير ستجد هنا الأهداف والمحتوى والسعر والموعد والحقيبة التدريبية، ومن سيصدر الشهادة إن وُجدت.", "This is a title in the NUBRA catalogue and has no scheduled offering yet. When an expert publishes it, this page will show the objectives, content, price, schedule, training package, and who issues the certificate, if any.")}</p>
          <h2>{t("هل تحتاجه الآن؟", "Need it sooner?")}</h2>
          <ul className="choices"><li><L to={`/organisations?field=${c.field}&topic=${encodeURIComponent(c[lang])}#request`}><Icon name="building" /><span><b>{t("جهّز طلبًا لمؤسستك", "Prepare a request for your organisation")}</b><small>{t("حدد الصيغة والموعد والميزانية", "Set the format, timing, and budget")}</small></span><Icon name="arrow" size={18} /></L></li>
            <li><L to={`/studio/courses/new?title=${c.id}`}><Icon name="bookPlus" /><span><b>{t("أنت خبير؟ جهّز هذه الدورة", "Are you an expert? Prepare this course")}</b><small>{t("يبدأ النموذج بالعنوان والمجال معبّأين", "The form starts with the title and field filled in")}</small></span><Icon name="arrow" size={18} /></L></li></ul>
        </div>
        <aside className="buy-box"><h2>{t("تابع هذا العنوان", "Keep this title")}</h2><SaveButton kind="courses" id={c.id} title={c} full /><p className="dim">{t("تجده في «تعلّمي» في هذا المتصفح.", "You will find it under My learning in this browser.")}</p></aside>
      </div>
      <div className="wrap"><FieldExperts field={c.field} /><section className="block"><SectionHead title={t("عناوين قريبة", "Related titles")} action={<ButtonLink to={`/courses?field=${field.id}`} variant="quiet" arrow>{t("كل المجال", "The whole field")}</ButtonLink>} /><ul className="course-list">{related.map((x) => <CourseRow key={x.id} course={x} />)}</ul></section></div>
    </>
  );
}

export function ExpertProfile() {
  const { id } = useParams();
  const { t, pick, count, n, money, minutes } = useLang();
  const e = findExpert(id);
  if (!e) return <NotFound />;
  const rec = recommendation(e), field = fieldOf(e.field);
  const near = courses.filter((c) => c.field === e.field).slice(0, 4);
  return (
    <>
      <Seo title={pick(e.name)} description={pick(e.title)} noindex />
      <header className="detail-head"><div className="wrap detail-grid">
        <div><Crumbs trail={[{ label: t("الخبراء", "Experts"), to: "/experts" }, { label: pick(e.name) }]} />
          <h1><Words text={pick(e.name)} /></h1><p className="lead">{pick(e.title)}</p>
          <p className="meta"><DemoTag /><Stars value={rating(e)} reviews={e.reviews.length} /><span>{pick(e.city)}</span><span>{count("year", e.years)}</span></p>
          <p className="chips"><Badge on={e.badges.identity}>{t("الهوية", "Identity")}</Badge><Badge on={e.badges.qualification}>{t("المؤهل", "Qualification")}</Badge><Badge on={e.badges.experience}>{t("الخبرة", "Experience")}</Badge></p></div>
        <div className="head-art"><Voiceprint seed={e.id} bars={33} className="big" /></div>
      </div></header>
      <div className="wrap page-body detail-grid">
        <div>
          <h2>{t("نبذة", "About")}</h2><p className="prose">{pick(e.bio)}</p>
          <h2>{t("الخدمات", "Services")}</h2>
          <ul className="services">{e.services.map((s) => <li key={s.title.en}><div><h3>{pick(s.title)}</h3><p className="dim">{minutes(s.minutes)}</p></div><span className="price">{money(s.price)}</span></li>)}</ul>
          <h2>{t("تقييمات تجريبية", "Demo reviews")}</h2>
          <ul className="reviews">{e.reviews.map((r) => <li key={r.text.en}><Stars value={r.stars} /><p>{pick(r.text)}</p></li>)}</ul>
        </div>
        <aside className="stack">
          <div className="buy-box"><p className={e.available ? "avail" : "avail off"}>{e.available ? t("متاح للحجز", "Available to book") : t("غير متاح حاليًا", "Currently unavailable")}</p>
            <SaveButton kind="experts" id={e.id} title={e.name} full /><AtLaunch>{t("حجز الجلسات والمراسلة", "Booking and messaging")}</AtLaunch></div>
          <div className="side-note"><h2>{t("الطريق إلى التوصية", "Progress to Recommended")}</h2><p className="dim">{t("ثلاثة شروط معًا، تُحسب تلقائيًا ولا تُشترى.", "Three conditions together, calculated automatically and never bought.")}</p>
            <ul className="conditions"><li className={rec.average >= RECOMMENDATION.minAverage ? "met" : ""}><Icon name={rec.average >= RECOMMENDATION.minAverage ? "check" : "minus"} size={18} />{t(`المتوسط ${n(rec.average, 1)} من ${n(4.5, 1)} المطلوبة`, `Average ${n(rec.average, 1)}, needs 4.5`)}</li>
              <li className={rec.positive >= RECOMMENDATION.minPositive ? "met" : ""}><Icon name={rec.positive >= RECOMMENDATION.minPositive ? "check" : "minus"} size={18} />{t(`التقييمات الإيجابية ${n(rec.positive)} من ${n(10)}`, `${rec.positive} of 10 positive reviews`)}</li>
              <li className={rec.badges === 3 ? "met" : ""}><Icon name={rec.badges === 3 ? "check" : "minus"} size={18} />{t(`الشارات ${n(rec.badges)} من ${n(3)}`, `${rec.badges} of 3 badges`)}</li></ul></div>
        </aside>
      </div>
      <div className="wrap"><section className="block"><SectionHead title={t(`عناوين في مجال ${field.ar}`, `Titles in ${field.en}`)} action={<ButtonLink to={`/courses?field=${field.id}`} variant="quiet" arrow>{t("كل المجال", "The whole field")}</ButtonLink>} /><ul className="course-list">{near.map((c) => <CourseRow key={c.id} course={c} />)}</ul></section></div>
    </>
  );
}
