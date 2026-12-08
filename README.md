# Chandan · Portfolio

Next.js + GSAP + Three.js portfolio with a cinematic intro, particle portrait, lamp pull-cord theme switch, 3D doors, stacked project cards, a scroll timeline and a Breakout mini game.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Edit content

Everything (intro, roles, projects, links, stack, timeline) lives in **`src/content.ts`**.

- Photo: `public/img/chandan.png` (transparent PNG; the particle portrait is generated from it)
- Project screenshots: `public/shots/*.jpg` (1280×800)
- Projects without a screenshot show a designed mock screen (`mock` field)

## Deploy

Push to GitHub and import the repo on [Vercel](https://vercel.com). No env vars needed.
