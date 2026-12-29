import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Icon } from "../../components/Icon";
import { SearchForm } from "../../components/site";
import { toast } from "../../components/toast";
import { Accordion, Button, ButtonLink, Counter, Input, L, PageHead, Reveal, SectionHead, Select, Textarea, type Topic } from "../../components/ui";
import { courses, fields } from "../../data";
import { faq, trustRules } from "../../data/rules";
import { useLang, withLang } from "../../lib/i18n";
import { Seo } from "../../lib/seo";
import { actions } from "../../lib/store";
import { MoneyPath } from "./Home";

export function About() {
  const { t } = useLang();
  return (
    <>
      <Seo title={t("عن نُبرا", "About NUBRA")} description={t("منصة خبرة أكاديمية ومهنية، عُمان أولًا.", "An academic and professional expertise platform, Oman first.")} />
      <PageHead title={t("للخبرة العُمانية صوت يستحق أن يُسمع", "Omani expertise deserves to be heard")} lead={t("نُبرا منصة عُمانية أولًا، تصل الأكاديميين والخبراء الموثّقين بالأفراد والمؤسسات.", "NUBRA is an Oman-first platform connecting verified academics and experts with individuals and organisations.")} trail={[{ label: t("عن نُبرا", "About NUBRA") }]} />
      <section className="band"><div className="wrap about-mark"><img src="/logo.png" alt={t("شعار نُبرا: موجة صوتية خضراء تعلوها نبرة ذهبية", "The NUBRA mark: a green sound wave with one raised gold accent")} width="1080" height="1080" loading="lazy" />
        <div className="prose"><h2>{t("الاسم والشعار", "The name and the mark")}</h2><p>{t("النبرة هي ما يميّز صوتًا عن آخر. لذلك شعارنا موجة صوتية ترتفع فيها نبرة واحدة بلون الذهب: الخبرة التي تُسمع وسط الأصوات.", "A nubra is the tone that sets one voice apart. Our mark is a sound wave in which a single accent rises in gold: the expertise you can hear among many voices.")}</p>
          <p>{t("ولهذا يحمل كل خبير وكل دورة هنا بصمة صوتية خاصة، مرسومة بالطريقة نفسها.", "That is why every expert and course here carries its own voiceprint, drawn the same way.")}</p></div></div></section>
      <section className="band band-cream"><div className="wrap"><h2>{t("ما الذي نلتزم به", "What we commit to")}</h2>
        <Reveal as="ul" className="commit" stagger><li><h3>{t("لغتان بجودة واحدة", "Two languages, one quality")}</h3><p>{t("العربية والإنجليزية تُكتبان معًا، ولا تكون إحداهما ترجمة لاحقة.", "Arabic and English are written together. Neither is an afterthought translation.")}</p></li>
          <li><h3>{t("توثيق واضح", "Verification you can read")}</h3><p>{t("نقول ما الذي تحققنا منه تحديدًا: الهوية أو المؤهل أو الخبرة.", "We state exactly what was checked: identity, qualification, or experience.")}</p></li>
          <li><h3>{t("عُمان أولًا", "Oman first")}</h3><p>{t("من حاجات السوق العُماني نبدأ، ونصل إليك بعملتك أينما كنت.", "We start from the needs of the Omani market and reach you in your own currency.")}</p></li></Reveal></div></section>
      <section className="band"><div className="wrap figures"><div><p className="big-figure"><Counter value={courses.length} /></p><p>{t("عنوان دورة في الكتالوج", "course titles in the catalogue")}</p></div><div><p className="big-figure"><Counter value={fields.length} /></p><p>{t("مجالًا أكاديميًا ومهنيًا", "academic and professional fields")}</p></div><div><p className="big-figure"><Counter value={2} /></p><p>{t("لغتان كاملتان", "complete languages")}</p></div></div></section>
    </>
  );
}
export function Trust() {
  const { t, pick } = useLang();
  return (
    <>
      <Seo title={t("الثقة والحماية", "Trust & safety")} description={t("قواعد نُبرا لحماية المتعلم والخبير من أول حجز.", "The rules that protect learners and experts from the first booking.")} />
      <PageHead title={t("الثقة والحماية", "Trust & safety")} lead={t("قواعد واضحة تحمي الطرفين من أول حجز.", "Clear rules that protect both sides from the first booking.")} trail={[{ label: t("الثقة والحماية", "Trust & safety") }]} />
      <section className="band"><div className="wrap"><SectionHead title={t("مسار المبلغ", "The path of a payment")} /><MoneyPath /></div></section>
      <section className="band band-cream"><div className="wrap"><SectionHead title={t("القواعد الست", "The six rules")} /><Reveal as="ul" className="rules" stagger>{trustRules.map((r) => <li key={r.title.en}><Icon name={r.icon} size={26} /><div><h3>{pick(r.title)}</h3><p>{pick(r.body)}</p></div></li>)}</Reveal></div></section>
      <section className="band"><div className="wrap split"><div><h2>{t("كيف نتحقق من الخبير", "How we verify an expert")}</h2><p className="dim">{t("ثلاث شارات، وثلاثة أسئلة مختلفة.", "Three badges answering three different questions.")}</p></div>
        <dl className="defs"><div><dt>{t("الهوية", "Identity")}</dt><dd>{t("هل هذا هو الشخص فعلًا؟ تحقق منفصل عن بقية الشارات.", "Is this really the person? Checked separately from the other badges.")}</dd></div><div><dt>{t("المؤهل", "Qualification")}</dt><dd>{t("هل يطابق المؤهل المُدّعى الشهادات المرفوعة؟ إن كان أعلى منها يتوقف النشر والحجز والصرف حتى التصحيح.", "Does the claimed qualification match the uploaded certificates? If it exceeds them, publishing, bookings, and payouts stop until it is corrected.")}</dd></div><div><dt>{t("الخبرة", "Experience")}</dt><dd>{t("هل الخبرة المهنية موثّقة؟", "Is the professional experience documented?")}</dd></div></dl></div></section>
    </>
  );
}
export function Faq() {
  const { t, pick } = useLang();
  const groups = [["platform", t("المنصة", "The platform")], ["learners", t("للمتعلمين", "For learners")], ["experts", t("للخبراء والمؤسسات", "For experts and organisations")]] as const;
  return (
    <>
      <Seo title={t("الأسئلة الشائعة", "FAQ")} description={t("إجابات عن الحجز والعملات والمدفوعات والشهادات والتحقق.", "Answers on booking, currencies, payments, certificates, and verification.")} />
      <PageHead title={t("الأسئلة الشائعة", "Frequently asked questions")} trail={[{ label: t("الأسئلة الشائعة", "FAQ") }]} />
      <div className="wrap page-body">{groups.map(([id, name]) => <section key={id} className="split block"><h2>{name}</h2><Accordion items={faq.filter((f) => f.group === id).map((f) => ({ q: pick(f.q), a: pick(f.a) }))} /></section>)}
        <p className="lead">{t("لم تجد إجابتك؟", "Did not find your answer?")} <L to="/contact">{t("تواصل معنا", "Contact us")}</L></p></div>
    </>
  );
}
export function Contact() {
  const { t } = useLang();
  const [topic, setTopic] = useState<Topic | "">("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ready, setReady] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const topics: Record<Topic, string> = { booking: t("حجز دورة أو جلسة أو استشارة", "Booking a course, session, or consultation"), question: t("سؤال عن المنصة", "A question about the platform"), join: t("الانضمام خبيرًا", "Joining as an expert"), organisation: t("طلب مؤسسة", "An organisation request"), problem: t("مشكلة في الموقع", "A problem with the site") };
  /* Request buttons across the site arrive here with the topic and message filled in. */
  const given = useLocation().state as { topic?: Topic; message?: string } | null;
  useEffect(() => { if (given?.topic) setTopic(given.topic); if (given?.message) setMessage(given.message); }, [given]);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!topic) next.topic = t("اختر موضوعًا.", "Choose a topic.");
    if (name.trim().length < 2) next.name = t("اكتب اسمك.", "Enter your name.");
    if (message.trim().length < 10) next.message = t("اكتب رسالة من ١٠ أحرف على الأقل.", "Write a message of at least 10 characters.");
    setErrors(next);
    if (Object.keys(next).length) { requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()); return; }
    const text = `${topics[topic as Topic]}\n${name.trim()}\n\n${message.trim()}`;
    setReady(text);
    try { await navigator.clipboard.writeText(text); toast(t("نُسخت الرسالة.", "Message copied.")); } catch { toast(t("تعذّر النسخ التلقائي. انسخ النص من المربع.", "Automatic copy failed. Copy the text from the box.")); }
  };
  return (
    <>
      <Seo title={t("تواصل معنا", "Contact")} description={t("تواصل مع فريق نُبرا.", "Get in touch with the NUBRA team.")} />
      <PageHead title={t("تواصل معنا", "Contact")} lead={t("نتحدث معك على إنستغرام. اكتب رسالتك هنا، انسخها، ثم أرسلها إلينا هناك.", "We talk with you on Instagram. Write your message here, copy it, then send it to us there.")} trail={[{ label: t("تواصل معنا", "Contact") }]} />
      <div className="wrap page-body contact">
        <form ref={form} noValidate onSubmit={submit} className="form">
          <Select label={t("الموضوع", "Topic")} value={topic} error={errors.topic} onChange={(e) => setTopic(e.target.value as Topic)}><option value="">{t("اختر", "Choose")}</option>{Object.entries(topics).map(([k, x]) => <option key={k} value={k}>{x}</option>)}</Select>
          <Input label={t("الاسم", "Name")} autoComplete="name" value={name} error={errors.name} onChange={(e) => setName(e.target.value)} />
          <Textarea label={t("الرسالة", "Message")} rows={6} value={message} error={errors.message} onChange={(e) => setMessage(e.target.value)} />
          <Button type="submit" size="lg" icon="copy">{t("انسخ الرسالة", "Copy the message")}</Button>
          {ready && <div className="ready" role="status"><h2>{t("رسالتك جاهزة. بقي أن ترسلها", "Your message is ready. One step left: send it")}</h2><pre>{ready}</pre><a className="btn btn-secondary btn-md" href="https://www.instagram.com/nubra.intl" target="_blank" rel="noopener"><span>{t("افتح إنستغرام وألصقها", "Open Instagram and paste it")}</span><Icon name="arrow" size={18} /></a></div>}
        </form>
        <aside className="side-note"><h2>{t("حسابنا", "Our account")}</h2><p><a href="https://www.instagram.com/nubra.intl" target="_blank" rel="noopener" dir="ltr">Instagram @nubra.intl</a></p><p className="dim">{t("ربما تجد إجابتك في", "Your answer may already be in the")} <L to="/faq">{t("الأسئلة الشائعة", "FAQ")}</L>.</p></aside>
      </div>
    </>
  );
}
/** Entry point to the two authenticated-style areas. */
export function Workspace() {
  const { t, lang } = useLang();
  const navigate = useNavigate();
  const open = (role: "learner" | "expert") => { actions.setRole(role); navigate(withLang(lang, role === "learner" ? "/learn" : "/studio")); };
  return (
    <>
      <Seo title={t("مساحتي", "My workspace")} noindex />
      <PageHead title={t("أي مساحة تريد أن تفتح؟", "Which workspace do you want to open?")} lead={t("ابدأ مباشرة بلا حساب. ما تحفظه يبقى على هذا الجهاز وحده.", "Start right away, with no account. What you save stays on this device only.")} trail={[{ label: t("مساحتي", "My workspace") }]} />
      <div className="wrap page-body doors">
        <button type="button" onClick={() => open("learner")}><Icon name="book" size={30} /><b>{t("مساحة المتعلم", "Learner workspace")}</b><span>{t("دوراتك وتقدمك وجلساتك والاستشارات التي حفظتها.", "Your courses, progress, sessions, and saved consultations.")}</span><Icon name="arrow" /></button>
        <button type="button" onClick={() => open("expert")}><Icon name="briefcase" size={30} /><b>{t("استوديو الخبير", "Expert studio")}</b><span>{t("إنشاء الدورات والعروض والتحقق والمالية.", "Course creation, proposals, verification, and finance.")}</span><Icon name="arrow" /></button>
      </div>
    </>
  );
}
export function NotFound() {
  const { t } = useLang();
  return (
    <div className="wrap not-found"><Seo title={t("الصفحة غير موجودة", "Page not found")} noindex status={404} />
      <h1>{t("لم نجد هذه الصفحة", "We could not find this page")}</h1><p className="lead">{t("ربما تغيّر الرابط. ابحث عمّا تريد، أو عد إلى الرئيسية.", "The link may have changed. Search for what you need, or go back home.")}</p><SearchForm /><ButtonLink to="/" variant="quiet">{t("العودة للرئيسية", "Back to home")}</ButtonLink></div>
  );
}
