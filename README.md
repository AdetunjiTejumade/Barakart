# Barakart

The website of **Alabi Mubarak**, a self-taught artist in Lagos who draws in pastel and coloured pencil. It's laid out as a small online exhibition: each series is a room, each drawing hangs on a wall, and a single pencil line runs down the homepage and signs his name at the end.

**Live:** [barakart.pages.dev](https://barakart.pages.dev) · **Design:** [Figma](https://www.figma.com/design/o72J8S2x2REGpRqnTft8f7) · **Instagram:** [@barakart_](https://www.instagram.com/barakart_/)

## Stack

| | |
| --- | --- |
| Site | [Astro](https://astro.build), static HTML, plain CSS, a few small TypeScript scripts |
| Content | [Sanity](https://www.sanity.io): the artist edits works, rooms and settings at `barakart.sanity.studio` |
| Hosting | Cloudflare Pages, with one Pages Function for the guestbook |
| Analytics | Cloudflare Web Analytics (no cookies) |

```
web/      the website
studio/   the Sanity Studio (content schema, desk structure, maintenance scripts)
```

## Run it locally

Needs Node 22.

```sh
cd web
npm install
npm run dev                          # http://localhost:4321, content from Sanity
CONTENT_SOURCE=local npm run dev     # offline, from web/src/data/local.ts
npm run build                        # static site in web/dist
npm run check                        # type check
```

The Sanity project ID and dataset have defaults, so no `.env` is needed to read the public dataset. See `web/.env.example` for the options.

## Pages

| URL | |
| --- | --- |
| `/` | The exhibition walked top to bottom, following the pencil line |
| `/gallery` | Floor plan of the six rooms, and every work at once: filter by series, medium or availability; wall, grid or list view |
| `/rooms/{series}` | One room per series, each with its own moment (a glowing core, daylight, a halo you can rotate, a drifting title) |
| `/works/{artwork}` | One drawing: details, enquire on WhatsApp, "See it at scale" next to an A4 sheet, next on the wall |
| `/api/guestbook` | Guestbook handler (Pages Function) |

## How it's built

- **Design tokens.** `web/src/styles/tokens.css` mirrors the Figma variables one to one; no other colours or fonts appear in the code.
- **Homepage layout.** From 1100 px up, each element keeps its Figma position on a 1440-unit stage that scales with the window, so the page matches the design exactly. Tablets (700 to 1099 px) get their own stage from the tablet frame, and phones get a single column from the same HTML.
- **The pencil line.** `web/src/scripts/line.ts` draws Figma's path as you scroll. The pen sits at 62% of the screen (70% on phones), eases toward its target with `1 − 0.78^(dt/16.7)`, never undraws, and slows to 0.75 px/ms for the signature. Below 1100 px, `small-line.ts` builds a path to fit the screen. With reduced motion on, the line is simply there.
- **Images.** Never cropped: each drawing sits on a 4:5 mount. Local photos go through Astro's image pipeline (AVIF and WebP); Sanity photos use its image CDN with `srcset`.
- **Page transitions.** Native cross-document View Transitions; other browsers get normal page loads.
- **Enquiries.** Every work has an Enquire button that opens WhatsApp with the title already written (Instagram DMs as a fallback).
- **Guestbook.** Notes are checked by Cloudflare Turnstile and a rate limit, then saved to Sanity unapproved; they appear on the site once the artist approves them.
- **Accessibility.** Aiming for WCAG 2.2 AA: skip link, landmarks, required alt text, visible focus, a keyboard-operable halo (radio group), a focus-trapped menu, reduced motion, `lang="yo"` on Yoruba titles, and "Sold" always written as text, never colour alone.

## Publishing

- **Content.** Publishing in the Studio calls a Cloudflare deploy hook (Sanity webhook "Rebuild the website"), and the site rebuilds in about a minute.
- **Code.** Every push to `main` deploys. GitHub Actions runs `astro check`, the build, an axe accessibility scan, and the Studio's type and schema checks.
- **Cloudflare Pages settings.** Root `web`, build `npm run build`, output `dist`. Plain settings live in `web/wrangler.toml`; secrets go in the dashboard:

| Secret | For |
| --- | --- |
| `TURNSTILE_SECRET` | Guestbook spam check |
| `GUESTBOOK_WRITE_TOKEN` | Saving guestbook notes to Sanity (Editor token) |
| `EMAIL_API_KEY` | Emailing notes to the artist via Resend (once there's a domain) |

## Studio scripts

One-off content fixes live in `studio/scripts` and run with your Sanity login:

```sh
cd studio
npx sanity exec scripts/<name>.ts --with-user-token
```

## Still to come

- Room statements and the bio in the artist's own words (the current text paraphrases his captions)
- Sizes and years for Blue Maiden I and IV and the three Àsà works; details for Figure Studies 29 to 31
- A domain, then guestbook email

## Credits

Artwork © Alabi Mubarak. All rights reserved; the drawings may not be reused without permission.
Design and build: Tejumade Adetunji.
