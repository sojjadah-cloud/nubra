import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ComponentProps, type ReactNode } from "react";
import { Link, NavLink } from "react-router";
import * as m from "motion/react-m";
import { useLang } from "../lib/i18n";
import { prefersReducedMotion, useInView } from "../lib/hooks";
import { Icon, type IconName } from "./Icon";
import { HeadWave, Words } from "./Tiles";

/* ---------- links and buttons ---------- */
export function L({ to, ...rest }: Omit<ComponentProps<typeof Link>, "to"> & { to: string }) {
  const { path } = useLang();
  return <Link to={path(to)} {...rest} />;
}
export function NL({ to, ...rest }: Omit<ComponentProps<typeof NavLink>, "to"> & { to: string }) {
  const { path } = useLang();
  return <NavLink to={path(to)} {...rest} />;
}
type Look = { variant?: "primary" | "secondary" | "quiet" | "light" | "outline-light"; size?: "sm" | "md" | "lg"; icon?: IconName; arrow?: boolean };
const cls = ({ variant = "primary", size = "md" }: Look, extra = "") => `btn btn-${variant} btn-${size} ${extra}`.trim();
const Inner = ({ icon, arrow, children }: Look & { children: ReactNode }) => (
  <>{icon && <Icon name={icon} size={18} />}<span>{children}</span>{arrow && <Icon name="arrow" size={18} />}</>
);
export function Button({ variant, size, icon, arrow, className, children, ...rest }: Look & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={cls({ variant, size }, className)} {...rest}><Inner icon={icon} arrow={arrow}>{children}</Inner></button>;
}
export function ButtonLink({ variant, size, icon, arrow, className, children, to }: Look & { to: string; className?: string; children: ReactNode }) {
  return <L to={to} className={cls({ variant, size }, className)}><Inner icon={icon} arrow={arrow}>{children}</Inner></L>;
}
/** An action the platform will have, but which needs the backend. It never looks clickable. */
export function AtLaunch({ children, why }: { children: ReactNode; why?: ReactNode }) {
  const { t } = useLang();
  return (
    <div className="at-launch">
      <Icon name="lock" size={18} />
      <p><b>{children}</b> <span>{why ?? t("يُفعّل عند الإطلاق.", "Opens at launch.")}</span></p>
    </div>
  );
}

/* ---------- labels ---------- */
export const DemoTag = () => { const { t } = useLang(); return <span className="tag tag-demo">{t("تجريبي", "Demo")}</span>; };
export function Badge({ on, children }: { on: boolean; children: ReactNode }) {
  const { t } = useLang();
  return (
    <span className={on ? "badge on" : "badge"}>
      <Icon name={on ? "check" : "minus"} size={14} />{children}<span className="sr-only">{on ? t(" موثّق", " verified") : t(" غير موثّق", " not verified")}</span>
    </span>
  );
}
export function Stars({ value, reviews }: { value: number; reviews?: number }) {
  const { n, count, t } = useLang();
  return (
    <span className="stars"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2L12 16.9 6.4 20l1.2-6.2L3 9.5l6.3-.8z" /></svg>
      <span className="sr-only">{t("التقييم", "Rating")} </span><b>{n(value, 1)}</b>{reviews !== undefined && <span className="dim">({count("review", reviews)})</span>}</span>
  );
}

