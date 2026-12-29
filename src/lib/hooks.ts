import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { useSearchParams } from "react-router";

const noop = () => () => {};
/** False in the prerendered HTML and the first client render, so both match. */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

export function prefersReducedMotion() {
  return document.documentElement.dataset.motion === "reduce" || matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Filter state kept in the URL, so results can be shared and the back button works. */
export function useQuery() {
  const [params, setParams] = useSearchParams();
  const hydrated = useHydrated();
  const get = useCallback((key: string) => (hydrated ? params.get(key) ?? "" : ""), [params, hydrated]);
  const set = useCallback((next: Record<string, string | null>) => {
    setParams((prev) => {
      const out = new URLSearchParams(prev);
      for (const [k, v] of Object.entries(next)) { if (v) out.set(k, v); else out.delete(k); }
      return out;
    }, { replace: true, preventScrollReset: true });
  }, [setParams]);
  return { get, set, hydrated };
}

export function useInView(ref: RefObject<Element | null>, margin = "0px 0px -12% 0px") {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, seen, margin]);
  return seen;
}

/** Closes popovers on outside press or Escape. */
export function useDismiss(ref: RefObject<HTMLElement | null>, open: boolean, close: () => void) {
  const latest = useRef(close);
  useEffect(() => { latest.current = close; });
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) latest.current(); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") latest.current(); };
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", down); document.removeEventListener("keydown", key); };
  }, [open, ref]);
}
