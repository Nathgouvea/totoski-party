# 🐾 Totoski Party, by Tania & Nath

A cozy cuddle puddle New Year's Eve invitation. Two hosts, two cats, one giant palm tree.

**31.12.2026 · from 21:00 until the cats kick us out**

## What's inside
- Animated rainbow title, lava-lamp background and a live countdown to 2027
- Confetti and emoji particle engine, plus a paw-print cursor trail
- Tap a cat to hear a synthesized meow 🐱
- An RSVP where "yes" is huge and "no" runs away
- 🍄 "more trippy" mode (melty SVG filter)
- Easter egg: type `meow` anywhere on the page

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
