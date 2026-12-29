import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { useSyncExternalStore } from "react";
import { Icon } from "./Icon";

let current: { id: number; text: string } | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
export function toast(text: string) {
  current = { id: Date.now(), text };
  emit();
  clearTimeout(timer);
  timer = setTimeout(() => { current = null; emit(); }, 4500);
}
export function Toaster() {
  const item = useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => current, () => null);
  return (
    <div className="toaster" role="status">
      <AnimatePresence>
        {item && <m.div key={item.id} className="toast" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} transition={{ duration: 0.2 }}><Icon name="check" size={18} />{item.text}</m.div>}
      </AnimatePresence>
    </div>
  );
}