/* ---------- structure ---------- */
export function Crumbs({ trail }: { trail: { label: string; to?: string }[] }) {
  const { t } = useLang();
  return (
    <nav className="crumbs" aria-label={t("مسار التنقل", "Breadcrumb")}>
      <ol>{[{ label: t("الرئيسية", "Home"), to: "/" }, ...trail].map((c, i) => (
        <li key={i}>{c.to ? <L to={c.to}>{c.label}</L> : <span aria-current="page">{c.label}</span>}</li>
      ))}</ol>
    </nav>
  );
}
export function PageHead({ title, lead, trail, field, children }: { title: ReactNode; lead?: ReactNode; field?: string; trail: { label: string; to?: string }[]; children?: ReactNode }) {
  return <header className="page-head"><HeadWave field={field} /><div className="wrap"><Crumbs trail={trail} /><h1>{typeof title === "string" ? <Words text={title} /> : title}</h1>{lead && <p className="lead">{lead}</p>}{children}</div></header>;
}
export function SectionHead({ title, note, action }: { title: ReactNode; note?: ReactNode; action?: ReactNode }) {
  return <div className="section-head"><div><h2>{title}</h2>{note && <p>{note}</p>}</div>{action}</div>;
}
export function Empty({ icon = "search", title, children, action }: { icon?: IconName; title: ReactNode; children?: ReactNode; action?: ReactNode }) {
  return <div className="empty"><span className="empty-icon"><Icon name={icon} size={24} /></span><h3>{title}</h3>{children && <p>{children}</p>}{action}</div>;
}
export function Progress({ value, label }: { value: number; label: string }) {
  return <div className="progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)}><i style={{ inlineSize: `${value}%` }} /></div>;
}
export function Skeleton({ rows = 3 }: { rows?: number }) {
  const { t } = useLang();
  return <div className="wrap skeleton" role="status"><span className="sr-only">{t("جارٍ التحميل", "Loading")}</span><i className="sk sk-title" /><i className="sk sk-line" />{Array.from({ length: rows }, (_, i) => <i key={i} className="sk sk-block" />)}</div>;
}
export function Accordion({ items }: { items: { q: string; a: ReactNode }[] }) {
  return <div className="accordion">{items.map((it) => <details key={it.q}><summary><span>{it.q}</span><Icon name="plus" /></summary><div><p>{it.a}</p></div></details>)}</div>;
}

