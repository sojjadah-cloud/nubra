import { useState } from "react";
import { useParams } from "react-router";
import { CourseRow, ExpertCard, LiveRow, RecordingCard } from "../../components/cards";
import { toast } from "../../components/toast";
import { ActivityList, Panel, Stat, WsPage } from "../../components/workspace";
import { Accordion, AtLaunch, Button, ButtonLink, Check, DemoTag, Empty, Input, L, Modal, Progress } from "../../components/ui";
import { findCourse, findExpert, findProgramme, lessonIds, live, programmes, recordings, type Programme } from "../../data";
import { useLang } from "../../lib/i18n";
import { actions, getState, useStore } from "../../lib/store";
import { NotFound } from "../public/Info";

const present = <T,>(x: T | undefined): x is T => x !== undefined;
function useLearning() {
  const s = useStore();
  const mine = programmes.filter((p) => s.progress[p.id]).map((p) => {
    const ids = lessonIds(p), done = ids.filter((l) => s.progress[p.id]!.includes(l));
    return { p, total: ids.length, done: done.length, percent: (done.length / ids.length) * 100, next: ids.find((l) => !done.includes(l)) };
  });
  return {
    s, mine, titles: s.saved.courses.map(findCourse).filter(present), experts: s.saved.experts.map(findExpert).filter(present),
    sessions: live.filter((x) => s.saved.live.includes(x.id)).sort((a, b) => a.time.localeCompare(b.time)), recorded: recordings.filter((x) => s.saved.recorded.includes(x.id)),
  };
}
const LessonName = ({ p, id }: { p: Programme; id: string }) => {
  const { t, n, pick } = useLang();
  const [mod = 1, les = 1] = id.split(".").map(Number);
  return <>{t(`الدرس ${n(les)}`, `Lesson ${les}`)} · {pick(p.modules[mod - 1]!.title)}</>;
};
function ProgressRow({ item }: { item: ReturnType<typeof useLearning>["mine"][number] }) {
  const { t, pick, n } = useLang();
  const { p, done, total, percent, next } = item;
  return (
    <li className="progress-row"><div><h3><L to={`/learn/courses/${p.id}`}>{pick(p.title)}</L> <DemoTag /></h3><p className="dim">{next ? <>{t("التالي: ", "Next: ")}<LessonName p={p} id={next} /></> : t("أكملت كل الدروس", "All lessons complete")}</p></div>
      <div><Progress value={percent} label={pick(p.title)} /><small>{t(`${n(done)} من ${n(total)} دروس`, `${done} of ${total} lessons`)}</small></div>
      <ButtonLink to={`/learn/courses/${p.id}`} size="sm" variant={next ? "primary" : "secondary"}>{done === 0 ? t("ابدأ", "Start") : next ? t("تابع", "Continue") : t("راجع", "Review")}</ButtonLink></li>
  );
}
const Suggest = () => {
  const { t, pick, count, minutes } = useLang();
  const { mine } = useLearning();
  const rest = programmes.filter((p) => !mine.some((x) => x.p.id === p.id));
  if (!rest.length) return null;
  return <ul className="drafts">{rest.map((p) => <li key={p.id}><div><b><L to={`/courses/${p.id}`}>{pick(p.title)}</L></b><small className="dim">{count("lesson", 6)} · {minutes(p.minutes)}</small></div><Button size="sm" variant="secondary" icon="plus" aria-label={`${t("أضف", "Add")}: ${pick(p.title)}`} onClick={() => actions.startProgramme(p.id, p.title)}>{t("أضف", "Add")}</Button></li>)}</ul>;
};

