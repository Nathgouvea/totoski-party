# 🐾 Totoski Party, by Tania & Nath

A pajama New Year's Eve invitation. Two hosts, two cats, snacks, tea, and fireworks at Aliados.

**31.12.2026 · from 20:00 · pajamas · bring a snack (and your own drinks if you want them)**

## What's inside
- Animated rainbow title, lava-lamp background and a live countdown to 2027
- Confetti canvas (sleeps when idle) and a paw-print cursor trail
- Tap a cat to hear a synthesized meow 🐱
- An RSVP where "yes" is huge and "no" runs away
- 🍄 "more trippy" mode (melty SVG filter)
- Easter egg: type `meow` anywhere on the page

## Performance
Animations only move `transform`/`opacity`; no animated filters, `backdrop-filter` or full-screen blur (all slow in Safari). Photos are ~630 KB in total and lazy-loaded. The heavy SVG melt effect only runs in opt-in trippy mode.

## Run it locally
No build step, just static files:

```bash
python3 -m http.server 4321
```

Then open http://localhost:4321.

## Edit the details
- Date, place, dress code and timeline: `index.html` (the "deets" section)
- Countdown target: `PARTY.midnight` at the top of `script.js`
- Photos: `img/`

## Deploy
Works as-is on GitHub Pages, Netlify or Vercel: point it at the repo root.
