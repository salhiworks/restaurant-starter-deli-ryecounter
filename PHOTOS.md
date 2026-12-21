# Pictures in this starter

Every picture of food, bread, the slicer and the room in this starter is an
**AI illustration**. They were generated for the fictional Rye Counter on the
Profit Studio owner's Higgsfield account (GPT Image 2.6) in December 2026.
None of them is a photograph of a real deli's food. While the site runs as a
demo or a preview, its footer says so. A live site says so in one quiet
footer line ("Illustrative food pictures made with AI.") for as long as it
still shows one of them; the line goes away by itself once you have replaced
them all.

**Replace them with photographs of your own food and room before you open.**
A menu picture tells a customer what they will get, so it has to be yours.

- **Menu pictures:** add your own to each item in the dashboard's Menu
  section. (In the demo, the menu pictures are files in `public/photos/`,
  attached to the items by `src/demo/photos.json`.)
- **The hero sandwich, the slicer, the bread and the room:** replace them in
  the dashboard's Website Editor.
- **The link preview:** replace `public/photos/share.jpg`.

| Picture | What it shows | Where it appears |
|---|---|---|
| `hero.jpg` | A corned beef sandwich on rye, cut and stacked, cut faces forward, against pale green tile | Home page, top (Website Editor: "The sandwich") |
| `share.jpg` | The deli counter, cropped wide | Link previews (`index.html`) |
| `slicer.jpg` | A steel slicer cutting pastrami onto deli paper | Home page and The counter (Website Editor: "The slicer") |
| `rye.jpg` | Seeded rye loaves on a rack, one sliced | The counter, at the end (Website Editor: "The bread") |
| `room.jpg` | The counter: a glass case of meats and salads, a slicer, green tile | Home page and the visit page (Website Editor: "The room") |
| `corned-beef.jpg` … `beet-reuben.jpg` (6) | Each sandwich as a cross-section: cut in half, stacked, the cut faces forward | The menu: From the slicer |
| `matzo-ball.jpg`, `latkes.jpg`, `pickles.jpg` | Soup, latkes and the pickle dish | The menu: Soups & sides |
| `tray.jpg` | A round tray of sandwich halves around pickle spears | The menu: For the office |
| `black-and-white.jpg`, `egg-cream.jpg` | A black and white cookie and a chocolate egg cream | The menu: Sweets & drinks |

The full record for each picture is in `photos.provenance.json`: model,
prompt, job id, reference picture, date and the original's checksum. The menu
pictures were all made from the hero picture as a reference, so they share the
same pale green tile wall, the same brushed-steel counter, a straight-on
counter-height view and soft light from the left, and the menu reads as one
set (the frames behind them and the walls drawn on the site are that same
green). Keep that when you replace them: the same backdrop, the same angle
and the same light for every dish, and sandwiches cut so the cross-section
faces the camera.

## Licence

The starter's code is MIT. The pictures are not covered by that licence;
they come with their own terms:

- **You may** use, copy, crop, resize and publish them as part of a website
  built from this starter, for yourself or for a client.
- **Say they are AI-generated** wherever a live site still shows one (the
  footer line above does it; keep it). Never present them as photographs of
  real food or as made by a person. Where you are, the law may ask for more
  (for example the EU AI Act's labelling rules): that part is yours.
- **You may not** sell or hand them out on their own (as stock, a picture
  pack or part of another template). You may not use them, or anything made
  from them, to train, fine-tune or distil any AI or machine-learning model.
- **Keep the marking.** Every file carries XMP metadata. It says the file is
  AI-generated (IPTC digital source type `trainedAlgorithmicMedia`) and may
  not be used for AI training (PLUS data mining
  `DMI-PROHIBITED-AIMLTRAINING`). It also holds the generation job id and
  these terms. Do not strip it.
- **Keep the provenance records.** `provenance/c2pa/` holds each original's
  signed C2PA manifest (OpenAI's and Higgsfield's), unchanged;
  `photos.provenance.json` says which one belongs to which picture. Hand them
  on with the pictures.
- **No exclusivity, no warranty.** The same model can produce similar images,
  and AI-generated images may have no copyright protection.

The pictures were generated under Higgsfield's Terms of Use (version of
2026-10-23, §4.4), which let the account holder sublicense their rights in
generated images to third parties.

Fonts: League Gothic and IBM Plex Sans, both under the SIL Open Font License,
self-hosted through Fontsource.
