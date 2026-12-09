"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { story } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Timeline() {
  const root = useRef<HTMLElement>(null);
  const year = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>("[data-entry]").forEach((el, i) => {
        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (s) => s.isActive && setActive(i),
        });
      });
    },
    { scope: root },
  );

  useGSAP(
    () => {
      if (!year.current) return;
      gsap.fromTo(year.current, { yPercent: 35, opacity: 0, filter: "blur(10px)" }, { yPercent: 0, opacity: 1, filter: "blur(0px)", duration: 0.8, ease: "expo.out" });
    },
    { dependencies: [active], scope: root },
  );

  const cur = story[active];

  return (
    <section id="story" ref={root} className="relative">
      <div className="mx-auto grid max-w-[1400px] md:grid-cols-2">
        {/* left: sticky year */}
        <div className="relative flex flex-col justify-center overflow-hidden px-4 py-20 md:sticky md:top-0 md:h-[100svh] md:px-10 md:py-0">
          <div aria-hidden className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(circle_at_40%_50%,#000,transparent_70%)]">
            <div
              className="absolute left-[40%] top-1/2 h-[180vmax] w-[180vmax] -translate-x-1/2 -translate-y-1/2 opacity-[0.18]"
              style={{
                background: "repeating-conic-gradient(from 0deg, var(--fg) 0deg 0.4deg, transparent 0.4deg 6deg)",
                animation: "spin-slow 140s linear infinite",
              }}
            />
          </div>
          <div className="relative">
            <div className="label mb-4 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" /> My story
            </div>
            <h2 className="font-display text-[clamp(2rem,4vw,3.6rem)] font-bold leading-tight tracking-[-0.03em]">
              Let&apos;s go back in time.
            </h2>
            <div className="mt-4 overflow-hidden">
              <div ref={year} className="chrome-text font-display text-[clamp(5rem,12vw,11rem)] font-black leading-[0.95] tracking-[-0.05em]">
                {cur.big}
              </div>
            </div>
            <div className="label mt-3">{cur.range}</div>
            <div className="mt-8 flex items-center gap-4">
              <span className="font-mono text-xs">
                0{active + 1} / 0{story.length}
              </span>
              <div className="h-px w-40 bg-line">
                <div className="h-px bg-accent transition-[width] duration-700" style={{ width: `${((active + 1) / story.length) * 100}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* right: entries */}
        <div className="relative px-4 md:px-10">
          <div className="absolute bottom-0 left-4 top-0 w-px bg-line md:left-10" />
          {story.map((s, i) => (
            <div key={s.big} data-entry className="relative flex min-h-[60vh] items-center py-12 pl-8 md:min-h-[85vh] md:pl-12">
              <span
                className={`absolute left-[-5px] top-1/2 h-[11px] w-[11px] -translate-y-1/2 rounded-full border-2 transition-colors duration-500 ${
                  i === active ? "border-accent bg-accent shadow-[0_0_20px_var(--accent)]" : "border-line bg-bg"
                }`}
              />
              <div className={`transition-opacity duration-500 ${i === active ? "opacity-100" : "opacity-35"}`}>
                <div className="label mb-3">{s.range}</div>
                <h3 className="font-display text-[clamp(1.8rem,3vw,2.8rem)] font-bold leading-tight tracking-[-0.03em]">{s.role}</h3>
                <div className="mt-1 text-muted">{s.org}</div>
                <ul className="mt-6 space-y-3">
                  {s.points.map((pt) => (
                    <li key={pt} className="flex gap-3 text-muted">
                      <span className="mt-2.5 h-px w-4 shrink-0 bg-accent" />
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
