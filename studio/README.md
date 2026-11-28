# Barakart Studio

The content editor for **barakart**, Alabi Mubarak's online exhibition. Built on [Sanity](https://www.sanity.io) (Free plan).

Alabi edits the **content** here: works, series, status, prices and site settings. The **layout** (rooms, the pencil line, doorways, the halo) lives in the website code and follows the Figma file:
https://www.figma.com/design/o72J8S2x2REGpRqnTft8f7

---

## For the developer

### Setup (about 15 minutes)

1. Create a project at sanity.io (Free plan) and copy its **Project ID**.
2. `cp .env.example .env`, then fill in `SANITY_STUDIO_PROJECT_ID`.
3. `npm install`
4. `npm run dev` opens the Studio at http://localhost:3333.
5. Load the six rooms and site settings:
   `npx sanity dataset import seed/series-and-settings.ndjson production`
6. Deploy the Studio so Alabi can use it from his phone:
   `npm run deploy` publishes it to https://barakart.sanity.studio. Change `studioHost` in `sanity.cli.ts` if that name is taken.
7. Invite Alabi under sanity.io → project → Members, as **Editor**.
8. Add a webhook (sanity.io → API → Webhooks) that triggers the website's rebuild on publish, so his changes go live in about a minute.

Checks: `npm run typecheck` and `npx sanity schema validate` both pass, and `npm run build` builds.

### Content model

| Type | What it is | Notes |
|---|---|---|
| `series` | A room | `roomNumber` sets visiting order. `wallColour` and `moment` come from fixed lists (see `schemaTypes/palette.ts`, which matches the Figma variables). `chapters` only for Figure Studies. `titleInYoruba` → render the title with `lang="yo"`. |
| `artwork` | One work | `image.alt` is **required** (accessibility). Width and height are both set or both empty. `price` only when `status = available-price`. `orderRank` is the wall order (drag in "Arrange the walls"). |
| `siteSettings` | Single document | WhatsApp number (digits, international format), Instagram, email, headline, intro, bio, portrait and alt, catalogue PDF. |

### What the website calculates (never typed by Alabi)

- **Room stats:** works = count; year = series year; available = count of `available-price` + `available-enquire`.
- **Red dot:** `status == "sold"`, always next to the word "Sold".
- **WhatsApp button:** shown for both "available" statuses. It links to `https://wa.me/<whatsappNumber>?text=<encoded message>`, with the message "Hello Alabi, I'm interested in <title> (<w × h cm>) from <series>. Is it still available? <page URL>". Leave out the size if it isn't set.
- **See it at scale:** only when width and height are both set (rules in the Figma "Artwork page — template rules" panel).
- **Next on the wall:** the next three works by `orderRank` within the series, then carries on into the next room by `roomNumber`.
- **Homepage:** shows only works with `featured == true` and an available status, and **never shows prices**.

### Example queries (GROQ)

```groq
// A room with its works in wall order
*[_type == "series" && slug.current == $slug][0]{
  ..., "works": *[_type == "artwork" && references(^._id)] | order(orderRank)
}

// Available count per room
*[_type == "series"] | order(roomNumber){
  title, "available": count(*[_type == "artwork" && references(^._id) && status in ["available-price","available-enquire"]])
}
```

### Importing the existing works

The photos live in the Barakart project folder under `assets/<series>/` (FS01.jpg …). Use a short script with `@sanity/client` to upload each image (`client.assets.upload('image', file)`) and create the `artwork` documents from the catalogue (titles, sizes, years, prices, sold / not for sale). Ask Alabi for each work's alt text, or draft it and have him check it.

---

## For Alabi — a quick guide

Open **barakart.sanity.studio** on your phone or laptop and sign in.

**Add a new work**
1. Tap **All works**, then the **+** button.
2. Add the **photo**: straight on, the whole work, edges included.
3. **Describe the drawing** in one sentence, for people who can't see it.
4. Fill in the title, series, medium, size and year. If you haven't measured it yet, leave the size empty.
5. Under **Status & price**, choose a status. Add a price only if you want it shown.
6. Tap **Publish**. The site updates in about a minute.

**Sold a work?** Open it, set Status to **Sold**, then Publish. The red dot and the room's count update automatically, and the WhatsApp button disappears.

**Change the order on a wall:** open **Arrange the walls** and drag works up or down.

**Write about a series:** open **Series (rooms)**, choose the series and type in **About this series**.

**Change your WhatsApp number, bio or portrait:** open **Site settings**.

You can't break the design from here: colours, layout and the pencil line are all built in.
