# Audit of the previous site

Audited at commit `7774190`. The live Railway site served these exact files.

## What existed

| Area | Finding |
|---|---|
| Framework | None. One `index.html`, one CSS file, seven global-scope scripts |
| Routing | None. Views toggled with `hidden`; no URLs, no Back button, nothing shareable |
| Backend, database, auth, APIs | None. `/api/*` returned 404 |
| Data | 468 bilingual course titles in 13 fields, 8 demo experts, 13 demo learning items |
| Hosting | Static files on Railway, deployed from `main` |

## Problems found and what was done

| Problem | Resolution |
|---|---|
| Refresh or Back lost the visitor's place | Real URL for every page, with filters kept in the URL |
| Page was empty without JavaScript | Every route is prerendered HTML in both languages |
| "Book", "Publish", "Request payout" and similar buttons only showed a toast | Built for real where a browser can do it (drafts, saving, poster). Otherwise shown as "opens at launch", never as a button |
| "Recommended" badge on four experts with 2 to 3 reviews, while the site's own rule requires 10 | The published rule is now computed. No demo expert meets it, and each profile shows progress towards it |
| Wrong Arabic plurals ("٣ دورة", "١٠ سنة خبرة") | All six Arabic plural forms through `Intl.PluralRules` |
| "468 approved courses" named no approving body, and the entries have no content | Described as catalogue titles |
| Searching "AI" also matched "training" | Short Latin abbreviations match whole words |
| Language choice forgotten between visits | Remembered, and part of the URL (`/en/...`) |
| Fonts loaded from Google | Same fonts, now self-hosted |
| No sitemap, canonical URLs, social metadata, or real 404 status | Added. Fictional expert and course pages are `noindex` |
| All render code in one 339-line file | Typed components, pages loaded on demand |

## Kept unchanged

The logo, every original colour value (three brighter colours were added later at the owner's request), IBM Plex Sans Arabic and Inter, the tagline, all 468 titles, all demo content, and all 17 studio sections. Shortened copy keeps the original rules.

## Later change

The invented experts, reviews, sample opportunity, and sample notification were removed together with every "demo" and "opens at launch" label. Consultation topics and prices stayed. See `ARCHITECTURE.md` for the country and currency rules.