/** Tabs with roving focus and a sliding indicator. */
export function Tabs<K extends string>({ tabs, value, onChange, label, children }: { tabs: { id: K; label: ReactNode }[]; value: K; onChange: (id: K) => void; label: string; children?: ReactNode }) {
  const id = useId();
  const { dir } = useLang();
  const list = useRef<HTMLDivElement>(null);
  const move = (e: React.KeyboardEvent) => {
    const step = { ArrowRight: dir === "rtl" ? -1 : 1, ArrowLeft: dir === "rtl" ? 1 : -1 }[e.key];
    let i = tabs.findIndex((x) => x.id === value);
    if (step) i = (i + step + tabs.length) % tabs.length;
    else if (e.key === "Home") i = 0; else if (e.key === "End") i = tabs.length - 1; else return;
    e.preventDefault();
    onChange(tabs[i]!.id);
    (list.current?.children[i] as HTMLElement).focus();
  };
  return (
    <>
      <div className="tabs" role="tablist" aria-label={label} ref={list} onKeyDown={move}>
        {tabs.map((x) => (
          <button key={x.id} type="button" role="tab" id={`${id}-${x.id}`} aria-controls={`${id}-panel`} aria-selected={x.id === value} tabIndex={x.id === value ? 0 : -1} onClick={() => onChange(x.id)}>
            {x.label}{x.id === value && <m.span className="tab-line" layoutId={`${id}-line`} transition={{ type: "tween", duration: 0.28, ease: [0.22, 1, 0.36, 1] }} />}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${value}`} tabIndex={-1}>{children}</div>
    </>
  );
}

/** Content is visible without JavaScript; motion is added only to blocks that start below the fold. */
export function Reveal({ children, className = "", stagger = false, as: Tag = "div" }: { children: ReactNode; className?: string; stagger?: boolean; as?: "div" | "ul" | "ol" }) {
  const ref = useRef<HTMLElement>(null);
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (ref.current && ref.current.getBoundingClientRect().top > innerHeight && !prefersReducedMotion()) setArmed(true);
  }, []);
  const seen = useInView(ref);
  return <Tag ref={ref as never} className={`${className} ${stagger ? "stagger" : "reveal"} ${armed ? (seen ? "is-in" : "is-out") : ""}`}>{children}</Tag>;
}
/** Counts up to a real figure once, when it scrolls into view. */
export function Counter({ value }: { value: number }) {
  const { n } = useLang();
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref);
  const [shown, setShown] = useState(value);
  useEffect(() => {
    if (!seen || prefersReducedMotion()) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / 900));
      setShown(Math.round(value * (1 - (1 - p) ** 3)));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(frame); setShown(value); };
  }, [seen, value]);
  return <span ref={ref} className="num"><span aria-hidden="true">{n(shown)}</span><span className="sr-only">{n(value)}</span></span>;
}

/** Native dialog: focus trap, Escape and inert background come from the browser. */
export function Modal({ open, onClose, title, children, side = false, bare = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; side?: boolean; bare?: boolean }) {
  const { t } = useLang();
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className={side ? "modal modal-side" : bare ? "modal modal-bare" : "modal"} aria-labelledby={id} onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-in">
        <div className={bare ? "sr-only" : "modal-head"}><h2 id={id}>{title}</h2>
          {!bare && <button type="button" className="icon-btn" onClick={onClose} aria-label={t("إغلاق", "Close")}><Icon name="close" /></button>}</div>
        {open && children}
      </div>
    </dialog>
  );
}

/* ---------- forms ---------- */
type FieldProps = { label: string; hint?: string; error?: string; optional?: boolean };
function Wrap({ id, label, hint, error, optional, children }: FieldProps & { id: string; children: ReactNode }) {
  const { t } = useLang();
  return (
    <div className={error ? "field has-error" : "field"}>
      <label htmlFor={id}>{label}{optional && <span className="dim"> ({t("اختياري", "optional")})</span>}</label>
      {hint && <p className="hint" id={`${id}-hint`}>{hint}</p>}
      {children}
      {error && <p className="error" id={`${id}-error`}><Icon name="alert" size={16} />{error}</p>}
    </div>
  );
}
const describe = (id: string, hint?: string, error?: string) => ({
  id, "aria-invalid": error ? true : undefined,
  "aria-describedby": [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined,
});
export function Input({ label, hint, error, optional, ...rest }: FieldProps & ComponentProps<"input">) {
  const id = useId();
  return <Wrap {...{ id, label, hint, error, optional }}><input {...describe(id, hint, error)} {...rest} /></Wrap>;
}
export function Textarea({ label, hint, error, optional, ...rest }: FieldProps & ComponentProps<"textarea">) {
  const id = useId();
  return <Wrap {...{ id, label, hint, error, optional }}><textarea rows={4} {...describe(id, hint, error)} {...rest} /></Wrap>;
}
export function Select({ label, hint, error, optional, children, ...rest }: FieldProps & ComponentProps<"select">) {
  const id = useId();
  return <Wrap {...{ id, label, hint, error, optional }}><span className="select"><select {...describe(id, hint, error)} {...rest}>{children}</select><Icon name="down" size={18} /></span></Wrap>;
}
export function Check({ label, note, ...rest }: { label: ReactNode; note?: ReactNode } & ComponentProps<"input">) {
  return <label className="check"><input type="checkbox" {...rest} /><span className="box" aria-hidden="true"><Icon name="check" size={14} /></span><span><b>{label}</b>{note && <small>{note}</small>}</span></label>;
}
export function Pagination({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  const { t, n } = useLang();
  if (pages < 2) return null;
  const near = [...new Set([1, page - 1, page, page + 1, pages])].filter((p) => p >= 1 && p <= pages);
  return (
    <nav className="pagination" aria-label={t("صفحات النتائج", "Result pages")}>
      <button type="button" className="icon-btn flip" disabled={page === 1} onClick={() => onPage(page - 1)} aria-label={t("الصفحة السابقة", "Previous page")}><Icon name="chevron" /></button>
      {near.map((p, i) => <span key={p} className="page-slot">{i > 0 && p - near[i - 1]! > 1 && <span className="gap" aria-hidden="true">…</span>}
        <button type="button" aria-current={p === page ? "page" : undefined} aria-label={t(`الصفحة ${n(p)}`, `Page ${p}`)} onClick={() => onPage(p)}>{n(p)}</button></span>)}
      <button type="button" className="icon-btn" disabled={page === pages} onClick={() => onPage(page + 1)} aria-label={t("الصفحة التالية", "Next page")}><Icon name="chevron" /></button>
    </nav>
  );
}
