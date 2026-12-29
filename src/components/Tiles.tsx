import { memo, useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { fieldOf, fields } from "../data";
import { prefersReducedMotion } from "../lib/hooks";
import { useLang, withLang } from "../lib/i18n";
import { Icon } from "./Icon";
import { L } from "./ui";

/* The NUBRA tile set. Nine motifs drawn from sound, and one symbol for each catalogue field. */
const stroke = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;
const motifs = ["bars", "arcs", "rings", "bubble", "play", "dots", "sine", "halves", "quote"] as const;
const art: Record<string, React.ReactNode> = {
  bars: <>{[34, 62, 84, 50, 26].map((h, i) => <rect key={i} x={12 + i * 16.5} y={50 - h / 2} width="10" height={h} rx="5" />)}</>,
  arcs: <><path d="M0 0h28a28 28 0 0 1-28 28z" /><path d="M0 52A52 52 0 0 0 52 0M0 84A84 84 0 0 0 84 0" {...stroke} strokeWidth="15" strokeLinecap="butt" /></>,
  rings: <><circle cx="50" cy="50" r="12" /><circle cx="50" cy="50" r="25" {...stroke} strokeWidth="8" /><circle cx="50" cy="50" r="40" {...stroke} strokeWidth="6" /></>,
  bubble: <path d="M18 30a14 14 0 0 1 14-14h36a14 14 0 0 1 14 14v26a14 14 0 0 1-14 14H40L18 86z" />,
  play: <path d="M32 22a6 6 0 0 1 9-5l40 28a6 6 0 0 1 0 10L41 83a6 6 0 0 1-9-5z" />,
  dots: <>{[5, 8, 5, 8, 13, 8, 5, 8, 5].map((r, i) => <circle key={i} cx={20 + (i % 3) * 30} cy={20 + Math.floor(i / 3) * 30} r={r} />)}</>,
  sine: <path d="M-6 36c14-24 28-24 42 0s28 24 42 0 21-22 30-10M-6 70c14-24 28-24 42 0s28 24 42 0 21-22 30-10" {...stroke} strokeWidth="11" />,
  halves: <path d="M14 48a36 36 0 0 1 72 0zM14 54h72a36 36 0 0 1-72 0z" />,
  quote: <path d="M44 26C24 30 14 44 14 62a15 15 0 1 0 17-15c0-6 5-11 13-13zM86 26C66 30 56 44 56 62a15 15 0 1 0 17-15c0-6 5-11 13-13z" />,
  "ai-and-data": <><path d="M22 22 78 78M78 22 22 78" {...stroke} strokeWidth="7" /><circle cx="50" cy="50" r="17" /><circle cx="22" cy="22" r="11" /><circle cx="78" cy="22" r="11" /><circle cx="22" cy="78" r="11" /><circle cx="78" cy="78" r="11" /></>,
  cybersecurity: <path fillRule="evenodd" d="M50 10 84 22v26c0 22-14 35-34 43C30 83 16 70 16 48V22zM50 34a11 11 0 0 0-6 20l-4 16h20l-4-16a11 11 0 0 0-6-20z" />,
  "it-digital": <path d="M32 26 10 50l22 24M68 26l22 24-22 24M58 18 42 82" {...stroke} strokeWidth="11" />,
  "engineering-technical": <path fillRule="evenodd" d="M50 8 86 29v42L50 92 14 71V29zM50 33a17 17 0 1 0 0 34 17 17 0 0 0 0-34z" />,
  languages: <><path d="M10 24a10 10 0 0 1 10-10h34a10 10 0 0 1 10 10v20a10 10 0 0 1-10 10H26L10 66z" /><path opacity=".55" d="M90 48a10 10 0 0 0-10-10h-10v8a14 14 0 0 1-14 14H38v8a10 10 0 0 0 10 10h26l16 12z" /></>,
  "admin-leadership": <><circle cx="62" cy="21" r="11" /><path d="M4 86 36 36l16 22 10-14 34 42z" /></>,
  "military-aviation-maritime": <><path d="M92 10 8 44l27 11z" /><path opacity=".6" d="M92 10 42 60v28l14-17 18 12z" /></>,
  "education-youth": <><path d="M46 28C36 18 22 16 8 18v56c14-2 28 0 38 10z" /><path opacity=".6" d="M54 28c10-10 24-12 38-10v56c-14-2-28 0-38 10z" /></>,
  "management-hr-marketing-finance": <><rect x="12" y="58" width="19" height="30" rx="4" /><rect x="40" y="36" width="19" height="52" rx="4" /><rect x="68" y="12" width="19" height="76" rx="4" /></>,
  "health-safety": <path d="M38 12h24a4 4 0 0 1 4 4v18h18a4 4 0 0 1 4 4v24a4 4 0 0 1-4 4H66v18a4 4 0 0 1-4 4H38a4 4 0 0 1-4-4V66H16a4 4 0 0 1-4-4V38a4 4 0 0 1 4-4h18V16a4 4 0 0 1 4-4z" />,
  "law-compliance": <><path d="M50 14v70M20 28h60M34 86h32" {...stroke} strokeWidth="8" /><path d="M4 50h32a16 16 0 0 1-32 0zM64 50h32a16 16 0 0 1-32 0z" /><path d="M20 28 8 50M20 28l12 22M80 28 68 50M80 28l12 22" {...stroke} strokeWidth="4" /></>,
  "professional-soft-skills": <><circle cx="37" cy="50" r="23" {...stroke} strokeWidth="11" /><circle cx="63" cy="50" r="23" {...stroke} strokeWidth="11" /></>,
  "quality-excellence": <path fillRule="evenodd" d="m50 6 13 13h18v18l13 13-13 13v18H63L50 94 37 81H19V63L6 50l13-13V19h18zM50 36a14 14 0 1 0 0 28 14 14 0 0 0 0-28z" />,
};
/** Drawn once per page; every tile refers to it. */
export function TileSprite() {
  return <svg className="sprite" width="0" height="0" aria-hidden="true" focusable="false">{Object.entries(art).map(([id, node]) => <symbol key={id} id={`t-${id}`} viewBox="0 0 100 100" fill="currentColor">{node}</symbol>)}</svg>;
}
const Glyph = ({ id }: { id: string }) => <svg viewBox="0 0 100 100" aria-hidden="true"><use href={`#t-${id}`} /></svg>;

const mix = (a: number, b: number) => { let h = Math.imul(a + 11, 2654435761) ^ Math.imul(b + 7, 1597334677); h ^= h >>> 15; return (Math.imul(h, 2246822519) >>> 8) & 0xffff; };
const fieldTone = (id: string) => fields.findIndex((f) => f.id === id) % 5;
/** A field's symbol on its own colour. */
export function FieldTile({ field, className = "" }: { field: string; className?: string }) {
  return <span className={`tile tone-${fieldTone(field)} ${className}`} aria-hidden="true"><Glyph id={field} /></span>;
}
/** A row of bright tiles that closes the page. */
export function TileStrip({ count = 26 }: { count?: number }) {
  return <div className="tile-strip" aria-hidden="true"><div>{Array.from({ length: count }, (_, i) => <span key={i} className={`tile tone-${mix(i, 3) % 7}`}><Glyph id={i % 3 === 1 ? fields[i % fields.length]!.id : motifs[mix(i, 9) % motifs.length]!} /></span>)}</div></div>;
}
/** The quiet version of the wave, for the top of inner pages. */
export const HeadWave = memo(function HeadWave({ field }: { field?: string }) {
  const columns = [1, 2, 3, 2, 1, 3, 4, 3, 2, 1];
  return <div className="head-wave" aria-hidden="true">{columns.map((rows, c) => <span key={c} className="tile-col" style={{ "--c": c } as React.CSSProperties}>{Array.from({ length: rows }, (_, r) => {
    const lit = c === 6 && r === 1;
    return <span key={r} className={`tile ${lit ? "tone-lit" : `mute-${mix(c, r) % 3}`}`}><Glyph id={lit && field ? field : motifs[mix(c * 5, r) % motifs.length]!} /></span>;
  })}</span>)}</div>;
});

/* ---------- the hero wave ---------- */
/* Columns stand like the bars of the logo. Thirteen tiles open a field; the rest are sound. */
const shape = [2, 4, 7, 5, 3, 6, 5, 3, 2];
const cells = shape.flatMap((rows, c) => Array.from({ length: rows }, (_, r) => ({ c, r, y: r - (rows - 1) / 2 })));
const at = (c: number, r: number) => cells.findIndex((x) => x.c === c && x.r === r);
const places = new Map<number, string>([
  [at(0, 1), "languages"], [at(1, 0), "health-safety"], [at(1, 2), "it-digital"], [at(2, 1), "law-compliance"], [at(2, 3), "ai-and-data"], [at(2, 5), "education-youth"], [at(3, 2), "engineering-technical"],
  [at(4, 1), "quality-excellence"], [at(5, 1), "cybersecurity"], [at(5, 4), "management-hr-marketing-finance"], [at(6, 2), "admin-leadership"], [at(7, 0), "professional-soft-skills"], [at(8, 1), "military-aviation-maritime"],
]);
const free = cells.map((_, i) => i).filter((i) => !places.has(i));

export function TileWave() {
  const { lang, t, count } = useLang();
  const navigate = useNavigate();
  const root = useRef<HTMLDivElement>(null);
  const [id, setId] = useState("ai-and-data");
  const [skins, setSkins] = useState<number[]>(() => cells.map(() => 0));
  const [playing, setPlaying] = useState(true);
  const press = useRef(false);
  const timers = useRef(new Set<number>());
  const active = fieldOf(id);

  const bump = useCallback((hit: (i: number) => boolean) => setSkins((s) => s.map((v, i) => (hit(i) ? v + 1 : v))), []);
  /* A tap spreads outwards like sound: each ring of tiles turns a moment after the one before it. */
  const ripple = useCallback((from: number) => {
    if (prefersReducedMotion()) return;
    const o = cells[from]!;
    const ring = cells.map((x) => Math.round(Math.hypot(x.c - o.c, x.y - o.y)));
    for (let d = 0; d <= Math.max(...ring); d++) {
      const timer = window.setTimeout(() => { timers.current.delete(timer); bump((i) => ring[i] === d); }, d * 75);
      timers.current.add(timer);
    }
  }, [bump]);
  useEffect(() => { const all = timers.current; return () => { for (const x of all) clearTimeout(x); }; }, []);
  useEffect(() => {
    if (!playing || !root.current || prefersReducedMotion()) return;
    let visible = false, beat = 0;
    const io = new IntersectionObserver(([e]) => { visible = Boolean(e?.isIntersecting); });
    io.observe(root.current);
    const timer = setInterval(() => {
      if (!visible || document.hidden) return;
      beat++;
      if (beat % 8 === 3) ripple(Math.floor(Math.random() * cells.length));
      else { const pick = free[Math.floor(Math.random() * free.length)]; bump((i) => i === pick); }
    }, 1100);
    return () => { io.disconnect(); clearInterval(timer); };
  }, [playing, bump, ripple]);

  return (
    <div className="tile-wave" ref={root}>
      <nav className="tile-cols" aria-label={t("مجالات الكتالوج", "Catalogue fields")}>
        {shape.map((rows, c) => <div key={c} className={playing ? "tile-col" : "tile-col is-still"} style={{ "--c": c } as React.CSSProperties}>
          {Array.from({ length: rows }, (_, r) => {
            const i = at(c, r), skin = skins[i]!, fieldId = places.get(i);
            if (!fieldId) {
              const k = mix(i, skin);
              return <span key={r} className="cell" aria-hidden="true" onPointerEnter={(e) => { if (e.pointerType === "mouse" && !prefersReducedMotion()) bump((x) => x === i); }} onPointerDown={() => ripple(i)}>
                <span key={skin} className={`tile ${skin ? "turn" : ""} ${k % 9 === 0 ? `tone-${[2, 4, 5, 6][(k >> 2) % 4]}` : `mute-${k % 3}`}`}><Glyph id={motifs[(k >> 4) % motifs.length]!} /></span></span>;
            }
            const f = fieldOf(fieldId), on = f.id === id;
            return (
              /* On touch, the first tap names the field and the second opens it. */
              <L key={r} to={`/courses?field=${f.id}`} className="cell" aria-label={`${f[lang]}: ${count("title", f.count)}`}
                onMouseEnter={() => setId(f.id)}
                onPointerDown={(e) => { press.current = e.pointerType === "touch" && !on; if (press.current) ripple(i); }}
                onFocus={() => { if (!press.current) setId(f.id); }}
                onClick={(e) => { if (press.current) { e.preventDefault(); press.current = false; setId(f.id); } }}>
                <span key={`${skin}${on}`} className={`tile ${skin || on ? "turn" : ""} ${on ? "tone-lit" : "tone-field"}`}><Glyph id={f.id} /></span></L>
            );
          })}</div>)}
      </nav>
      <div className="wave-foot">
        <button type="button" className="wave-caption" onClick={() => navigate(withLang(lang, `/courses?field=${active.id}`))}>
          <span key={active.id}><b>{active[lang]}</b><small>{count("title", active.count)}</small></span><Icon name="arrow" />
        </button>
        <button type="button" className="motion-btn" onClick={() => setPlaying((p) => !p)} aria-label={playing ? t("أوقف الحركة", "Pause the animation") : t("شغّل الحركة", "Play the animation")}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">{playing ? <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /> : <path d="M8 5v14l11-7z" />}</svg>
        </button>
      </div>
    </div>
  );
}
/** A headline that arrives one word at a time. `lit` marks the word that carries the brand colour. */
export function Words({ text, lit }: { text: string; lit?: string }) {
  return <>{text.split(" ").map((w, i) => <span key={i}>{i > 0 && " "}<span className={w === lit ? "word lit" : "word"} style={{ "--i": i } as React.CSSProperties}>{w}</span></span>)}</>;
}
