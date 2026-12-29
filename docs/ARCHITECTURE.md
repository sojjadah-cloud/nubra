# Architecture

React 19, TypeScript, React Router, Motion, and Vite. No CSS framework and no state library: the app does not need them.

```
src/
  data/        Catalogue, experts, learning content, platform rules
  lib/         Language, formatting, search, browser storage, SEO, hooks
  components/  UI kit, cards, site shell, workspace shell, voiceprint
  pages/       public/, learn/, studio/
  styles/      tokens.css holds every design token
scripts/prerender.mjs   Renders each route to HTML in Arabic and English
server.mjs              Production server with no dependencies
tests/                  unit (Vitest) and e2e (Playwright + axe)
```

## Decisions

- **Vite with prerendering, not Next.js.** There is no server-side data. Static HTML is faster, cheaper, and matches the existing hosting.
- **Language lives in the URL.** Arabic at `/`, English at `/en`. Copy is written inline as `t("عربي", "English")`, so neither language can be forgotten.
- **Voiceprint.** Each expert and course gets a stable waveform drawn like the logo. The hero wave is the catalogue itself: one bar per field, height by number of titles.
- **Browser storage only.** `lib/store.ts` is the single place that reads and writes demo state. It validates what it loads. Replacing it with API calls is the main step towards a backend.
- **The workspace gate is not security.** It is a preview switch. Real roles must be enforced on a server.
- **GSAP was not added.** CSS and Motion cover every effect used here.

## Environment

| Variable | Purpose | Default |
|---|---|---|
| `PORT` | Server port | `3000` |
| `SITE_URL` | Base for canonical links and the sitemap, read at build time | the Railway URL |

Set `SITE_URL` when a custom domain is connected.
