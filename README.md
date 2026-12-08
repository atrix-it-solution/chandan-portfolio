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

- Photo: `public/img/chandan.webp` (transparent WebP; the particle portrait is generated from it)
- Project screenshots: `public/shots/*.webp` (1280×800)
- Projects without a screenshot show a designed mock screen (`mock` field)

## Deploy

Live: https://chandan-portfolio-0b0q.onrender.com

Hosted free on Render as a static site (config in `render.yaml`). Every push to `main` rebuilds and redeploys automatically:

```bash
git add -A
git commit -m "update"
git push
```
