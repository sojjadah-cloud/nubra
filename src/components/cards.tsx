import { fieldOf, fromPrice, isVerified, rating, recommendation, type Course, type Expert, type LiveSession, type Programme, type Recording } from "../data";
import { useHydrated } from "../lib/hooks";
import { useLang, type Tx } from "../lib/i18n";
import { actions, useStore, type SavedKind } from "../lib/store";
import { Icon } from "./Icon";
import { FieldTile } from "./Tiles";
import { Voiceprint } from "./Wave";
import { DemoTag, L, Stars } from "./ui";
import { toast } from "./toast";

export function SaveButton({ kind, id, title, full = false }: { kind: SavedKind; id: string; title: Tx; full?: boolean }) {
  const { t, pick } = useLang();
  const on = useStore().saved[kind].includes(id);
  const label = on ? t("محفوظ في قائمتك", "Saved to your list") : t("احفظ في قائمتي", "Save to my list");
  return (
    <button type="button" className={full ? "btn btn-secondary btn-md save" : "icon-btn save"} aria-pressed={on} aria-label={full ? undefined : `${t("حفظ", "Save")}: ${pick(title)}`}
      onClick={() => { actions.toggleSaved(kind, id, title); toast(on ? t("أُزيل من قائمتك.", "Removed from your list.") : t("حُفظ في هذا المتصفح.", "Saved in this browser.")); }}>
      <Icon name="bookmark" size={18} />{full && <span>{label}</span>}
    </button>
  );
}
export function ExpertCard({ expert: e }: { expert: Expert }) {
  const { pick, t, count, money } = useLang();
  const rec = recommendation(e).earned;
  return (
    <article className={rec ? "expert-card rec" : "expert-card"}>
      <div className="expert-voice"><DemoTag /><Voiceprint seed={e.id} bars={27} /><SaveButton kind="experts" id={e.id} title={e.name} /></div>
      <div className="expert-body">
        <h3><L to={`/experts/${e.id}`} className="cover">{pick(e.name)}</L></h3>
        <p className="dim">{pick(e.title)}</p>
        <p className="meta"><Stars value={rating(e)} reviews={e.reviews.length} /><span>{pick(e.city)}</span><span>{count("year", e.years)}</span></p>
        <p className="card-foot">
          <span className="chips">{isVerified(e) && <span className="tag tag-green"><Icon name="shield" size={14} />{t("توثيق كامل", "Fully verified")}</span>}{rec && <span className="tag tag-gold">{t("موصى به", "Recommended")}</span>}</span>
          <span className="price">{t("من", "from")} {money(fromPrice(e))}</span>
        </p>
      </div>
    </article>
  );
}
export function CourseRow({ course: c }: { course: Course }) {
  const { lang, other, pick } = useLang();
  return (
    <li className="course-row">
      <FieldTile field={c.field} />
      <div><h3><L to={`/courses/${c.id}`} className="cover">{c[lang]}</L></h3><p lang={other} dir={other === "ar" ? "rtl" : "ltr"} className="alt-title">{c[other]}</p></div>
      <span className="dim field-name">{pick(fieldOf(c.field))}</span>
      <SaveButton kind="courses" id={c.id} title={c} />
    </li>
  );
}
export function ProgrammeCard({ programme: p, lead = false }: { programme: Programme; lead?: boolean }) {
  const { pick, count, minutes, money } = useLang();
  return (
    <article className={lead ? "programme lead-card" : "programme"}>
      <span className="programme-art"><FieldTile field={p.field} /><Voiceprint seed={p.id} bars={lead ? 45 : 25} /></span>
      <p className="over">{pick(fieldOf(p.field))} <DemoTag /></p>
      <h3><L to={`/courses/${p.id}`} className="cover">{pick(p.title)}</L></h3>
      <p>{pick(p.summary)}</p>
      <ol className="module-list">{p.modules.map((mod, i) => <li key={i}>{pick(mod.title)}</li>)}</ol>
      <p className="card-foot meta"><span>{count("lesson", 6)} · {minutes(p.minutes)}</span><span className="price">{money(p.price)}</span></p>
    </article>
  );
}
/** Muscat is UTC+4 all year. Shown only when the visitor's clock differs. */
export function LocalTime({ time }: { time: string }) {
  const { t, time: fmt } = useLang();
  if (!useHydrated()) return null;
  const [h = 0, min = 0] = time.split(":").map(Number);
  const local = new Date(Date.UTC(2027, 0, 4, h - 4, min));
  const text = `${String(local.getHours()).padStart(2, "0")}:${String(local.getMinutes()).padStart(2, "0")}`;
  return text === time ? null : <small className="dim">{t(`${fmt(text)} بتوقيتك`, `${text} your time`)}</small>;
}
export function LiveRow({ session: s, summary = false }: { session: LiveSession; summary?: boolean }) {
  const { pick, t, minutes, money, time } = useLang();
  return (
    <li className="live-row"><FieldTile field={s.field} />
      <div className="live-time"><b>{time(s.time)}</b><small>{t("بتوقيت مسقط", "Muscat time")}</small><LocalTime time={s.time} /></div>
      <div><p className="over">{pick(fieldOf(s.field))} <DemoTag /></p><h3>{pick(s.title)}</h3>{summary && <p className="dim">{pick(s.summary)}</p>}</div>
      <p className="meta"><span>{minutes(s.minutes)}</span><span className="price">{money(s.price)}</span></p>
      <SaveButton kind="live" id={s.id} title={s.title} />
    </li>
  );
}
export function RecordingCard({ recording: r }: { recording: Recording }) {
  const { pick, minutes, money } = useLang();
  return (
    <article className="recording">
      <div className="recording-face"><Voiceprint seed={r.id} bars={33} /><span>{minutes(r.minutes)}</span></div>
      <div className="recording-body"><p className="over">{pick(fieldOf(r.field))} <DemoTag /></p><h3>{pick(r.title)}</h3>
        <p className="card-foot"><span className="price">{money(r.price)}</span><SaveButton kind="recorded" id={r.id} title={r.title} /></p></div>
    </article>
  );
}
