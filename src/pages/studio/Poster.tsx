import { useEffect, useRef, useState } from "react";
import { toast } from "../../components/toast";
import { Panel, WsPage } from "../../components/workspace";
import { Button, Input, Textarea } from "../../components/ui";
import { useLang } from "../../lib/i18n";

const W = 1080, H = 1350;
/** Draws the share-ready poster. The same canvas is previewed and downloaded. */
async function draw(canvas: HTMLCanvasElement, v: Record<"title" | "venue" | "city" | "when" | "price" | "kit" | "name", string>, rtl: boolean, footer: string) {
  const c = canvas.getContext("2d")!;
  const family = rtl ? '"IBM Plex Sans Arabic"' : '"Inter Variable"';
  await Promise.all([400, 600, 700].map((w) => document.fonts.load(`${w} 40px ${family}`, rtl ? "نبرا" : "NUBRA")));
  c.direction = rtl ? "rtl" : "ltr";
  c.textAlign = "start";
  const x = rtl ? W - 90 : 90, max = W - 180;
  c.fillStyle = "#0E3B2E"; c.fillRect(0, 0, W, H);
  const lines = (text: string, size: number, weight: number, limit: number) => {
    c.font = `${weight} ${size}px ${family}, sans-serif`;
    const out: string[] = []; let line = "";
    for (const word of text.split(/\s+/)) { const next = line ? `${line} ${word}` : word; if (c.measureText(next).width > max && line) { out.push(line); line = word; } else line = next; }
    if (line) out.push(line);
    return out.slice(0, limit);
  };
  const heights = [10, 18, 34, 30, 22, 52, 74, 80, 60, 32, 24, 56, 78, 92, 100, 84, 62, 46, 32, 20, 12];
  const gap = max / heights.length;
  heights.forEach((h, i) => { const cx = 90 + gap * i + gap / 2, tall = h * 1.9; c.fillStyle = `rgba(228,239,233,${0.25 + (i / 21) * 0.5})`; c.beginPath(); c.roundRect(cx - 8, 250 - tall / 2, 16, tall, 8); c.fill(); });
  c.fillStyle = "#D9C7A7"; c.beginPath(); c.roundRect(90 + gap * 5.5 - 8, 128, 16, 52, 8); c.fill();
  let y = 520; c.fillStyle = "#fff";
  const size = v.title.length > 50 ? 64 : 80;
  for (const l of lines(v.title, size, 700, 4)) { c.fillText(l, x, y); y += size * 1.35; }
  c.fillStyle = "#D9C7A7"; c.font = `600 38px ${family}, sans-serif`; if (v.name) { c.fillText(v.name, x, y + 6); y += 60; }
  c.fillStyle = "rgba(255,255,255,.9)"; y = Math.max(y + 30, 860);
  for (const row of [v.when, [v.venue, v.city].filter(Boolean).join(rtl ? "، " : ", "), v.price].filter(Boolean)) { c.font = `600 42px ${family}, sans-serif`; c.fillText(row, x, y); y += 68; }
  c.fillStyle = "rgba(255,255,255,.72)";
  for (const l of lines(v.kit, 32, 400, 2)) { c.fillText(l, x, y); y += 48; }
  c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(90, H - 150, max, 2);
  c.fillStyle = "#fff"; c.font = `700 40px "Inter Variable", sans-serif`; c.fillText("NUBRA", x, H - 80);
  c.textAlign = "end"; c.font = `400 30px ${family}, sans-serif`; c.fillStyle = "rgba(255,255,255,.72)"; c.fillText(footer, rtl ? 90 : W - 90, H - 80);
}
export function PosterPage() {
  const { t, dir, date, amount, currency, currencyName, time } = useLang();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [v, setV] = useState({ title: "", name: "", city: "", venue: "", date: "", time: "", price: "", kit: "" });
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }));
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!canvas.current) return;
      const when = v.date ? date(`${v.date}T08:00:00Z`) + (v.time ? t("، ", ", ") + time(v.time) : "") : "";
      void draw(canvas.current, { ...v, title: v.title.trim() || t("عنوان دورتك القادمة", "Your upcoming course title"), when, price: Number(v.price) > 0 ? amount(Number(v.price)) : "" }, dir === "rtl", t("للخبرةِ صوتٌ يُسمَع", "Where Expertise Finds Its Voice"));
    }, 120);
    return () => clearTimeout(timer);
  }, [v, t, dir, date, amount, time]);
  const download = () => canvas.current?.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    Object.assign(document.createElement("a"), { href: url, download: "nubra-poster.png" }).click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(t("نُزّل البوستر.", "Poster downloaded."));
  }, "image/png");
  return (
    <WsPage title={t("بوستر الدورة القادمة", "Course poster")} lead={t("اكتب التفاصيل ونزّل صورة جاهزة للمشاركة. تتبع لغة البوستر لغة الموقع.", "Enter the details and download a share-ready image. The poster follows the site language.")}>
      <div className="editor"><Panel title={t("التفاصيل", "Details")}><div className="form"><Input label={t("عنوان الدورة", "Course title")} maxLength={90} value={v.title} onChange={set("title")} /><Input label={t("اسم المحاضر", "Lecturer")} maxLength={50} value={v.name} onChange={set("name")} />
        <div className="form-2"><Input label={t("المدينة", "City")} maxLength={30} value={v.city} onChange={set("city")} /><Input label={t("المكان", "Venue")} maxLength={40} value={v.venue} onChange={set("venue")} /><Input label={t("التاريخ", "Date")} type="date" value={v.date} onChange={set("date")} /><Input label={t("الوقت", "Time")} type="time" value={v.time} onChange={set("time")} /></div>
        <Input label={t(`السعر (${currencyName()})`, `Price in ${currency}`)} type="number" min="1" step="any" inputMode="decimal" value={v.price} onChange={set("price")} /><Textarea label={t("الحقيبة التدريبية", "Training package")} optional maxLength={110} rows={2} value={v.kit} onChange={set("kit")} /></div></Panel>
        <Panel title={t("المعاينة", "Preview")} action={<Button size="sm" icon="download" disabled={!v.title.trim()} onClick={download}>{t("نزّل الصورة", "Download image")}</Button>}><canvas ref={canvas} width={W} height={H} className="poster" role="img" aria-label={t("معاينة البوستر", "Poster preview")} /></Panel></div>
    </WsPage>
  );
}
