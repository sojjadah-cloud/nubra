/* Production server: static files from dist, compression, caching, security headers, real 404s. */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const root = resolve(fileURLToPath(new URL("./dist", import.meta.url)));
const port = Number(process.env.PORT ?? 3000);
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff", ".xml": "application/xml; charset=utf-8", ".txt": "text/plain; charset=utf-8" };
const security = {
  "Content-Security-Policy": "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'",
  "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};
/* Exchange rates per Omani rial, refreshed once a day. dist/rates.json is the fallback. */
let rates = null;
async function refreshRates() {
  try {
    const codes = Object.keys(JSON.parse(await readFile(join(root, "rates.json"), "utf8")).rates);
    const res = await fetch("https://open.er-api.com/v6/latest/OMR", { signal: AbortSignal.timeout(10_000) });
    const body = await res.json();
    if (!res.ok || body.result !== "success" || body.base_code !== "OMR") throw new Error(`rates: ${res.status}`);
    rates = JSON.stringify({ updated: new Date(body.time_last_update_unix * 1000).toISOString().slice(0, 10), rates: Object.fromEntries(codes.filter((c) => body.rates[c] > 0).map((c) => [c, body.rates[c]])) });
  } catch (error) { console.warn("Exchange rates not refreshed, keeping the last ones:", error.message); }
}
const isFile = async (path) => { try { return (await stat(path)).isFile(); } catch { return false; } };

const server = createServer(async (req, res) => {
  const send = (status, headers, body) => { res.writeHead(status, { ...security, ...headers }); res.end(req.method === "HEAD" ? undefined : body); };
  try {
    if (req.method !== "GET" && req.method !== "HEAD") return send(405, { Allow: "GET, HEAD" }, "");
    let path, query;
    try { const url = new URL(req.url, "http://local"); path = decodeURIComponent(url.pathname); query = url.search; } catch { return send(400, {}, "Bad request"); }
    if (path === "/healthz") return send(200, { "Content-Type": "text/plain", "Cache-Control": "no-store" }, "ok");
    if (path === "/rates.json" && rates) return send(200, { "Content-Type": "application/json", "Cache-Control": "public, max-age=3600" }, rates);
    if (path.length > 1 && path.endsWith("/")) return send(308, { Location: encodeURI("/" + path.replace(/^\/+|\/+$/g, "")) + query }, "");
    let file = resolve(join(root, path)), status = 200;
    if ((file !== root && !file.startsWith(root + sep)) || path.includes("\0")) return send(400, {}, "Bad request");
    if (!extname(file)) file = join(file, "index.html");
    if (!(await isFile(file))) {
      if (extname(path)) return send(404, { "Content-Type": "text/plain" }, "Not found");
      status = 404;
      file = join(root, /^\/en(\/|$)/.test(path) ? "en/404.html" : "404.html");
    }
    const ext = extname(file), accept = String(req.headers["accept-encoding"] ?? "");
    const headers = { "Content-Type": types[ext] ?? "application/octet-stream", Vary: "Accept-Encoding", "Cache-Control": path.startsWith("/assets/") ? "public, max-age=31536000, immutable" : ext === ".html" ? "no-cache" : "public, max-age=3600" };
    for (const [encoding, suffix] of [["br", ".br"], ["gzip", ".gz"]])
      if (accept.includes(encoding) && (await isFile(file + suffix))) return send(status, { ...headers, "Content-Encoding": encoding }, await readFile(file + suffix));
    let body = await readFile(file);
    if (ext === ".html" && accept.includes("gzip")) { body = gzipSync(body); headers["Content-Encoding"] = "gzip"; }
    send(status, headers, body);
  } catch (error) { console.error(error); if (!res.headersSent) send(500, { "Content-Type": "text/plain" }, "Server error"); else res.end(); }
});
server.listen(port, "0.0.0.0", () => console.log(`NUBRA listening on ${port}`));
void refreshRates();
setInterval(refreshRates, 24 * 3600 * 1000).unref();
process.on("SIGTERM", () => server.close(() => process.exit(0)));
