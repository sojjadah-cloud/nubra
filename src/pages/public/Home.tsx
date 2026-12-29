import { useState } from "react";
import { SearchForm } from "../../components/site";
import { ConsultationCard, LiveRow, ProgrammeCard } from "../../components/cards";
import { FieldTile, TileWave, Words } from "../../components/Tiles";
import { Voiceprint } from "../../components/Wave";
import { Icon } from "../../components/Icon";
import { ButtonLink, Counter, L, Reveal, SectionHead, Tabs } from "../../components/ui";
import { consultations, courses, fields, live, programmes } from "../../data";
import { trustRules } from "../../data/rules";
import { useLang } from "../../lib/i18n";
import { findCountry } from "../../lib/currency";
import { Seo } from "../../lib/seo";
import { actions, useStore } from "../../lib/store";

const peak = Math.max(...fields.map((f) => f.count));

const journeys = {
  learner: [
    [{ ar: "ابحث بلغتك", en: "Search in your language" }, { ar: "بالعربية أو الإنجليزية أو بالاختصار: «الذكاء الاصطناعي» وAI يعطيان النتيجة نفسها.", en: "Arabic, English, or an abbreviation: الذكاء الاصطناعي and AI find the same results." }],
    [{ ar: "اختر خبيرًا تعرف ما وُثّق عنه", en: "Choose an expert by what is verified" }, { ar: "ترى شارات الهوية والمؤهل والخبرة كلًّا على حدة.", en: "Identity, qualification, and experience are shown separately." }],
    [{ ar: "احجز وتعلّم", en: "Book and learn" }, { ar: "يبقى المبلغ محجوزًا حتى تأكيد التنفيذ، وتتواصل مع الخبير داخل نُبرا.", en: "Your payment is held until delivery is confirmed, and you message the expert inside NUBRA." }],
  ],
  expert: [
    [{ ar: "أكمل ملفك", en: "Complete your profile" }, { ar: "الانضمام مجاني، ويمكنك الحفظ كمسودة في أي وقت.", en: "Joining is free, and you can save a draft at any time." }],
    [{ ar: "اجتز التحقق الأكاديمي", en: "Pass academic verification" }, { ar: "مقارنة اتساق بين مؤهلك وشهاداتك، ثم مراجعة بشرية.", en: "Your qualification is checked against your certificates, then reviewed by a person." }],
    [{ ar: "انشر واستلم مستحقاتك", en: "Publish and get paid" }, { ar: "دورات وجلسات وفرص مؤسسية، ويُصرف صافي المبلغ بعد تأكيد التنفيذ.", en: "Courses, sessions, and institutional work. The net amount is paid out once delivery is confirmed." }],
  ],
  organisation: [
    [{ ar: "صِف الحاجة", en: "Describe the need" }, { ar: "التخصص والموضوع والموعد والميزانية في طلب واحد.", en: "Field, topic, timing, and budget in one request." }],
    [{ ar: "قارن العروض بهدوء", en: "Compare proposals calmly" }, { ar: "خبراء موثّقون يناسبون طلبك، وعروض خاصة وقائمة مختصرة.", en: "Verified experts matched to your request, private proposals, and a shortlist." }],
    [{ ar: "تعاقد بدفع محمي", en: "Contract with protected payment" }, { ar: "تدفع المؤسسة المبلغ مقدمًا إلى الحجز، ويُصرف للخبير بعد التنفيذ والتأكيد.", en: "The organisation pays into holding first. The expert is paid after delivery and confirmation." }],
  ],
};
type Who = keyof typeof journeys;

