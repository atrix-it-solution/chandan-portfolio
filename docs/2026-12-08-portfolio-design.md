# Chandan — Portfolio Design

## Intent
Chandan is a Full Stack Developer with 5+ years of experience at Apatrix IT Solution. He is now going independent as a freelancer. The portfolio has to do two things: impress at first sight (a "developer flex"), and turn visitors into clients through WhatsApp or email.

## Reference
There are two Instagram reels of portfolio sites. Chandan says he built both and has permission to reuse them.
- **Reel 1 (light/dark, playful):** a spiral flip-card that cycles roles, a lamp pull-cord that toggles the theme, a cutout photo, 4 arched "doors" that open into category pages, stacked project cards, a "Let's go back in time" year timeline, a live local-time chip in the nav, and a "Got a project?" footer.
- **Reel 2 (dark, cinematic):** a spotlight intro that reveals the name, a particle starfield, particles that form a halftone portrait, a giant chrome-gradient title, tech-stack chip marquees, outline-stroke headings, a Breakout mini game ("Break it if you can"), and a glass contact card.

We don't have the source code, so the effects are rebuilt from the video frames. The goal is a close match, not pixel-exact.

## Approach (decided)
One site that combines both reels: the cinematic intro and hero from Reel 2, then the playful sections from Reel 1.

**Stack:** Next.js (latest, App Router) + TypeScript + Tailwind CSS v4 + GSAP (ScrollTrigger, SplitText) + Lenis smooth scroll + React Three Fiber/drei (3D and particles) + Motion (UI micro-interactions) + Canvas 2D (the game). It deploys statically (Vercel-ready).

Alternatives we dropped: plain HTML/JS (hard to maintain with this many effects), and Webflow/Framer (can't do the doors, the particle portrait or the game properly).

## Page structure (top to bottom)
1. **Preloader:** a black screen where a soft spotlight follows the cursor and reveals "CHANDAN" letter by letter, with a 0–100 counter. It plays once per session.
2. **Hero:** a particle starfield (R3F points). On scroll the particles gather into a halftone portrait of Chandan. A giant chrome-gradient "FULL STACK" word sits with "Developer" under it in script. The nav shows the name, section links with an active underline, and a live IST clock.
3. **About:** "Hi, I'm Chandan. I am a [flip card]". The spiral card flips through Full Stack Developer → React & Next.js Developer → Laravel Developer → WordPress Expert. It includes the cutout photo, an "Available for freelance" badge, the intro text (below), and the CTAs "Start a project" and "See my work".
   - **Lamp pull-cord** (top right, fixed): a physics rope you drag and release. It toggles light/dark for the whole site with a radial reveal (View Transitions API).
4. **Stack marquee:** two rows of tech chips moving in opposite directions (HTML, CSS, JS, TypeScript, React, Next.js, Node.js, Express, Laravel, PHP, WordPress, MySQL, MongoDB, Tailwind, GSAP, Git…). Then a huge "WHAT I BUILD" word that scrubs on scroll.
5. **Doors: "Magic happens behind the doors".** 4 colored arched 3D doors with brass nameplates:
   - Web Development · Full Stack Apps · WordPress & Plugins · Laravel & Backend
   - Hover opens a door slightly. Click swings it open, the camera zooms through, and the browser routes to `/work/[category]`. That page shows stacked, scroll-pinned project cards with laptop/phone mockups and a "Back to the doors" button.
6. **Featured work:** the live projects in laptop mockups, with outline-stroke headings and a scroll reveal. Each has a "Visit live" link.
   - Apatrix IT Solutions — apatrixitsolutions.com
   - VSIPL — thevsipl.com
   - BulkMailer — bulkmailer.online
   - RYVR (Nano Healthcare) — ryvr-demo.nanohealthcare.co.in
   - Brandspire Growth — brandspiregrowth.com
   - Hotel Book Rooms — hotal-book-rooms.onrender.com
   - The "More work" list holds repos without a live link (mailcheckpro, LaPinoz, newcrm-apatrix, real-chat, food-app, visa-application, faq-plugin, carousel-slider-plugin, editpdt, instaclone, atrix-laravel-project, try-water-animation, todo).
7. **Timeline: "Let's go back in time".** A giant year counter scrubs with scroll, with entries on the right:
   - 2026 — Independent Freelancer
   - 2021–2026 — Full Stack Developer, Apatrix IT Solution
   - B.Sc (AI & Data Science)
8. **Play: "Break it if you can".** A Breakout game on Canvas. The bricks are pixel letters spelling "HIRE CHANDAN", controlled by mouse or arrow keys, with a "Destructible pixel matrix" label.
9. **Contact: "Got a project? Let's build it together."** A glass card with the email (plus a copy button), a WhatsApp button (wa.me/917380143915, prefilled message) and GitHub. The phone number is **not shown as text**.
   - Footer: nav repeat, © 2026 Chandan, "Back to top".

**Global:** a custom cursor (dot + ring, grows on links), magnetic buttons, Lenis smooth scroll, and route transitions. `prefers-reduced-motion` turns the heavy effects off. On mobile, 3D is simplified (fewer particles, CSS doors) and the game becomes touch-controlled.

## Content
Intro (English, professional):
> Hi, I'm Chandan, a Full Stack Developer with 5+ years of experience building websites and web apps that work as good as they look. I work across HTML, CSS, JavaScript, React, Next.js, Node.js, Laravel and WordPress, and I've delivered many projects for clients. Now I'm going independent as a freelancer, offering premium-quality work at fair, honest prices: you pay for the best result, nothing more.

- Contact: chandansharma56100@gmail.com · WhatsApp 7380143915 · github.com/atrix-it-solution
- No LinkedIn/Instagram, no resume download.
- Project descriptions are written from the live sites. Screenshots are captured from the live URLs.

## Goals / non-goals / anti-goals
- **Goals:** reel-level wow factor, every effect listed above working, easy content editing (all content in one `content.ts`).
- **Non-goals:** blog, CMS, backend, or a contact form with a server.
- **Anti-goals:** a slow first load (3D lazy-loaded after the preloader, Lighthouse performance ≥ 80 on desktop), anything broken on mobile, or text that's hard to read.

## Placeholders / builder's calls
- **Photo:** placeholder until Chandan sends one. The halftone portrait and the cutout both use it.
- **Experience dates:** assumed 2021–2026. College name and year are not shown.
- **Builder's calls:** palette (near-black base + orange accent in dark mode, warm off-white in light mode), fonts (wide display font + Inter + mono labels from Google Fonts), exact easings and timings.
