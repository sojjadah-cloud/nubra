import { useMemo } from "react";

/** Stable 32-bit hash, so the same expert or course always has the same voiceprint. */
function hash(text: string) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}
/** A voiceprint built like the NUBRA mark: rounded bars around a centre line, with one raised accent. */
export function Voiceprint({ seed, bars = 21, className = "" }: { seed: string; bars?: number; className?: string }) {
  const { heights, accent } = useMemo(() => {
    let x = hash(seed) || 1;
    const next = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    const p1 = 0.22 + next() * 0.16, p2 = 0.62 + next() * 0.18;
    const list = Array.from({ length: bars }, (_, i) => {
      const u = i / (bars - 1);
      const hill = Math.exp(-((u - p1) ** 2) / 0.018) * 0.85 + Math.exp(-((u - p2) ** 2) / 0.024);
      return Math.round(Math.min(1, 0.12 + hill * (0.62 + next() * 0.38)) * 72);
    });
    return { heights: list, accent: Math.round(p1 * (bars - 1)) };
  }, [seed, bars]);
  return (
    <svg className={`voiceprint ${className}`} viewBox={`0 0 ${bars * 10} 100`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {heights.map((h, i) => (
        <rect key={i} x={i * 10 + 2.5} width="5" rx="2.5" y={i === accent ? 50 - h / 2 + 14 : 50 - h / 2} height={i === accent ? Math.max(8, h - 14) : h} style={{ "--i": i } as React.CSSProperties} />
      ))}
      <rect className="accent" x={accent * 10 + 2.5} width="5" rx="2.5" y={Math.max(2, 50 - heights[accent]! / 2 - 8)} height="17" />
    </svg>
  );
}