export function Home() {
  const { t, pick, n, lang, count } = useLang();
  const [who, setWho] = useState<Who>("learner");
  const schedule = live.slice().sort((a, b) => a.time.localeCompare(b.time));
  return (
    <>
      <Seo title={t("NUBRA نُبرا — للخبرةِ صوتٌ يُسمَع", "NUBRA — Where Expertise Finds Its Voice")} />
      <section className="hero"><div className="wrap hero-grid">
        <div className="hero-copy">
          <h1><Words text={t("للخبرةِ صوتٌ يُسمَع", "Where Expertise Finds Its Voice")} lit={t("صوتٌ", "Voice")} /></h1>
          <p className="lead">{t("منصة عُمانية تصلك بأكاديميين وخبراء موثّقين: استشارات وجلسات مباشرة ومحاضرات مسجلة ودورات، بالعربية والإنجليزية.", "An Omani platform that connects you with verified academics and experts through consultations, live sessions, recorded lectures, and courses, in Arabic and English.")}</p>
          <SearchForm />
          <p className="hero-try">{t("جرّب:", "Try:")} {[["AI", "AI"], ["الأمن السيبراني", "Cybersecurity"], ["العقود", "Contracts"]].map(([ar, en]) => <L key={en} to={`/explore?q=${encodeURIComponent(t(ar!, en!))}`}>{t(ar!, en!)}</L>)}</p>
        </div>
        <TileWave />
      </div></section>
      <section className="facts-band" aria-label={t("نُبرا في سطر", "NUBRA at a glance")}><ul className="wrap">
        {[[n(courses.length), t("عنوان دورة", "course titles")], [n(fields.length), t("مجالًا للمعرفة", "fields of knowledge")], [t("لغتان", "2 languages"), t("العربية والإنجليزية", "Arabic and English")], [t("دفع محمي", "Held payment"), t("حتى تأكيد التنفيذ", "until delivery is confirmed")]].map(([a, b]) => <li key={b}><b>{a}</b><span>{b}</span></li>)}
      </ul></section>

      <section className="band"><div className="wrap">
        <SectionHead title={t("استشارة في صميم تخصصك", "Consultations in your field")} note={t("جلسة خاصة لك أو لفريقك، بسعر واضح ومدة محددة.", "A private session for you or your team, with a clear price and length.")} action={<ButtonLink to="/experts" variant="quiet" arrow>{t("كل الاستشارات", "All consultations")}</ButtonLink>} />
        <Reveal className="grid-experts" stagger>{consultations.slice(0, 4).map((c) => <ConsultationCard key={c.id} consultation={c} />)}</Reveal>
      </div></section>

      <section className="band band-cream"><div className="wrap index-layout">
        <div className="index-intro">
          <h2>{t("كتالوج يغطي ما تحتاجه المؤسسات والأفراد", "A catalogue built around what people and institutions need")}</h2>
          <p className="big-figure"><Counter value={courses.length} /><span>{t(`عنوان دورة في ${count("field", fields.length)}`, `course titles across ${fields.length} fields`)}</span></p>
          <ButtonLink to="/courses" variant="secondary" arrow>{t("تصفّح الكتالوج", "Browse the catalogue")}</ButtonLink>
        </div>
        <Reveal as="ul" className="field-index" stagger>
          {fields.slice().sort((a, b) => b.count - a.count).map((f) => <li key={f.id}><L to={`/courses?field=${f.id}`}><FieldTile field={f.id} /><span>{f[lang]}<i style={{ "--w": `${(f.count / peak) * 100}%` } as React.CSSProperties} /></span><b>{n(f.count)}</b></L></li>)}
        </Reveal>
      </div></section>

      <section className="band"><div className="wrap">
        <SectionHead title={t("دورات منظمة بوحدات ودروس", "Structured courses, module by module")} action={<ButtonLink to="/courses" variant="quiet" arrow>{t("كل الدورات", "All courses")}</ButtonLink>} />
        <Reveal className="grid-programmes" stagger>{programmes.map((p, i) => <ProgrammeCard key={p.id} programme={p} lead={i === 0} />)}</Reveal>
      </div></section>

      <section className="band band-line"><div className="wrap">
        <SectionHead title={t("جلسات مباشرة مع الخبراء", "Live sessions with experts")} note={t("المواعيد بتوقيت مسقط. اطلب مقعدك ونتفق معك على التاريخ.", "Times are Muscat time. Request a seat and we will agree the date with you.")} action={<ButtonLink to="/live" variant="quiet" arrow>{t("كل الجلسات", "All sessions")}</ButtonLink>} />
        <Reveal as="ul" className="live-list tickets" stagger>{schedule.map((s) => <LiveRow key={s.id} session={s} />)}</Reveal>
      </div></section>

      <section className="band band-green"><div className="wrap why">
        <h2>{t("لماذا نُبرا؟ لأن الثقة قاعدة مكتوبة", "Why NUBRA? Because trust is a written rule")}</h2>
        <ul className="stack-cards">{trustRules.slice(0, 3).map((r, i) => <li key={r.title.en} style={{ "--i": i } as React.CSSProperties}><Icon name={(["lock", "shield", "users"] as const)[i]!} size={34} /><h3>{pick(r.title)}</h3><p>{pick(r.body)}</p></li>)}</ul>
      </div></section>

      <section className="band"><div className="wrap how">
        <div><h2>{t("كيف تعمل المنصة؟", "How the platform works")}</h2><p className="dim">{t("ثلاث خطوات، تختلف بحسب من أنت.", "Three steps, depending on who you are.")}</p></div>
        <div>
          <Tabs label={t("اختر دورك", "Choose your role")} value={who} onChange={setWho} tabs={[{ id: "learner", label: t("متعلم", "Learner") }, { id: "expert", label: t("خبير", "Expert") }, { id: "organisation", label: t("مؤسسة", "Organisation") }]}>
            <ol className="journey" key={who}>{journeys[who].map(([title, body], i) => <li key={i}><span className="step-no">{n(i + 1)}</span><div><h3>{pick(title!)}</h3><p>{pick(body!)}</p></div></li>)}</ol>
          </Tabs>
        </div>
      </div></section>

      <section className="band band-cream"><div className="wrap spotlight">
        <div className="spotlight-voice"><Voiceprint seed="nubra-expert" bars={39} className="big" /></div>
        <div>
          <h2>{t("خبرتك تستحق أن تُسمع", "Your expertise deserves to be heard")}</h2>
          <p className="lead">{t("الانضمام مجاني. ثلاث شارات منفصلة تقول للمتعلم ما وُثّق عنك بالضبط.", "Joining is free. Three separate badges tell learners exactly what has been verified about you.")}</p>
          <div className="spot-card"><ul className="facts"><li><Icon name="user" /><span><b>{t("الهوية", "Identity")}</b> {t("أنت من تقول إنك هو.", "You are who you say you are.")}</span></li><li><Icon name="rosette" /><span><b>{t("المؤهل", "Qualification")}</b> {t("مؤهلك يطابق شهاداتك.", "Your qualification matches your certificates.")}</span></li><li><Icon name="briefcase" /><span><b>{t("الخبرة", "Experience")}</b> {t("مسيرتك المهنية موثّقة.", "Your professional record is documented.")}</span></li></ul>
            <div className="row"><ButtonLink to="/studio" arrow>{t("افتح استوديو الخبير", "Open the expert studio")}</ButtonLink><ButtonLink to="/trust" variant="quiet">{t("كيف نتحقق؟", "How we verify")}</ButtonLink></div></div>
        </div>
      </div></section>

      <MoneyStory />

      <Currencies />

      <section className="band cta-band"><div className="wrap">
        <div><h2>{t("ابدأ من حيث أنت", "Start from where you are")}</h2><p>{t("احفظ ما يهمك، أو شارك خبرتك في دورتك الأولى.", "Save what interests you, or share your expertise in a first course.")}</p></div>
        <div className="row"><ButtonLink to="/explore" variant="primary" size="lg">{t("ابحث عن دورة أو استشارة", "Find a course or consultation")}</ButtonLink><ButtonLink to="/studio/courses/new" variant="secondary" size="lg">{t("جهّز دورتك", "Prepare your course")}</ButtonLink></div>
      </div></section>
    </>
  );
}
const shown = ["OM", "SA", "AE", "QA", "BH", "KW", "EG", "GB"];
/** Pick a country and the whole site changes currency; the price beside it is a real one. */
function Currencies() {
  const { t, lang, country, money, pick, currencyName } = useLang();
  const { settings } = useStore();
  const sample = consultations[0]!.services[0]!;
  return (
    <section className="band band-line"><div className="wrap currencies">
      <div><h2>{t("أسعار بعملة دولتك", "Prices in your own currency")}</h2><p className="lead">{t("نعرف دولتك من توقيت جهازك ونعرض كل سعر بعملتها. تتصفح من بلد آخر؟ غيّرها من هنا.", "We read your country from your device's time zone and show every price in its currency. Browsing from elsewhere? Change it here.")}</p>
        <div className="country-chips" role="group" aria-label={t("اختر الدولة", "Choose a country")}>{shown.map((id) => <button key={id} type="button" aria-pressed={country === id} onClick={() => actions.saveSettings({ ...settings, country: id })}>{findCountry(id)![lang]}</button>)}</div></div>
      <div className="currency-card" aria-live="polite"><p>{pick(sample.title)}</p><p className="price-lg" key={country}>{money(sample.price)}</p><p>{currencyName()}</p></div>
    </div></section>
  );
}
function useMoneySteps(expert: boolean) {
  const { t } = useLang();
  return [
    [expert ? t("يدفع المشارك أو المؤسسة", "The buyer pays") : t("تدفع", "You pay"), t("عند الحجز أو توقيع العقد.", "At booking or when the contract is signed.")],
    [t("نُبرا تحجز المبلغ", "NUBRA holds it"), expert ? t("مضمون لك قبل أن تبدأ.", "It is secured before you start.") : t("لا يصل إلى الخبير بعد.", "It has not reached the expert.")],
    [t("تُنفّذ الخدمة وتُؤكَّد", "Delivery is confirmed"), t("جلسة أو دورة أو مرحلة من عقد.", "A session, a course, or a contract milestone.")],
    [expert ? t("يُصرف لك الصافي", "You receive the net amount") : t("يُصرف للخبير", "The expert is paid"), expert ? t("مع فاتورة. وإن لم تُنفّذ الخدمة يعود المبلغ إلى الدافع.", "With an invoice. If the service is not delivered, the buyer is refunded.") : t("وإن لم تُنفّذ الخدمة يعود المبلغ إليك.", "If the service is not delivered, the money returns to you.")],
  ];
}
const stepIcon = ["wallet", "lock", "live", "check"] as const;
/** The payment path told by scrolling: the section stays in place while the money moves along it. */
function MoneyStory() {
  const { t, currencySign } = useLang();
  const steps = useMoneySteps(false);
  return (
    <section className="story"><div className="story-pin"><div className="wrap">
      <SectionHead title={t("أين يذهب مبلغك؟", "Where does your money go?")} note={t("المسار نفسه لكل حجز ولكل عقد.", "The same path for every booking and every contract.")} action={<ButtonLink to="/trust" variant="outline-light" arrow>{t("كل قواعد الثقة", "All trust rules")}</ButtonLink>} />
      <div className="story-track">
        <span className="rail" aria-hidden="true"><span><i>{currencySign}</i></span></span>
        <ol>{steps.map(([a, b], i) => <li key={i} className={`story-step step-${i}`}><Icon name={stepIcon[i]!} size={30} /><h3>{a}</h3><p>{b}</p></li>)}</ol>
      </div>
    </div></div></section>
  );
}
export function MoneyPath({ expert = false }: { expert?: boolean }) {
  const steps = useMoneySteps(expert);
  return <Reveal as="ol" className="money-path">{steps.map(([a, b], i) => <li key={i} className={i === 1 ? "held" : ""}><span className="dot">{i === 1 ? <Icon name="lock" size={18} /> : i === 3 ? <Icon name="check" size={18} /> : null}</span><h3>{a}</h3><p>{b}</p></li>)}</Reveal>;
}
