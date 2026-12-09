// Responsive check: loads each page at phone, tablet and desktop widths and reports anything that
// sticks out past the screen edge (sideways scrolling) or text that overflows its box.
// Usage: node scripts/responsive.mjs <baseUrl> [--shots dir]
// Exported runResponsive() is also used by scripts/smoke.mjs.
import puppeteer from "puppeteer-core";
import { mkdir } from "node:fs/promises";

export const WIDTHS = [320, 360, 375, 390, 414, 768, 820, 1024, 1280, 1440, 1920];

const audit = () => {
  const vw = document.documentElement.clientWidth;
  const out = { vw, docOverflow: document.documentElement.scrollWidth - vw, offenders: [], textOverflow: [] };
  const clippedByAncestor = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (/(hidden|clip|auto|scroll)/.test(s.overflowX)) {
        const r = p.getBoundingClientRect();
        if (r.left >= -1 && r.right <= vw + 1) return true;
      }
    }
    return false;
  };
  const desc = (el) => {
    const cls = (el.className && typeof el.className === "string" ? el.className : "").split(/\s+/).slice(0, 4).join(".");
    const txt = (el.innerText || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40);
    const sec = el.closest("section[id], header, footer, nav")?.id || el.closest("section, header, footer, nav")?.tagName.toLowerCase() || "";
    return `<${el.tagName.toLowerCase()}${cls ? "." + cls : ""}> "${txt}" in ${sec || "page"}`;
  };
  for (const el of document.body.querySelectorAll("*")) {
    const s = getComputedStyle(el);
    if (s.display === "none" || s.visibility === "hidden" || +s.opacity === 0 || s.position === "fixed") continue;
    if (el.closest("[aria-hidden=true][data-decor], svg")) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const over = Math.max(r.right - vw, -r.left);
    if (over > 2 && !clippedByAncestor(el)) {
      const parentOver = el.parentElement && (() => { const pr = el.parentElement.getBoundingClientRect(); return Math.max(pr.right - vw, -pr.left) > 2 && !clippedByAncestor(el.parentElement); })();
      if (!parentOver) out.offenders.push(`${desc(el)} sticks out ${Math.round(over)}px`);
    }
    // text that doesn't fit its own box and isn't meant to scroll/clip
    if (el.children.length === 0 && el.innerText?.trim() && s.overflowX === "visible" && s.whiteSpace !== "nowrap" && el.scrollWidth > el.clientWidth + 2 && el.clientWidth > 0 && s.display !== "inline") {
      out.textOverflow.push(`${desc(el)} text ${el.scrollWidth}px in ${el.clientWidth}px box`);
    }
  }
  return out;
};

export async function runResponsive(browser, base, paths, { shots, widths = WIDTHS } = {}) {
  const problems = [];
  if (shots) await mkdir(shots, { recursive: true });
  for (const w of widths) {
    for (const path of paths) {
      const page = await browser.newPage();
      await page.setViewport({ width: w, height: w < 768 ? 800 : 900, isMobile: w < 768, hasTouch: w < 768, deviceScaleFactor: 1 });
      await page.evaluateOnNewDocument(() => sessionStorage.setItem("intro-seen", "1"));
      await page.goto(base + path, { waitUntil: "networkidle0", timeout: 45000 });
      // scroll through so scroll-triggered sections lay out in their final state
      const h = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < h; y += 500) {
        await page.evaluate((y) => window.scrollTo(0, y), y);
        await new Promise((r) => setTimeout(r, 120));
      }
      await new Promise((r) => setTimeout(r, 800));
      const res = await page.evaluate(audit);
      const label = `${w}px ${path}`;
      const list = [];
      if (res.docOverflow > 1) list.push(`page scrolls sideways by ${res.docOverflow}px`);
      list.push(...res.offenders.slice(0, 8), ...res.textOverflow.slice(0, 8));
      if (list.length) problems.push(`${label}\n    ${list.join("\n    ")}`);
      if (shots) {
        await page.evaluate(() => window.scrollTo(0, 0));
        await new Promise((r) => setTimeout(r, 400));
        await page.screenshot({ path: `${shots}/${w}${path.replace(/\//g, "_")}.png`, fullPage: true });
      }
      await page.close();
    }
  }
  return problems;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const base = process.argv[2] || "http://localhost:3210";
  const si = process.argv.indexOf("--shots");
  const shots = si > 0 ? process.argv[si + 1] : undefined;
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    headless: true,
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--hide-scrollbars"],
  });
  const paths = (process.env.PAGES || "/,/work/web-development/").split(",");
  const problems = await runResponsive(browser, base, paths, { shots });
  await browser.close();
  if (problems.length) {
    console.log(`RESPONSIVE ISSUES (${problems.length}):\n  ${problems.join("\n  ")}`);
    process.exit(1);
  }
  console.log("No responsive issues found.");
}
