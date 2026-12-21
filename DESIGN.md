# The Rye Counter — "Take a number"

Design plan for the starter (Batch 01, row 8). Written before the build and
kept as the reference for later changes.

## Subject, audience, the page's one job

The Rye Counter is a fictional deli counter on Lorain Yard in Ohio City,
Cleveland: corned beef and pastrami brined and steamed in the back, sliced on
the machine when the order comes in and piled on seeded rye; soup every
morning, latkes fried to order, cold cuts by the pound, trays for the office.
Its customers are people who work nearby and order lunch from a desk, office
managers who order a tray two days ahead, and neighbours who pick up a pound
of pastrami on a Saturday. The site's one job: get a sandwich (or a tray)
ordered exactly as the customer wants it, and tell them plainly where their
order is.

## Signature: the now-serving sign

Every deli counter has two pieces of hardware: the red dispenser where you
take a number, and the black box on the wall with red light-up numbers that
says whose turn it is. On this site **the now-serving sign carries the
order**. It is a black enamel box with a red LED dot-matrix display, drawn in
SVG from a 5 × 7 dot font (letters, figures and a few signs), and it only ever
shows facts the engine gives:

- **Home, top:** the sign hangs over the headline, beside the tile wall, and
  shows the engine's pickup time ("PICKUP IN ABOUT" / `12 MIN`, from the
  ordering status); under the glass, today's counter hours (the dashboard's
  week) and the delivery time. Closed, it shows when ordering opens again
  (from `nextOpenAt`, e.g. `WED 10:30AM`); paused or off, it says so. It never
  shows a queue position or a wait the engine does not give. The owner can
  switch it off; a plain status line then says the same.
- **Order placed: the number you took.** A red pull-tab ticket (the shape of
  the dispenser's ticket: a die-cut tab with two notches and a punched hole)
  carries the engine's order code, large. That is the only paper object on
  the site, and it holds one thing: the number.
- **Tracking:** the sign again, now showing the order code in LED. The words
  printed on its housing follow the engine's status ("SENT TO THE COUNTER",
  "ACCEPTED", "ON THE SLICER", "NOW SERVING" when it is ready for pickup, "ON
  ITS WAY" for delivery, "THANK YOU" when done), and a row of indicator lamps,
  one per step of the engine's flow: steps done are salami red, the current
  one is lit like the sign, the rest are off.

The LED face is used for nothing else: no decorative numbers, no marquee, no
animation (the lamps do not blink).

How this differs from its neighbours: Lowtide prints the order as a paper
object (cup marks); Post Oak types it on a butcher-paper ticket. Here the
order is light in a box on the wall, and the only paper is a tab with a
number on it.

## Sandwiches as cross-sections

Every sandwich is photographed the same way: cut in half, the halves stacked,
both cut faces straight at the camera, at counter height, so the menu shows
what is inside: the layers are the description. One reference photograph
(the corned beef) set the light, the angle and the set: pale mint square tiles
with white grout behind, a brushed steel counter, a square of white deli
paper. Soups, sides, sweets and the tray share that set.

## Palette

| Name | Hex | Use |
|---|---|---|
| Tile | `#B4D2C1` | the tile wall (CSS tiles, white grout) behind the hero and the slicer band; sampled from the photographs' wall |
| Grout white | `#F5F8F6` | grout lines; the cool white of panels |
| Paper | `#FFFFFF` | the page, the menu, sheets, forms |
| Steel | `#E7ECE9` | photo frames, the order column, quiet panels |
| Deli ink | `#13201A` | text (green-black, never pure black) |
| Ink 2 | `#46564E` | secondary text (7.4:1 on white) |
| Salami | `#A61E26` | what a customer presses, the ticket (white on it 7.1:1) |
| Sign black | `#121614` | the sign housing and the footer |
| LED red | `#FF3B2E` | lit LED dots, lit lamps; only inside the sign |

No cream, no serif, no terracotta. Red appears in two jobs only: what you
press, and light in the sign.

## Type

- **League Gothic** (variable, width axis): the display face. The compressed
  American gothic of enamel shop signs and price cards. Capitals only, for
  headings, the wordmark and sandwich names; never for running text.
- **IBM Plex Sans** (variable, width and weight): everything people read,
  every price (tabular figures) and the labels (at 80 % width, capitals,
  tracked: the words printed on the sign's housing and the menu's small
  labels).
- **The LED dot font**: not a font file, an SVG drawing of 5 × 7 dots for the
  sign only.

The plan's starting point was a classic serif body. A compressed gothic over
a serif body is exactly the broadsheet look this batch must avoid, so the
body is an engineered sans instead: it belongs with the steel, the enamel
and the light.

## Layout

```
Desktop (≥ 1200)
┌───────────────────────────────────────────────────────────────┐
│ THE RYE COUNTER  Ohio City     Menu  The counter  Visit  Track [Order] │
├───────────────────────────────────────────────────────────────┤
│ tile wall ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│ ┌──────────────────────┐                ┌──────────────────┐  │
│ │ PICKUP IN ABOUT      │                │                  │  │
│ │ ●●● 12 MIN (LED)     │                │  corned beef,    │  │
│ └──────────────────────┘                │  cut face out    │  │
│ SLICED TO ORDER.                        │  (4:5 photo)     │  │
│ PILED ON RYE.                           │                  │  │
│ intro                                   │                  │  │
│ [▸ Start your order (ticket)]  The counter                  │  │
├───────────────────────────────────────────────────────────────┤
│ note over the menu                                             │
│ THE MENU  tabs ───────────────────────────────── │ YOUR ORDER │
│ FROM THE SLICER: cross-section cards, 2 across   │  column    │
│ soups & sides: tiles · by the pound: rows        │            │
├───────────────────────────────────────────────────────────────┤
│ slicer photo (wide) │ tile band: the story preview             │
│ visit: address, phone │ room photo                             │
│ footer (sign black)                                            │
└───────────────────────────────────────────────────────────────┘
Phone: sign full width on the tiles, headline, ticket button, photo;
menu cards one across; the order bar at the bottom.
```

## Self-critique (before building)

- Against Assembly (mustard, Big Shoulders, exploded burger): both use a
  condensed gothic. Here it is a narrower, older wood-type gothic in a quiet
  role on white and tile; the hero's character is the black sign and the
  mint wall, not type on a saturated field. No layer labels, no diagram.
- Against Fieldwork (forest green, chalk): the green here is a pale tile, the
  ink is near black, and the dark element is a black sign, not a forest field.
- Against Lowtide and Post Oak: no printed or typed order. The order is shown
  as light (codes and lamps), and the ticket carries only the number.
- Generic-default check: not cream + serif + terracotta, not black + one acid
  accent (the black is one box, on a pale page), not a broadsheet (no hairline
  column grid; cards and a wall).
