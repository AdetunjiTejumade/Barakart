# Barakart

The website for **Alabi Mubarak** — a small online exhibition of his drawings, built from the Figma design and the build spec.

| Folder | What it is |
| --- | --- |
| `web/` | The website: [Astro](https://astro.build), static, plain CSS, a few small scripts. Deploys to Cloudflare Pages. |
| `studio/` | The content editor Alabi uses: [Sanity Studio](https://www.sanity.io). Deploys to `barakart.sanity.studio`. |

Design: [Figma file](https://www.figma.com/design/o72J8S2x2REGpRqnTft8f7) · Spec: [Barakart website — build spec & plan](https://claude.ai/artifact/LVo4NtzePLUSYSvcNCUGy7)

## Run it

```sh
cd web
npm install
npm run dev        # http://localhost:4321
npm run build      # static site in web/dist
```

With no Sanity project yet, the site builds from the **local catalogue** in `web/src/data/local.ts` and the photos in `web/assets/works`. Once Sanity is set up, add `SANITY_PROJECT_ID` (see `web/.env.example`) and the same pages build from Sanity instead — no code changes.

## Pages

| URL | Page |
| --- | --- |
| `/` | Homepage — the exhibition walked top to bottom, with the pencil line |
| `/gallery` | Floor plan of the six rooms, and every work at once (filter by series, available only) |
| `/rooms/{series}` | One room per series, with its own moment (core glow, daylight, the halo, drifting title) |
| `/works/{artwork}` | Artwork page — the Figure Study 27 template, “See it at scale” next to an A4 sheet |
| `/api/guestbook` | Guestbook form handler (Cloudflare Pages Function) |

## How it's built

- **Tokens:** `web/src/styles/tokens.css` mirrors the Figma variables one-to-one. No other colours or fonts appear in the code.
- **Homepage:** on screens 1100 px and wider every element carries its Figma position on a 1440-unit stage that scales with the window (`web/src/styles/home.css`), so it matches the design exactly. Below that, the same HTML falls into one readable column.
- **The pencil line:** `web/src/scripts/line.ts`, path data from Figma in `web/src/data/home-lines.ts`. Numbers come from the motion study: pen at 62% of the screen (70% on phones), easing `1 − 0.86^(dt/16.7)`, loops draw whole, never undraws, the “Mubarak” signature capped at 0.75 px/ms. With reduced motion on, the line is simply there.
- **Images:** never cropped — fitted on a 4:5 mount. Local photos go through Astro's image pipeline (AVIF + WebP, 320–1600 px); Sanity photos use its image CDN.
- **Doorways:** native cross-document View Transitions; browsers without them get plain page loads.
- **Accessibility:** WCAG 2.2 AA target — skip link, landmarks, required alt text, visible focus ring, keyboard halo (radio group), focus-trapped menu, reduced motion, `lang="yo"` on Yoruba titles, “Sold” always written as text.

## Deploy (Cloudflare Pages)

1. Cloudflare → Pages → connect this repo. Root directory `web`, build command `npm run build`, output `dist`, Node 22.
2. Environment variables (Settings → Variables):
   - `SANITY_PROJECT_ID`, `SANITY_DATASET` (`production`), `SANITY_READ_TOKEN` (read-only) — once Sanity is set up
   - `SITE_URL` — the final domain once bought (until then `https://barakart.pages.dev`)
   - Guestbook: `EMAIL_API_KEY` (Resend), `EMAIL_TO` (Alabi's email), `EMAIL_FROM`, `GUESTBOOK_WRITE_TOKEN` (Sanity, Editor), `TURNSTILE_SECRET` + `PUBLIC_TURNSTILE_SITE_KEY`
3. Create a deploy hook and add it as a Sanity webhook (on publish/delete of `artwork`, `series`, `siteSettings`) so Alabi's changes go live in a minute or two.

## Waiting on Alabi

Search the code for `TODO(Alabi)`. In short: WhatsApp number (the Enquire button uses Instagram until then), series statements in his words, medium, size, year and price for Figure Studies 29–31 (sent without numbers, so hung last; shown as “—” for now). Figure Study 22 was removed and the studies after it renumbered, so the old 23–29 are now 22–28 and the old 27 (the room’s opening work) is now 26, sizes and years for Adetokunbo, Àsà, Blue Maiden and Everything, nothing; titles for the four untitled works; Figure Study 8's orientation; approval of the alt-text drafts in `web/src/data/local.ts`.