export function Dashboard() {
  const { t, n } = useLang();
  const { s, mine, titles, experts, sessions, recorded } = useLearning();
  const name = s.settings.name.trim();
  const lessons = mine.reduce((sum, x) => sum + x.done, 0);
  return (
    <WsPage title={name ? t(`أهلًا ${name}`, `Welcome, ${name}`) : t("نظرة عامة", "Overview")} lead={mine.length ? t("أكمل من حيث توقفت.", "Pick up where you left off.") : t("ابدأ بدورة، أو احفظ ما يهمك من الكتالوج.", "Start a course, or save what interests you from the catalogue.")}>
      <dl className="stats"><Stat label={t("دورات بدأتها", "Courses started")} value={n(mine.length)} /><Stat label={t("دروس أكملتها", "Lessons completed")} value={n(lessons)} /><Stat label={t("جلسات محفوظة", "Saved sessions")} value={n(sessions.length)} /><Stat label={t("عناوين وخبراء محفوظون", "Saved titles and experts")} value={n(titles.length + experts.length + recorded.length)} /></dl>
      <div className="ws-grid">
        <Panel title={t("تابع التعلم", "Continue learning")} className="wide">{mine.length ? <ul className="progress-list">{mine.map((x) => <ProgressRow key={x.p.id} item={x} />)}</ul> : <><p className="dim">{t("اختر دورة لتجرّب متابعة الدروس.", "Choose a course to try lesson tracking.")}</p><Suggest /></>}</Panel>
        <Panel title={t("جلسات تتابعها", "Sessions you follow")} action={<L to="/learn/sessions">{t("الكل", "All")}</L>}>{sessions.length ? <ul className="mini-list">{sessions.map((x) => <li key={x.id}><MiniSession id={x.id} /></li>)}</ul> : <p className="dim">{t("لم تحفظ جلسات بعد.", "No saved sessions yet.")} <L to="/live">{t("تصفّح الجلسات", "Browse sessions")}</L></p>}</Panel>
        <Panel title={t("آخر نشاط", "Recent activity")} action={<L to="/learn/notifications">{t("الكل", "All")}</L>}><ActivityOr area="learn" /></Panel>
      </div>
    </WsPage>
  );
}
const MiniSession = ({ id }: { id: string }) => { const { pick, time } = useLang(); const x = live.find((l) => l.id === id)!; return <><b className="num">{time(x.time)}</b><span>{pick(x.title)}</span></>; };
const ActivityOr = ({ area }: { area: "learn" | "studio" }) => { const { t } = useLang(); const has = useStore().activity.some((a) => a.area === area); return has ? <ActivityList area={area} /> : <p className="dim">{t("يظهر هنا ما تحفظه وما تبدأه.", "What you save and start appears here.")}</p>; };

