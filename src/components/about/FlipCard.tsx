"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

/** Spiral-notebook card whose pages flip up to cycle through roles. */
export default function FlipCard({ words }: { words: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const longest = words.reduce((a, b) => (b.length > a.length ? b : a), "");

  useGSAP(
    () => {
      const pages = gsap.utils.toArray<HTMLElement>("[data-page]", root.current);
      gsap.set(pages, { rotateX: 0, autoAlpha: 0, zIndex: 0, transformOrigin: "50% 0%" });
      gsap.set(pages[0], { autoAlpha: 1, zIndex: 2 });
      let i = 0;
      const tick = () => {
        const cur = pages[i];
        i = (i + 1) % pages.length;
        const next = pages[i];
        gsap.set(next, { autoAlpha: 1, zIndex: 1, rotateX: 0 });
        gsap
          .timeline()
          .to(cur, { rotateX: 105, duration: 0.75, ease: "power2.in" })
          .set(cur, { autoAlpha: 0, zIndex: 0, rotateX: 0 })
          .set(next, { zIndex: 2 });
      };
      const id = setInterval(tick, 2400);
      return () => clearInterval(id);
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative mt-5 inline-block [perspective:1100px]" aria-live="polite">
      {/* paper stack depth */}
      <div className="absolute inset-0 translate-x-1 translate-y-2 rounded-2xl bg-[#d9d6cf]" />
      <div className="absolute inset-0 translate-x-0.5 translate-y-1 rounded-2xl bg-[#ebe8e2]" />
      {/* sizing spacer */}
      <div className="invisible px-5 py-3 font-display text-[clamp(1.5rem,3.6vw,3.2rem)] font-semibold leading-tight tracking-tight md:px-7 md:py-4">
        {longest}
      </div>
      {words.map((w) => (
        <div
          key={w}
          data-page
          className="absolute inset-0 flex items-center rounded-2xl bg-white px-5 font-display text-[clamp(1.5rem,3.6vw,3.2rem)] font-semibold leading-tight tracking-tight text-[#111] shadow-[0_18px_40px_-18px_rgba(0,0,0,.55)] [backface-visibility:hidden] md:px-7"
        >
          {w}
          <span className="absolute bottom-2 right-3 font-mono text-[9px] tracking-widest text-neutral-400">CH—26</span>
        </div>
      ))}
      {/* spiral rings */}
      <div className="pointer-events-none absolute -top-3 left-5 right-5 z-10 flex justify-between">
        {Array.from({ length: 13 }).map((_, i) => (
          <span key={i} className="h-6 w-[7px] rounded-full border-[2.5px] border-[#9a9aa2] bg-gradient-to-b from-white/60 to-transparent" />
        ))}
      </div>
    </div>
  );
}
