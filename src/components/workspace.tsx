import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Outlet, useLocation } from "react-router";
import { useHydrated } from "../lib/hooks";
import { useLang, usePath, type Tx } from "../lib/i18n";
import { Seo } from "../lib/seo";
import { actions, useStore, type State } from "../lib/store";
import { Icon, type IconName } from "./Icon";
import { Brand, LangSwitch } from "./site";
import { Button, Crumbs, L, Modal, NL, Skeleton } from "./ui";

type Item = { to: string; icon: IconName } & Tx;
type Group = { title: Tx; items: Item[] };
export type Role = NonNullable<State["role"]>;

const menus: Record<Role, { home: string; name: Tx; groups: Group[] }> = {
  learner: {
    home: "/learn", name: { ar: "مساحة المتعلم", en: "Learner workspace" },
    groups: [
      { title: { ar: "التعلم", en: "Learning" }, items: [
        { to: "/learn", icon: "home", ar: "نظرة عامة", en: "Overview" },
        { to: "/learn/courses", icon: "book", ar: "تعلّمي", en: "My learning" },
        { to: "/learn/sessions", icon: "live", ar: "جلساتي القادمة", en: "Upcoming sessions" },
        { to: "/learn/recorded", icon: "play", ar: "محاضراتي المسجلة", en: "Recorded lectures" },
        { to: "/learn/experts", icon: "user", ar: "الخبراء المحفوظون", en: "Saved experts" }] },
      { title: { ar: "الحساب", en: "Account" }, items: [
        { to: "/learn/certificates", icon: "rosette", ar: "الشهادات", en: "Certificates" },
        { to: "/learn/notifications", icon: "bell", ar: "الإشعارات", en: "Notifications" },
        { to: "/learn/settings", icon: "settings", ar: "الإعدادات", en: "Settings" }] },
    ],
  },
  expert: {
    home: "/studio", name: { ar: "استوديو الخبير", en: "Expert studio" },
    groups: [
      { title: { ar: "النشر والمحتوى", en: "Publishing & content" }, items: [
        { to: "/studio", icon: "home", ar: "نظرة عامة", en: "Overview" },
        { to: "/studio/courses", icon: "book", ar: "دوراتي ومحاضراتي", en: "Published courses" },
        { to: "/studio/courses/new", icon: "bookPlus", ar: "إنشاء دورة", en: "Create a course" },
        { to: "/studio/sessions", icon: "live", ar: "جلساتي المباشرة", en: "My sessions" },
        { to: "/studio/poster", icon: "calendar", ar: "بوستر الدورة القادمة", en: "Course poster" }] },
      { title: { ar: "الفرص والعمل", en: "Opportunities & work" }, items: [
        { to: "/studio/opportunities", icon: "briefcase", ar: "الفرص المؤسسية", en: "Opportunities" },
        { to: "/studio/offers", icon: "send", ar: "عروضي وعقودي", en: "Offers & contracts" },
        { to: "/studio/bookings", icon: "clock", ar: "حجوزاتي وتقويمي", en: "Bookings & calendar" },
        { to: "/studio/learners", icon: "clipboard", ar: "المسجلون", en: "Registered learners" }] },
      { title: { ar: "ملفي وثقتي", en: "Profile & trust" }, items: [
        { to: "/studio/profile", icon: "edit", ar: "ملفي العام وخدماتي", en: "Public profile & services" },
        { to: "/studio/verification", icon: "rosette", ar: "التحقق الأكاديمي", en: "Verification" },
        { to: "/studio/recommendation", icon: "star", ar: "التوصية التلقائية", en: "Recommendation" },
        { to: "/studio/notifications", icon: "bell", ar: "الإشعارات", en: "Notifications" }] },
      { title: { ar: "المال والحساب", en: "Money & account" }, items: [
        { to: "/studio/finance", icon: "wallet", ar: "النظرة المالية", en: "Financial overview" },
        { to: "/studio/payments", icon: "card", ar: "المدفوعات والصرف", en: "Payments & payouts" },
        { to: "/studio/invoices", icon: "receipt", ar: "الفواتير", en: "Invoices" },
        { to: "/studio/settings", icon: "settings", ar: "إعدادات الحساب", en: "Account settings" }] },
    ],
  },
};

function SideNav({ role }: { role: Role }) {
  const { pick, t, n } = useLang();
  const s = useStore();
  const area = role === "learner" ? "learn" : "studio";
  const unread = s.activity.filter((a) => a.area === area && !a.read).length + (role === "expert" && !s.demoNoticeRead ? 1 : 0);
  const nav = useRef<HTMLElement>(null);
  const path = usePath();
  /* The studio menu can be taller than the screen: keep the current page in view. */
  useEffect(() => { const box = nav.current?.parentElement, on = nav.current?.querySelector<HTMLElement>(".active"); if (box && on) box.scrollTop = Math.max(0, on.offsetTop - box.clientHeight / 2); }, [path]);
  return (
    <nav ref={nav} className="side-nav" aria-label={pick(menus[role].name)}>
      {menus[role].groups.map((g) => (
        <div key={g.title.en}><p>{pick(g.title)}</p>
          {g.items.map((it) => <NL key={it.to} to={it.to} end><Icon name={it.icon} /><span>{pick(it)}</span>{it.icon === "bell" && unread > 0 && <span className="pill">{n(unread)}<span className="sr-only">{t(" غير مقروء", " unread")}</span></span>}</NL>)}</div>
      ))}
    </nav>
  );
}