export function MyCourses() {
  const { t } = useLang();
  const { mine, titles } = useLearning();
  return (
    <WsPage title={t("تعلّمي", "My learning")} lead={t("الدورات التي بدأتها والعناوين التي حفظتها.", "Courses you started and titles you saved.")} action={<ButtonLink to="/courses" variant="secondary">{t("تصفّح الدورات", "Browse courses")}</ButtonLink>}>
      <Panel title={t("دوراتي", "My courses")}>{mine.length ? <ul className="progress-list">{mine.map((x) => <ProgressRow key={x.p.id} item={x} />)}</ul> : <Empty icon="book" title={t("لم تبدأ دورة بعد", "You have not started a course yet")}>{t("أضف واحدة من الدورات المنظمة أدناه.", "Add one of the structured courses below.")}</Empty>}<Suggest /></Panel>
      <Panel title={t("عناوين محفوظة", "Saved titles")}>{titles.length ? <ul className="course-list">{titles.map((c) => <CourseRow key={c.id} course={c} />)}</ul> : <p className="dim">{t("احفظ أي عنوان من الكتالوج بعلامة الحفظ.", "Save any catalogue title with the bookmark button.")}</p>}</Panel>
    </WsPage>
  );
}
export function ProgrammeRoom() {
  const { id } = useParams();
  const { t, pick, n } = useLang();
  const s = useStore();
  const [confirm, setConfirm] = useState(false);
  const p = findProgramme(id);
  if (!p) return <NotFound />;
  const parent = { label: t("تعلّمي", "My learning"), to: "/learn/courses" };
  const done = s.progress[p.id];
  if (!done) return <WsPage title={pick(p.title)} parent={parent}><Empty icon="book" title={t("هذه الدورة ليست في تعلّمك", "This course is not in your learning")} action={<Button onClick={() => actions.startProgramme(p.id, p.title)}>{t("أضفها وابدأ", "Add it and start")}</Button>} /></WsPage>;
  const total = lessonIds(p).length;
  return (
    <WsPage title={pick(p.title)} parent={parent} lead={<><DemoTag /> {t("علّم كل درس عند إنهائه. فيديوهات الدروس تُضاف عند الإطلاق.", "Mark each lesson when you finish it. Lesson videos are added at launch.")}</>} action={<Button variant="quiet" icon="trash" onClick={() => setConfirm(true)}>{t("أزلها من تعلّمي", "Remove from my learning")}</Button>}>
      <div className="room-progress"><Progress value={(done.length / total) * 100} label={t("تقدمك", "Your progress")} /><p role="status">{done.length === total ? t("أكملت الدورة. الشهادة، إن وُجدت، يصدرها المحاضر.", "Course complete. A certificate, if offered, comes from the lecturer.") : t(`${n(done.length)} من ${n(total)} دروس`, `${done.length} of ${total} lessons`)}</p></div>
      {p.modules.map((mod, mi) => <Panel key={mi} title={`${n(mi + 1)}. ${pick(mod.title)}`}><div className="lessons">{Array.from({ length: mod.lessons }, (_, li) => { const lesson = `${mi + 1}.${li + 1}`; return <Check key={lesson} label={t(`الدرس ${n(li + 1)}`, `Lesson ${li + 1}`)} checked={done.includes(lesson)} onChange={() => actions.toggleLesson(p.id, lesson)} />; })}</div></Panel>)}
      <Modal open={confirm} onClose={() => setConfirm(false)} title={t("إزالة الدورة؟", "Remove this course?")}><p>{t("سيُحذف تقدمك في هذه الدورة من هذا المتصفح.", "Your progress in this course will be deleted from this browser.")}</p><div className="row"><Button onClick={() => { setConfirm(false); actions.leaveProgramme(p.id); }}>{t("أزل الدورة", "Remove the course")}</Button><Button variant="quiet" onClick={() => setConfirm(false)}>{t("إلغاء", "Cancel")}</Button></div></Modal>
    </WsPage>
  );
}
export function Sessions() {
  const { t } = useLang();
  const { sessions } = useLearning();
  return <WsPage title={t("جلساتي القادمة", "Upcoming sessions")} lead={t("الجلسات التي تتابعها. تُعلن التواريخ عند فتح الحجز.", "Sessions you follow. Dates are announced when booking opens.")}>
    {sessions.length ? <ul className="live-list">{sessions.map((x) => <LiveRow key={x.id} session={x} summary />)}</ul> : <Empty icon="live" title={t("لا توجد جلسات محفوظة", "No saved sessions")} action={<ButtonLink to="/live">{t("تصفّح الجلسات", "Browse sessions")}</ButtonLink>} />}
    <AtLaunch>{t("تأكيد المقعد والتذكيرات", "Seat confirmation and reminders")}</AtLaunch></WsPage>;
}
export function RecordedLectures() {
  const { t } = useLang();
  const { recorded } = useLearning();
  return <WsPage title={t("محاضراتي المسجلة", "Recorded lectures")} lead={t("المحاضرات التي حفظتها لوقت لاحق.", "Lectures you saved for later.")}>
    {recorded.length ? <div className="grid-recordings">{recorded.map((r) => <RecordingCard key={r.id} recording={r} />)}</div> : <Empty icon="play" title={t("لم تحفظ محاضرات بعد", "No saved lectures yet")} action={<ButtonLink to="/recorded">{t("تصفّح المحاضرات", "Browse lectures")}</ButtonLink>} />}</WsPage>;
}
export function SavedExperts() {
  const { t } = useLang();
  const { experts } = useLearning();
  return <WsPage title={t("الخبراء المحفوظون", "Saved experts")}>{experts.length ? <div className="grid-experts">{experts.map((e) => <ExpertCard key={e.id} expert={e} />)}</div> : <Empty icon="user" title={t("لم تحفظ خبراء بعد", "No saved experts yet")} action={<ButtonLink to="/experts">{t("تصفّح الخبراء", "Browse experts")}</ButtonLink>} />}</WsPage>;
}
export function Certificates() {
  const { t, pick } = useLang();
  const { mine } = useLearning();
  const complete = mine.filter((x) => !x.next);
  return (
    <WsPage title={t("الشهادات", "Certificates")} lead={t("لا تصدر نُبرا شهادات. ما يصدره المحاضرون لك سيُجمع هنا.", "NUBRA does not issue certificates. Those your lecturers issue will be collected here.")}>
      {complete.length > 0 && <Panel title={t("دورات أكملتها", "Courses you completed")}><ul className="drafts">{complete.map(({ p }) => <li key={p.id}><b>{pick(p.title)}</b><span className="dim">{t("دورة تجريبية بلا شهادة", "Demo course, no certificate")}</span></li>)}</ul></Panel>}
      <Accordion items={[{ q: t("من يصدر الشهادة؟", "Who issues the certificate?"), a: t("المحاضر وحده، ويذكر ذلك في صفحة الدورة قبل التسجيل.", "The lecturer alone, and the course page says so before you register.") }, { q: t("ماذا أفعل إن لم تصلني؟", "What if it does not arrive?"), a: t("تتواصل مع المحاضر داخل نُبرا بعد الإطلاق، لأن الإصدار مسؤوليته.", "After launch you can message the lecturer inside NUBRA, since issuing it is their responsibility.") }]} />
    </WsPage>
  );
}
export function Notifications() {
  const { t } = useLang();
  const has = useStore().activity.some((a) => a.area === "learn");
  return <WsPage title={t("الإشعارات", "Notifications")} lead={t("سجل ما قمت به في هذا المتصفح.", "A record of what you did in this browser.")} action={has && <Button variant="secondary" onClick={() => actions.readAll("learn")}>{t("علّم الكل كمقروء", "Mark all as read")}</Button>}>{has ? <Panel><ActivityList area="learn" /></Panel> : <Empty icon="bell" title={t("لا توجد إشعارات", "No notifications")}>{t("عندما تحفظ دورة أو تبدأها يظهر ذلك هنا.", "Saving or starting a course shows up here.")}</Empty>}</WsPage>;
}
/** Shared by both workspaces: name, motion preference, export and reset. */
export function SettingsForm() {
  const { t, lang } = useLang();
  const s = useStore();
  const [name, setName] = useState(s.settings.name);
  const [confirm, setConfirm] = useState(false);
  const exportData = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(getState(), null, 2)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "nubra-demo-data.json" });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <>
      <Panel title={t("التفضيلات", "Preferences")}><form className="form" onSubmit={(e) => { e.preventDefault(); actions.saveSettings({ ...getState().settings, name: name.trim() }); toast(t("حُفظت التفضيلات.", "Preferences saved.")); }}>
        <Input label={t("الاسم الظاهر", "Display name")} optional maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
        <Button type="submit">{t("احفظ الاسم", "Save name")}</Button>
        <Check label={t("تقليل الحركة", "Reduce motion")} note={t("يوقف الانتقالات في الموقع كله. يُطبّق فورًا.", "Turns off transitions across the site. Applies immediately.")} checked={s.settings.reduceMotion} onChange={(e) => actions.saveSettings({ ...getState().settings, reduceMotion: e.target.checked })} /></form></Panel>
      <Panel title={t("اللغة والعملة", "Language and currency")}><dl className="defs"><div><dt>{t("اللغة", "Language")}</dt><dd>{lang === "ar" ? "العربية" : "English"}. {t("تغيّرها من زر اللغة أعلى الصفحة.", "Change it with the language button at the top.")}</dd></div><div><dt>{t("العملة", "Currency")}</dt><dd>{t("الريال العُماني. يُضاف التحويل إلى عملات أخرى عند الإطلاق.", "Omani rial. Conversion to other currencies is added at launch.")}</dd></div></dl></Panel>
      <Panel title={t("بياناتك في هذا المتصفح", "Your data in this browser")}><p className="dim">{t("كل ما حفظته موجود هنا فقط. نزّله أو احذفه متى شئت.", "Everything you saved exists only here. Download or delete it whenever you like.")}</p><div className="row"><Button variant="secondary" icon="download" onClick={exportData}>{t("نزّل بياناتي", "Download my data")}</Button><Button variant="quiet" icon="trash" onClick={() => setConfirm(true)}>{t("احذف كل شيء", "Delete everything")}</Button></div></Panel>
      <Modal open={confirm} onClose={() => setConfirm(false)} title={t("حذف كل بيانات التجربة؟", "Delete all preview data?")}><p>{t("تُحذف المحفوظات والتقدم والمسودات والملف من هذا المتصفح، ولا يمكن استعادتها.", "Saved items, progress, drafts, and profile are deleted from this browser and cannot be recovered.")}</p><div className="row"><Button onClick={() => { actions.reset(); setName(""); setConfirm(false); toast(t("حُذفت البيانات.", "Data deleted.")); }}>{t("احذف البيانات", "Delete the data")}</Button><Button variant="quiet" onClick={() => setConfirm(false)}>{t("إلغاء", "Cancel")}</Button></div></Modal>
    </>
  );
}
export function Settings() { const { t } = useLang(); return <WsPage title={t("الإعدادات", "Settings")}><SettingsForm /></WsPage>; }
