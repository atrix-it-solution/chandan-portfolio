// Smoke test for the static build in ./out: opens every page in headless Chrome, once with
// WebGL and once with WebGL disabled, and fails on any uncaught error, console error, a section
// hidden by its error boundary, or Next's "This page couldn't load" screen. Then checks phone,
// tablet and desktop widths for anything sticking out past the screen edge.
//
// Run with `npm run smoke` (builds first). The git pre-push hook in .githooks runs it too.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import puppeteer from "puppeteer-core";
import { runResponsive } from "./responsive.mjs";

const ROOT = join(process.cwd(), "out");
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PAGES = ["/", "/work/web-development/", "/work/full-stack-apps/", "/work/laravel-php/", "/work/wordpress-plugins/"];
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2", ".txt": "text/plain", ".xml": "application/xml" };

async function resolveFile(urlPath) {
  const p = normalize(decodeURIComponent(urlPath.split("?")[0])).replace(/^(\.\.[/\\])+/, "");
  for (const c of [p, join(p, "index.html"), `${p}.html`]) {
    const f = join(ROOT, c);
    try {
      if ((await stat(f)).isFile()) return f;
    } catch {}
  }
  return null;
}

const server = createServer(async (req, res) => {
  const f = await resolveFile(req.url);
  if (!f) return res.writeHead(404).end("not found");
  res.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" }).end(await readFile(f));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const modes = [
  { name: "WebGL on", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] },
  { name: "WebGL off", args: ["--disable-webgl", "--disable-3d-apis", "--disable-gpu"] },
];

const failures = [];
for (const mode of modes) {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: mode.args });
  try {
    for (const path of PAGES) {
      const page = await browser.newPage();
      await page.setViewport({ width: 1440, height: 900 });
      const problems = [];
      page.on("pageerror", (e) => problems.push(`uncaught: ${e.message}`));
      page.on("console", (m) => {
        // three.js prints its own errors when it can't get a context; that's expected with WebGL off.
        if (m.type() === "error" && !m.text().startsWith("THREE.WebGLRenderer")) problems.push(`console: ${m.text()}`);
      });
      await page.goto(base + path, { waitUntil: "networkidle0", timeout: 30000 });
      await new Promise((r) => setTimeout(r, 2500));
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await new Promise((r) => setTimeout(r, 1500));
      const text = await page.evaluate(() => document.body.innerText);
      if (/This page couldn.t load|Application error/i.test(text)) problems.push("Next.js error screen shown");
      if (path === "/") {
        const hero = await page.evaluate(() => ({
          canvas: !!document.querySelector("#top canvas"),
          img: !!document.querySelector('#top img[src*="chandan"]'),
        }));
        // dots must render in both modes (WebGL, or the 2D-canvas fallback); the plain photo is a last resort
        if (!hero.canvas) problems.push(hero.img ? "hero shows the static photo instead of the dots" : "hero portrait missing");
      }
      const label = `[${mode.name}] ${path}`;
      if (problems.length) failures.push(`${label}\n    ${problems.join("\n    ")}`);
      else console.log(`ok   ${label}`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
{
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, args: [...modes[0].args, "--hide-scrollbars"] });
  try {
    const layout = await runResponsive(browser, base, ["/", "/work/web-development/"], { widths: [320, 375, 414, 768, 1024, 1440] });
    if (layout.length) failures.push(...layout.map((l) => `[layout] ${l}`));
    else console.log("ok   [layout] 320-1440px, nothing sticks out past the screen");
  } finally {
    await browser.close();
  }
}
server.close();

if (failures.length) {
  console.error(`\nSMOKE TEST FAILED (${failures.length}):\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
console.log("\nSmoke test passed.");
