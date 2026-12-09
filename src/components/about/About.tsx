"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import FlipCard from "./FlipCard";
import Magnetic from "../Magnetic";
import Reveal from "../Reveal";
import { scrollToTarget } from "../SmoothScroll";
import { site, waLink } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const chips = [
  { t: "5+ years", s: "experience", cls: "left-0 top-[18%] md:left-[-4%]" },
  { t: "Full Stack", s: "React · Node · Laravel · WP", cls: "right-0 top-[44%] md:right-[-6%]" },
  { t: "Honest", s: "pricing", cls: "left-[2%] bottom-[14%]" },
];

export default function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.from(q("[data-photo]"), {
        clipPath: "inset(100% 0 0 0)",
        duration: 1.4,
        ease: "expo.out",
        scrollTrigger: { trigger: q("[data-photo]")[0], start: "top 80%", once: true },
      });
      gsap.from(q("[data-chip]"), {
        scale: 0.6,
        opacity: 0,
        stagger: 0.12,
        duration: 0.8,
        ease: "back.out(2)",
        scrollTrigger: { trigger: q("[data-photo]")[0], start: "top 65%", once: true },
      });
      q("[data-chip]").forEach((el, i) =>
        gsap.to(el, { y: i % 2 ? 10 : -10, duration: 2.4 + i * 0.4, repeat: -1, yoyo: true, ease: "sine.inOut" }),
      );
      gsap.from(q("[data-up]"), {
        y: 30,
        opacity: 0,
        stagger: 0.1,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 70%", once: true },
      });
    },
    { scope: root },
  );

  return (
    <section id="about" ref={root} className="relative px-4 pb-10 pt-28 md:px-10 md:pt-40">
      <div className="mx-auto grid max-w-[1400px] items-center gap-16 md:grid-cols-[1.15fr_.85fr]">
        <div>
          <div data-up className="label mb-6 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Independent Freelancer
          </div>
          <Reveal as="h2" className="font-display text-[clamp(2.6rem,6.4vw,6rem)] font-bold leading-[0.95] tracking-[-0.03em]">
            Hi, I&apos;m {site.name}.
          </Reveal>
          <Reveal as="div" delay={0.1} className="font-display text-[clamp(2.6rem,6.4vw,6rem)] font-bold leading-[0.95] tracking-[-0.03em] text-muted">
            I am a
          </Reveal>
          <div data-up>
            <FlipCard words={site.roles} />
          </div>
          <p data-up className="mt-10 max-w-xl text-base leading-relaxed text-muted md:text-lg">
            {site.intro}
          </p>
          <div data-up className="mt-10 flex flex-wrap items-center gap-4">
            <Magnetic>
              <a
                href={waLink()}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex items-center gap-3 rounded-full bg-fg py-2 pl-6 pr-2 text-sm font-semibold text-bg"
              >
                Start a project
                <span className="grid h-9 w-9 place-items-center rounded-full bg-accent text-white transition-transform duration-500 group-hover:rotate-[-45deg]">
                  →
                </span>
              </a>
            </Magnetic>
            <Magnetic>
              <button
                onClick={() => scrollToTarget("#doors")}
                className="rounded-full border border-line px-6 py-3.5 text-sm font-semibold transition-colors hover:bg-glass"
              >
                See my work
              </button>
            </Magnetic>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-[460px]">
          <div className="absolute inset-x-[8%] bottom-[4%] top-[18%] -z-10 rounded-[40%] bg-[radial-gradient(circle_at_50%_60%,rgba(255,90,31,.28),transparent_65%)] blur-2xl" />
          <div data-photo className="relative">
            <Image src="/img/chandan.webp" alt="Chandan working on his laptop" width={412} height={557} priority className="h-auto w-full drop-shadow-[0_40px_50px_rgba(0,0,0,.45)]" />
          </div>
          {chips.map((c) => (
            <div
              key={c.t}
              data-chip
              className={`absolute ${c.cls} rounded-2xl border border-line bg-card/80 px-4 py-2.5 shadow-[var(--shadow)] backdrop-blur-md`}
            >
              <div className="font-display text-sm font-bold">{c.t}</div>
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted">{c.s}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-24 flex max-w-[1400px] items-center justify-between border-t border-line pt-4">
        <span className="label">Available for work</span>
        <span className="label hidden sm:block">Remote-first · Worldwide</span>
        <span className="label">Since 2021</span>
      </div>
    </section>
  );
}
