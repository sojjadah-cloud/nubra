/** NUBRA icon set: 24px grid, 1.7 stroke. Carried over from the original site and extended. */
const paths = {
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 4-6 8-6s8 2 8 6",
  users: "M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M17.5 11.8a2.8 2.8 0 1 0 0-5.6M17 14.8c2.6.4 4.5 2.2 4.5 5.2",
  book: "M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12",
  bookPlus: "M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M12 7v6M9 10h6",
  live: "M3 7a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM16 10l5-3v10l-5-3z",
  play: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M10 8.5v7l5.5-3.5z",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  briefcase: "M3 8h18v12H3zM9 8V5h6v3M3 13h18",
  send: "M21 3 10 14M21 3l-7 18-4-7-7-4z",
  clipboard: "M6 5h12v16H6zM9 3h6v4H9zM9 12h6M9 16h4",
  rosette: "M12 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10M9 13.5 7.5 21l4.5-2.5 4.5 2.5-1.5-7.5",
  shield: "M12 3l7 3v5c0 4.5-3 8.4-7 10-4-1.6-7-5.5-7-10V6zM9 12l2 2 4-4",
  star: "M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5-5-2.8L7 19l1.1-5.5L4 9.7 9.6 9z",
  edit: "M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4",
  wallet: "M3 6h18v14H3zM3 10h18M16.5 15h.01",
  card: "M3 6h18v13H3zM3 10h18M7 15h4",
  receipt: "M6 3h12v18l-2-1.5L14 21l-2-1.5L10 21l-2-1.5L6 21zM9 8h6M9 12h6",
  settings: "M4 7h10M18 7h2M4 17h2M10 17h10M16 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M8 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",
  home: "M3 11l9-8 9 8v10h-6v-7H9v7H3z",
  grid: "M4 4h7v7H4zM13 4h7v4h-7zM13 11h7v9h-7zM4 14h7v6H4z",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M21 21l-5-5",
  menu: "M4 7h16M4 12h16M4 17h10",
  close: "M6 6l12 12M18 6 6 18",
  check: "M5 12.5l4.5 4.5L19 7.5",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  arrow: "M5 12h14M13 6l6 6-6 6",
  chevron: "M9 6l6 6-6 6",
  down: "M6 9l6 6 6-6",
  bookmark: "M6 4h12v17l-6-4-6 4z",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3.5 2",
  lock: "M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3",
  filter: "M4 6h16M7 12h10M10 18h4",
  pin: "M12 21s7-6 7-11.5A7 7 0 0 0 5 9.5C5 15 12 21 12 21M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",
  building: "M4 21V5l9-2v18M13 9h7v12M2 21h20M7.5 8.5h2M7.5 12.5h2M7.5 16.5h2M16 13h1.5M16 17h1.5",
  trash: "M5 7h14M9 7V4h6v3M7 7l1 14h8l1-14",
  download: "M12 4v11M7 11l5 5 5-5M4 20h16",
  copy: "M8 8h12v12H8zM16 8V4H4v12h4",
  alert: "M12 4l9.5 16h-19zM12 10v4M12 17h.01",
  exit: "M14 4h6v16h-6M10 8l-4 4 4 4M6 12h10",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M3 12h18M12 3c3 3 3.5 6 3.5 9s-.5 6-3.5 9c-3-3-3.5-6-3.5-9s.5-6 3.5-9",
  chat: "M4 5h16v12H10l-5 4v-4H4z",
} as const;
export type IconName = keyof typeof paths;
/** Icons that point along the reading direction and must mirror in RTL. */
const directional = new Set<IconName>(["arrow", "chevron", "send", "live", "exit"]);

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg className={directional.has(name) ? "icon icon-dir" : "icon"} viewBox="0 0 24 24" width={size} height={size}
      fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
