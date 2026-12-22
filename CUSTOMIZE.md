# Making The Rye Counter yours

Most of the site is changed in the restaurant's dashboard, without touching
code. A few things are set once in the files, before the first deploy.

## In the dashboard (no code)

- **Menu, prices, sizes and choices (bread, mustard, cheese, what is piled
  on, sides), what is sold out, opening and ordering hours, closures,
  delivery areas, payment methods, tax, pausing orders.** The website shows
  them as the dashboard sets them. The pickup time on the sign is the
  dashboard's pickup preparation time.
- **Allergens** are set per item. An item should list everything its choices can
  bring too (a milk, a dip, an extra, a bread), as "may contain" when it depends
  on the choice. The demo's menu is fictional: enter what your own recipes hold.
- **Menu pictures:** add a photograph of your own to each item in the Menu
  section. An item without one is listed as a plain row, which looks
  intended: no empty frames.
- **The Website page** (fields declared in `src/content/schema.ts`):
  - *Name and colour:* the deli's name, its neighbourhood line, and the
    action colour (four choices, each checked against white text).
  - *Top of the home page:* the now-serving sign (switch it off to show a
    plain status line instead), the headline, the welcome text and the hero
    picture (an upright 4:5 sandwich, cut side facing you).
  - *Notice over the menu:* a short tag and one line for news; switch it off
    when there is nothing to say.
  - *The counter page:* heading, introduction, the steps from brine to rye,
    the slicer picture (also on the home page) and the bread picture.
  - *The visit page:* heading, text, parking, and the room.
  - *Footer:* links (email, social) and the small print (allergens).

  Save a draft, look at it in the preview beside the fields, then publish.
  Earlier versions stay in History.

## In the files, once, before the first deploy

- **`index.html`:** the title, the description, the link-preview (Open Graph)
  tags and the `Restaurant` structured data. Search engines and link previews
  read this file as it is, before any published words arrive, so write your
  own name, street, city, phone and email here (the words should match what
  you publish on the Website page).
- **The tile wall:** the green behind the hero picture, the slicer band and
  every menu photo is `--tile` in `src/styles.css`, with white grout lines
  drawn in CSS. It is sampled from the photographs' tile wall, so the two
  meet as one wall. If your own pictures have another backdrop, set `--tile`
  to its colour (and `--tile-size` to the size of its tiles), or shoot your
  food against pale green tile.
- **The link preview:** `public/photos/share.jpg` (1200 × 630) is a file,
  not a field.
- **The AI illustrations:** every food and room picture in this starter is an
  AI illustration made for the demo. Replace them with photographs of your own
  food and room before you open (`PHOTOS.md` lists each one, where it appears
  and its terms). Until the last one is replaced, the footer of your live site
  carries one small line saying the food pictures were made with AI.
- **The favicon:** `public/favicon.svg` is the red ticket on the sign's black.
- **The cross-sections:** `src/content/site.ts` names the menu category shown
  as large cross-section cards (`From the slicer`); every other category is
  shown as picture tiles, and any item without a picture as a plain row. If
  you rename that category in the dashboard, rename it here too.

## The look

- **Colours and type** are CSS variables at the top of `src/styles.css`. The
  action colour comes from the dashboard; the rest is set there. Headings and
  names are League Gothic (a condensed American wood-type gothic, in
  capitals); everything read at length, every price and the small labels are
  IBM Plex Sans. Both are self-hosted from `@fontsource-variable`.
- **The sign** is `src/site/Sign.tsx`: a 5 × 7 dot font drawn in SVG, letters,
  digits and `: - . / #` only. Its red (`--led`) is used nowhere else.
- **Keep it usable:** text contrast of at least 4.5:1, touch targets of at
  least 44 × 44 px, a visible focus ring, no sideways scrolling from 320 px
  up, and no motion when the visitor asks for reduced motion.
- **The dashboard's colour** is the `accent` and `accentText` props in
  `src/site/Admin.tsx`. The dashboard itself stays as the engine makes it.

## The demo restaurant

`src/demo/fixture.json` is the demo's menu, settings, hours and delivery
areas: a snapshot of what the engine returns, made by
`npm run snapshot-fixture` from a local engine database. Keep it fictional:
no real people, phone numbers or addresses (555-0100 to 555-0199 numbers and
`.example` domains are reserved for fiction; `npm test` checks this).

## Do not change

- The demo and preview notices in the footer and above "Place order", the
  "Demo order" labels and the "Demo dashboard" line (translate them if you
  need to; do not remove them).
- The mode logic in `src/lib/engine.ts`.
- The hidden spam-trap field in checkout.
- The tracking link format (`/track#t=…`).
- The order number on the ticket and the sign: it is the engine's order code.
- A field id in `src/content/schema.ts` that has been published: add new
  fields instead (and raise the schema's `version`).
