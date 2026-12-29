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
- **The visual language is sound.** `components/Tiles.tsx` holds nine sound motifs and one symbol for each of the 13 fields. The hero stands them in columns shaped like the logo; a tap spreads through them as a ripple. Surfaces are speech bubbles: round, with one tail corner (`--tail`).
- **Voiceprint.** Each expert and course gets a stable waveform drawn like the logo.
- **Scroll motion is CSS.** `styles/motion.css` uses `animation-timeline`, so it runs off the main thread. Browsers without it get simple entrances. Everything stops for `prefers-reduced-motion` and for the in-app setting, and the hero has a pause button.
- **Browser storage only.** `lib/store.ts` is the single place that reads and writes personal state. It validates what it loads. Replacing it with API calls is the main step towards a backend.
- **The workspace gate is not security.** It is a preview switch. Real roles must be enforced on a server.
- **GSAP was not added.** CSS and Motion cover every effect used here.

## Environment

| Variable | Purpose | Default |
|---|---|---|
| `PORT` | Server port | `3000` |
| `SITE_URL` | Base for canonical links and the sitemap, read at build time | the Railway URL |

Set `SITE_URL` when a custom domain is connected.
- **Country and currency.** `data/countries.json` holds countries, time zones, and rates per Omani rial. Prices are set in rials and `money()` converts them. The country comes from the device's time zone (`lib/currency.ts`) or the visitor's choice; no location is requested and nothing is sent. Pegged currencies use fixed rates. For the others `server.mjs` refreshes `/rates.json` once a day from open.er-api.com, which requires the attribution link in the footer; built-in rates are the fallback. Amounts a visitor types keep the currency they were typed in (`amount()`).
- **No invented people.** The site lists consultation topics and prices, not named experts, reviews, or ratings. Add real profiles only for real, consenting people.
