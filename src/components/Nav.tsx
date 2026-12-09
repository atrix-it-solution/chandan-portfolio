"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { scrollToTarget } from "./SmoothScroll";
import { site } from "@/content";

const links = [
  { id: "top", label: "Home" },
  { id: "about", label: "About" },
  { id: "doors", label: "Work" },
  { id: "story", label: "Story" },
  { id: "play", label: "Play" },
  { id: "contact", label: "Contact" },
];

export function useIstClock() {
  const [now, setNow] = useState<string>("");
  useEffect(() => {
    const fmt = () =>
      new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" })
        .format(new Date())
        .toLowerCase();
    const t0 = setTimeout(() => setNow(fmt()), 0);
    const t = setInterval(() => setNow(fmt()), 15000);
    return () => {
      clearTimeout(t0);
      clearInterval(t);
    };
  }, []);
  return now;
}

export default function Nav() {
  const path = usePathname();
  const home = path === "/";
  const time = useIstClock();
  const [active, setActive] = useState("top");
  const [open, setOpen] = useState(false);

  // Mobile menu: freeze the page behind it and close on Escape.
  useEffect(() => {
    if (!open) return;
    window.__lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      window.__lenis?.start();
    };
  }, [open]);

  const go = (e: React.MouseEvent, id: string) => {
    setOpen(false);
    if (!home) return;
    e.preventDefault();
    // let the menu unlock scrolling first
    requestAnimationFrame(() => scrollToTarget(id === "top" ? 0 : `#${id}`));
  };

  useEffect(() => {
    if (!home) return;
    const els = links.map((l) => document.getElementById(l.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [home]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-4 md:px-6 lg:px-10">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-bg/90 via-bg/50 to-transparent backdrop-blur-[2px]" />
      <Link href="/" className="group relative font-display text-sm font-bold tracking-tight">
        {site.name.toUpperCase()}
        <span className="absolute -bottom-1 left-0 h-[2px] w-full origin-left scale-x-50 bg-accent transition-transform duration-500 group-hover:scale-x-100" />
      </Link>
      <nav className="hidden items-center gap-4 md:flex lg:gap-7">
        {links.map((l) => (
          <Link
            key={l.id}
            href={l.id === "top" ? "/" : `/#${l.id}`}
            onClick={(e) => go(e, l.id)}
            className={`relative text-[12px] font-medium uppercase tracking-[0.12em] transition-colors ${
              home && active === l.id ? "text-fg" : "text-muted hover:text-fg"
            }`}
          >
            {l.label}
            {home && active === l.id && <span className="absolute -bottom-1.5 left-0 h-[2px] w-full bg-accent" />}
          </Link>
        ))}
      </nav>
      <div className="ml-3 mr-14 flex items-center gap-2 md:mr-16">
      <div className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-glass px-2.5 py-1.5 font-mono sm:gap-2 sm:px-3 text-[11px] text-muted">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </span>
        <span className="hidden sm:inline md:hidden lg:inline">Local time</span>
        <span className="text-fg">{time || "--:--"}</span>
        <span className="hidden min-[360px]:inline">IST</span>
      </div>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        className="relative z-[61] grid h-9 w-9 place-items-center rounded-full border border-line bg-glass md:hidden"
      >
        <span className={`absolute h-[1.5px] w-4 bg-fg transition-transform duration-300 ${open ? "rotate-45" : "-translate-y-[3px]"}`} />
        <span className={`absolute h-[1.5px] w-4 bg-fg transition-transform duration-300 ${open ? "-rotate-45" : "translate-y-[3px]"}`} />
      </button>
      </div>
      {open && (
        <nav id="mobile-menu" className="fixed inset-0 z-[60] flex flex-col justify-center gap-1 bg-bg px-6 md:hidden">
          {links.map((l, i) => (
            <Link
              key={l.id}
              href={l.id === "top" ? "/" : `/#${l.id}`}
              onClick={(e) => go(e, l.id)}
              className={`flex items-baseline gap-4 py-2 font-display text-[clamp(2.2rem,11vw,3.4rem)] font-black uppercase leading-none tracking-[-0.03em] ${
                home && active === l.id ? "text-fg" : "text-muted"
              }`}
            >
              <span className="font-mono text-xs font-normal tracking-normal text-accent">0{i + 1}</span>
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
