"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { stack } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function Row({ items, reverse, dur }: { items: string[]; reverse?: boolean; dur: number }) {
  return (
    <div className="flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
      <div className={`marquee flex w-max gap-3 pr-3 ${reverse ? "reverse" : ""}`} style={{ ["--dur" as string]: `${dur}s` }}>
        {[...items, ...items].map((s, i) => (
          <span
            key={i}
            className="flex items-center gap-2 whitespace-nowrap rounded-full border border-line bg-glass px-4 py-2 text-sm font-medium"
          >
            <span className="h-1 w-1 rounded-full bg-accent" />
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function StackMarquee() {
  const root = useRef<HTMLElement>(null);
  const half = Math.ceil(stack.length / 2);

  useGSAP(
    () => {
      gsap.fromTo(
        "[data-big]",
        { xPercent: 5 },
        {
          xPercent: -55,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
        },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden py-24 md:py-32">
      <div className="label mb-6 px-4 md:px-10">The stack</div>
      <div className="flex flex-col gap-3">
        <Row items={stack.slice(0, half)} dur={45} />
        <Row items={stack.slice(half)} dur={50} reverse />
      </div>
      <div
        data-big
        aria-hidden
        className="mt-16 whitespace-nowrap font-display text-[20vw] font-black leading-none tracking-[-0.04em]"
      >
        <span className="stroke-text">WHAT I </span>
        <span className="chrome-text">BUILD</span>
        <span className="stroke-text"> — WHAT I </span>
        <span className="chrome-text">BUILD</span>
      </div>
    </section>
  );
}
