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
    <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-4 md:px-10">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-bg/90 via-bg/50 to-transparent backdrop-blur-[2px]" />
      <Link href="/" className="group relative font-display text-sm font-bold tracking-tight">
        {site.name.toUpperCase()}
        <span className="absolute -bottom-1 left-0 h-[2px] w-full origin-left scale-x-50 bg-accent transition-transform duration-500 group-hover:scale-x-100" />
      </Link>
      <nav className="hidden items-center gap-7 md:flex">
        {links.map((l) => (
          <Link
            key={l.id}
            href={l.id === "top" ? "/" : `/#${l.id}`}
            onClick={(e) => {
              if (!home) return;
              e.preventDefault();
              scrollToTarget(l.id === "top" ? 0 : `#${l.id}`);
            }}
            className={`relative text-[12px] font-medium uppercase tracking-[0.12em] transition-colors ${
              home && active === l.id ? "text-fg" : "text-muted hover:text-fg"
            }`}
          >
            {l.label}
            {home && active === l.id && <span className="absolute -bottom-1.5 left-0 h-[2px] w-full bg-accent" />}
          </Link>
        ))}
      </nav>
      <div className="mr-14 flex items-center gap-2 rounded-full border border-line bg-glass px-3 py-1.5 font-mono text-[11px] text-muted md:mr-16">
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </span>
        <span className="hidden sm:inline">Local time</span>
        <span className="text-fg">{time || "--:--"}</span>
        <span>IST</span>
      </div>
    </header>
  );
}
