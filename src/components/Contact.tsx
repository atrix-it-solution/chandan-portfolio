"use client";

import Link from "next/link";
import { useState } from "react";
import Magnetic from "./Magnetic";
import Reveal from "./Reveal";
import { scrollToTarget } from "./SmoothScroll";
import { useIstClock } from "./Nav";
import { categories, site, waLink } from "@/content";

const Icon = {
  github: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
      <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.8.1-.7.1-.7 1.2.1 1.9 1.3 1.9 1.3 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z" />
    </svg>
  ),
  whatsapp: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
      <path d="M20.5 3.5A11.8 11.8 0 0 0 1.9 17.7L.5 23.5l6-1.6a11.8 11.8 0 0 0 5.6 1.4 11.8 11.8 0 0 0 8.4-19.8ZM12.1 21.3c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.6.9 1-3.5-.2-.4a9.8 9.8 0 1 1 8.2 4.6Zm5.4-7.3c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-1 1.2-.4.2-.7.1a8 8 0 0 1-4-3.5c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.8.4 3.5 3.5 0 0 0-1.1 2.6 6 6 0 0 0 1.3 3.2c.2.2 2.2 3.3 5.2 4.6 1.9.8 2.7.9 3.6.7.6-.1 1.8-.7 2-1.4s.3-1.3.2-1.4l-.7-.4Z" />
    </svg>
  ),
  mail: (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  ),
};

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const time = useIstClock();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  return (
    <section id="contact" className="relative overflow-hidden">
      <div className="pointer-events-none absolute -left-40 bottom-0 h-[600px] w-[600px] rounded-full bg-accent/20 blur-[140px]" />
      <div className="relative mx-auto grid max-w-[1400px] items-center gap-14 px-4 py-28 md:grid-cols-[1.25fr_.75fr] md:px-10 md:py-40">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-glass px-3 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span className="label !text-fg">Available for new work</span>
          </div>
          <Reveal as="h2" className="font-display text-[clamp(2.6rem,6.6vw,6.4rem)] font-black leading-[0.92] tracking-[-0.045em]">
            <span className="chrome-text">Got a project?</span>
          </Reveal>
          <Reveal as="div" delay={0.1} className="font-display text-[clamp(2.6rem,6.6vw,6.4rem)] font-black leading-[0.92] tracking-[-0.045em]">
            Let&apos;s build it <span className="font-serif font-normal italic text-accent">together.</span>
          </Reveal>
          <p className="mt-8 max-w-xl text-muted md:text-lg">
            I&apos;m taking on new freelance work: websites, web apps, WordPress builds and redesigns. Tell me what you&apos;re building and I&apos;ll get back to you within a day.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Magnetic>
              <a
                href={waLink()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-3 rounded-full bg-accent px-7 py-4 font-semibold text-white shadow-[0_20px_40px_-15px_var(--accent)]"
              >
                {Icon.whatsapp} Chat on WhatsApp
              </a>
            </Magnetic>
            <Magnetic>
              <button onClick={copy} className="inline-flex items-center gap-3 rounded-full border border-line px-7 py-4 font-semibold hover:bg-glass">
                {Icon.mail} {copied ? "Copied!" : "Copy email"}
              </button>
            </Magnetic>
          </div>
        </div>

        <div className="rounded-3xl border border-line bg-glass p-6 shadow-[var(--shadow)] backdrop-blur-xl md:p-8">
          {[
            ["Email", site.email],
            ["Based in", site.location],
            ["Focus", "Websites · Web apps · WordPress"],
            ["Response", "Within 24 hours"],
          ].map(([k, v]) => (
            <div key={k} className="border-b border-line py-4 first:pt-0">
              <div className="label mb-1">{k}</div>
              <div className="break-all font-medium">{v}</div>
            </div>
          ))}
          <div className="pt-5">
            <div className="label mb-3">Elsewhere</div>
            <div className="flex gap-3">
              {[
                { href: site.github, icon: Icon.github, label: "GitHub" },
                { href: waLink(), icon: Icon.whatsapp, label: "WhatsApp" },
                { href: `mailto:${site.email}`, icon: Icon.mail, label: "Email" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="grid h-11 w-11 place-items-center rounded-full border border-line transition-colors hover:bg-fg hover:text-bg"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <footer className="relative border-t border-line px-4 pt-14 md:px-10">
        <div className="mx-auto grid max-w-[1400px] gap-10 sm:grid-cols-3">
          <div>
            <div className="label mb-4">Work</div>
            <ul className="space-y-2">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/work/${c.slug}`} className="hover:text-accent">
                    {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="label mb-4">Navigate</div>
            <ul className="space-y-2">
              {[
                ["Home", "top"],
                ["About", "about"],
                ["Featured work", "featured"],
                ["Story", "story"],
                ["Play", "play"],
              ].map(([l, id]) => (
                <li key={id}>
                  <button onClick={() => scrollToTarget(id === "top" ? 0 : `#${id}`)} className="hover:text-accent">
                    {l}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="label mb-4">Status</div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> Available for work
            </div>
            <div className="mt-2 font-mono text-sm text-muted">{time || "--:--"} IST · India</div>
          </div>
        </div>
        <div className="mx-auto mt-14 flex max-w-[1400px] items-center justify-between border-t border-line py-5">
          <span className="font-mono text-xs text-muted">© 2026 Chandan. All rights reserved.</span>
          <button onClick={() => scrollToTarget(0)} className="font-mono text-xs text-muted hover:text-fg">
            Back to top ↑
          </button>
        </div>
        <div aria-hidden className="pointer-events-none -mb-[2vw] select-none whitespace-nowrap text-center font-display text-[14vw] font-black leading-none tracking-[-0.05em] opacity-[0.06]">
          CHANDAN
        </div>
      </footer>
    </section>
  );
}
