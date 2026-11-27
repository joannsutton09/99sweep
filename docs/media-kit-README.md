# 99Sweepstakes media kit: how to update

Live: https://99sweepstakes.com/media-kit (alias `/press` and `/press-kit` → 301 to `/media-kit`).

## One data source

Everything comes from **`src/data/media-kit.ts`**:

| Output | File | Notes |
| --- | --- | --- |
| Page `/media-kit` | `src/app/media-kit/page.tsx` | Static (`force-static`); all values are in the raw HTML. |
| `/media-kit.json` | `src/app/media-kit.json/route.ts` | `mediaKitJson()`: every field in one object. |
| `/llms.txt` | `src/app/llms.txt/route.ts` | Short summary + links. |
| Private tracker `/media-kit/tracker` | `src/app/media-kit/tracker/page.tsx` | noindex, disallowed in robots.txt, not in the sitemap. |
| Zips | `scripts/build-media-kit-zip.mjs` | Runs in `pnpm build` before `next build`; output is git-ignored. |

Change a value once in `src/data/media-kit.ts` and the page, JSON and llms.txt all update on the next deploy.
Bump `MK_LAST_UPDATED` when content changes.

## Rules

- **Never invent facts.** Unknown values stay `null`; they render as **TODO** and appear in the TODO list
  (`todoList()`), in the JSON (`null`) and at the bottom of the page.
- No stats, payout or income claims, no game counts, no coin-currency wording, no links to removed games.
- Testimonials, press mentions, metrics: only real, attributable and dated.
- Field `id`s are permanent anchors (`/media-kit#short-description`). Do not rename them.
- `maxChars` limits (tagline 60, one-line 100, short 160, medium 300) are enforced by
  `src/__tests__/media-kit.test.ts`.

## Assets (`public/media-kit/`)

- `logos/`, `icons/`: derived only by cropping/keying/resizing the exact approved logo art
  (`/workspace/brand/final/source.png` and the files in `public/brand/`; script: `scripts/media-kit/derive-logos.py`). Never redraw, trace or recolor.
  Missing variants (SVG, all-black, all-white, grayscale, dark-wordmark for light backgrounds) stay TODO
  until the designer supplies them. Drop the file in, add it to `logos` in the data file with its size.
- `social/`: OG 1200×630 and X header 1500×500 are the approved social covers (official logo as-is on the
  brand background); Product Hunt thumbnail 240×240 is the app icon resized.
- `screenshots/`: real captures of the live site with Playwright (`scripts/media-kit/capture-screenshots.mjs`) (desktop 1440×900, mobile 390×844,
  standard 1920×1080, 1280×720, 1270×760). The site has one theme, so there are no light/dark pairs.
  To refresh: `node scripts/media-kit/capture-screenshots.mjs` (copy it into the repo root if module resolution fails),
  keep the same file names, update captions/alt text in the data file if the pages change.
- `team/`: Olivia Jane Parker headshot (owner-confirmed).

After adding or replacing files, run `pnpm media-kit:zip` locally to check the zips (the deploy builds them).

## Product type note (directories)

99Sweepstakes is a **website/web platform with player guides, not SaaS**: no plans, no trial, no API, no
integrations. Software-review directories such as **G2 and Capterra may reject the listing**; prefer
general product/website directories. The JSON-LD intentionally has **no SoftwareApplication** entity;
add one only if a real installable app or web application with an offer exists.

## Tracker

`/media-kit/tracker` is seeded with directory names only. Record submissions (date, status, listing URL,
login email, notes) there or in a private sheet. Never store passwords in the repo.
Use the UTM format: `https://99sweepstakes.com/?utm_source={directory}&utm_medium=listing&utm_campaign=directory-submission`.

## Password gate (private kit)

`/media-kit`, `/media-kit/tracker`, `/media-kit.json` and `/media-kit/*.zip` are private (owner request).
`src/middleware.ts` + `src/lib/media-kit-auth.ts`: unauthenticated HTML requests go to the noindex form at
`/media-kit-access` (POST `/api/media-kit-access`); JSON/zip get 401. A correct password sets the httpOnly,
secure, sameSite=lax cookie `mk_access` (HMAC-SHA256 of the secret, 30 days). `/press` and `/press-kit`
301 to `/media-kit`, so they land on the gate too. The kit is noindex and not in the sitemap or llms.txt.

The password is **only** in the Vercel env var `MEDIA_KIT_PASSWORD` (Production) on the 99sweepstakes
project. Never commit it. To change it:
`vercel env rm MEDIA_KIT_PASSWORD production` then `vercel env add MEDIA_KIT_PASSWORD production --sensitive`
(from a linked folder, `--global-config /workspace/.vercel-99 --scope 99-sweepstakes`), then redeploy.
Changing it logs everyone out. If the env var is missing, the kit stays locked (fails closed).
Images under `/media-kit/logos|icons|social|screenshots|team/` stay public (only the zips are gated);
`/brand` and `/authors` are public.