/** Role gate. This is a preview switch, not authentication, and it says so. */
function Gate({ role }: { role: Role }) {
  const { t, pick } = useLang();
  const current = useStore().role;
  return (
    <main id="main" tabIndex={-1} className="gate"><div className="wrap">
      <Brand />
      <h1>{current ? t(`هذه الصفحة في ${pick(menus[role].name)}`, `This page belongs to the ${menus[role].name.en.toLowerCase()}`) : pick(menus[role].name)}</h1>
      <p className="lead">{t("لا يوجد تسجيل دخول في نسخة العرض. افتح المساحة لتجرّبها: ما تكتبه يُحفظ في هذا المتصفح فقط، ولا يصل إلى نُبرا.", "The showcase has no sign-in. Open the workspace to try it. What you enter is saved in this browser only and is not sent to NUBRA.")}</p>
      <div className="row"><Button size="lg" onClick={() => actions.setRole(role)}>{role === "learner" ? t("افتح مساحة المتعلم", "Open the learner workspace") : t("افتح استوديو الخبير", "Open the expert studio")}</Button>
        <L to="/" className="btn btn-quiet btn-lg"><span>{t("العودة للرئيسية", "Back to home")}</span></L></div>
    </div></main>
  );
}

export function WorkspaceLayout({ role }: { role: Role }) {
  const { t, pick } = useLang();
  const s = useStore();
  const hydrated = useHydrated();
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();
  const last = useRef(pathname);
  useEffect(() => { if (last.current !== pathname) { last.current = pathname; setMenu(false); } }, [pathname]);
  if (!hydrated) return <main id="main" tabIndex={-1}><Seo title={pick(menus[role].name)} noindex /><Skeleton /></main>;
  if (s.role !== role) return <><Seo title={pick(menus[role].name)} noindex /><Gate role={role} /></>;
  const otherRole: Role = role === "learner" ? "expert" : "learner";
  return (
    <div className="workspace">
      <aside className="side"><Brand /><p className="side-name">{pick(menus[role].name)}</p><SideNav role={role} /></aside>
      <div className="ws-main">
        <header className="ws-bar">
          <button type="button" className="icon-btn ws-menu" onClick={() => setMenu(true)} aria-label={t("قائمة المساحة", "Workspace menu")}><Icon name="menu" /></button>
          <p className="ws-mode"><span className="tag tag-demo">{t("وضع التجربة", "Preview mode")}</span><span className="dim">{t("محفوظ في هذا المتصفح فقط", "Saved in this browser only")}</span></p>
          <div className="row"><LangSwitch />
            <L to={menus[otherRole].home} onClick={() => actions.setRole(otherRole)} className="btn btn-quiet btn-sm ws-switch"><span>{pick(menus[otherRole].name)}</span></L>
            <L to="/" onClick={() => actions.setRole(null)} className="btn btn-secondary btn-sm"><Icon name="exit" size={18} /><span>{t("خروج", "Exit")}</span></L></div>
        </header>
        <main id="main" tabIndex={-1}><Suspense fallback={<Skeleton />}><Outlet /></Suspense></main>
      </div>
      <Modal open={menu} onClose={() => setMenu(false)} title={pick(menus[role].name)} side><SideNav role={role} /></Modal>
    </div>
  );
}
/** Standard page frame inside a workspace. */
export function WsPage({ title, lead, action, children, parent }: { title: string; lead?: ReactNode; action?: ReactNode; children: ReactNode; parent?: { label: string; to: string } }) {
  const { pick } = useLang();
  const role: Role = usePath().startsWith("/studio") ? "expert" : "learner";
  const home = menus[role];
  return (
    <div className="ws-page">
      <Seo title={title} noindex />
      <Crumbs trail={[{ label: pick(home.name), to: home.home }, ...(parent ? [parent] : []), { label: title }]} />
      <div className="ws-head"><div><h1>{title}</h1>{lead && <p>{lead}</p>}</div>{action}</div>
      {children}
    </div>
  );
}
/** Dashboard widget. */
export function Panel({ title, action, children, className = "" }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`}>{title && <div className="panel-head"><h2>{title}</h2>{action}</div>}{children}</section>;
}
export function Stat({ label, value, note }: { label: string; value: ReactNode; note?: ReactNode }) {
  return <div className="stat"><dt>{label}</dt><dd>{value}</dd>{note && <dd className="stat-note">{note}</dd>}</div>;
}
export function ActivityList({ area }: { area: "learn" | "studio" }) {
  const { pick, t, date } = useLang();
  const s = useStore();
  const items = s.activity.filter((a) => a.area === area).map((a) => ({ id: a.id, text: pick(a.text), when: date(a.at), read: a.read }));
  if (area === "studio") items.push({ id: "demo", text: t("مثال تجريبي: طلب تحقق قيد المراجعة البشرية.", "Demo example: a verification request is in human review."), when: date("2026-12-21T08:00:00Z"), read: s.demoNoticeRead });
  if (!items.length) return null;
  return <ul className="activity">{items.map((a) => <li key={a.id} className={a.read ? "" : "unread"}><span>{!a.read && <span className="sr-only">{t("غير مقروء: ", "Unread: ")}</span>}{a.text}</span><small className="dim">{a.when}</small></li>)}</ul>;
}
