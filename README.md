# The Rye Counter — Take a number

**Live demo:** https://restaurant-demo-deli-ryecounter.vercel.app (simulated orders; the dashboard is included, and changes stay in your browser).

An ordering website for a sandwich counter and deli, built on the Profit
Studio Restaurant & Ordering Engine. At a deli counter you take a number and
watch the sign, so the site carries the order the same way: the home page
opens on a black now-serving sign whose red dots spell the pickup time the
engine gives (or when ordering opens again), beside a sandwich cut open on the
counter's green tile wall. Every sandwich on the menu is shown as a
cross-section. The order you place is a red pull-tab ticket with the engine's
order number on it, and tracking puts that number on the sign, with one lamp
per step. Menu, pickup and delivery, scheduled orders and office trays,
checkout, live order tracking and the restaurant's dashboard are included.

The Rye Counter is a fictional business; its pictures are AI illustrations
(`PHOTOS.md`).

```sh
npm install
npm run dev            # preview on http://127.0.0.1:5730 (simulated orders, no dashboard)
npm run build:demo     # the public demo in dist/ (demo dashboard, simulated orders)
npm run serve:demo     # serve that build locally
npm run build          # production (needs the restaurant's two public Supabase values)
npm test               # content, business data, fictional data and the three builds
```

Read `AGENTS.md` before changing anything, `CUSTOMIZE.md` for what to change
and where, and `RESTAURANT_ENGINE.md` for how the three modes work.

Code: MIT. Pictures: their own terms, in `PHOTOS.md`.
