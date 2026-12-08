"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { onIntroDone } from "@/lib/intro";
import { useTheme } from "@/lib/theme";
import { scrollToTarget } from "../SmoothScroll";
import type { ParticleCtl } from "./ParticlePortrait";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ParticlePortrait = dynamic(() => import("./ParticlePortrait"), { ssr: false });

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const ctl = useRef<ParticleCtl>({ form: 0, scatter: 0 });
  const [active, setActive] = useState(true);
  const theme = useTheme();

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      gsap.set(q("[data-char]"), { yPercent: 110 });
      gsap.set(q("[data-fade]"), { opacity: 0, y: 20 });

      const off = onIntroDone(() => {
        gsap.to(ctl.current, { form: 1, duration: 3.2, ease: "power2.inOut", delay: 0.2 });
        gsap.to(q("[data-char]"), { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.045, delay: 0.5 });
        gsap.to(q("[data-fade]"), { opacity: 1, y: 0, duration: 1, ease: "power3.out", stagger: 0.1, delay: 1.1 });
      });

      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
        onUpdate: (s) => (ctl.current.scatter = s.progress * 1.2),
        onLeave: () => setActive(false),
        onEnterBack: () => setActive(true),
        onRefresh: (s) => setActive(s.progress < 1),
      });
      gsap.to(q("[data-parallax]"), {
        yPercent: -35,
        opacity: 0.2,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });
      return off;
    },
    { scope: root },
  );

  return (
    <section id="top" ref={root} className="relative h-[100svh] min-h-[620px] overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(255,90,31,.08),transparent_60%)]" />
      <ParticlePortrait ctl={ctl} light={theme === "light"} active={active} />

      <div data-parallax className="pointer-events-none absolute inset-x-0 bottom-[9vh] px-4 md:bottom-[7vh] md:px-10">
        <div data-fade className="label mb-3 flex items-center gap-2 md:mb-5">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Independent freelancer · India
        </div>
        <h1 className="sr-only">Chandan, Full Stack Developer</h1>
        <div aria-hidden className="overflow-hidden whitespace-nowrap font-display text-[11.6vw] font-black leading-[0.86] tracking-[-0.045em]">
          {"FULL STACK".split("").map((c, i) =>
            c === " " ? (
              <span key={i} className="inline-block w-[0.28em]" />
            ) : (
              <span key={i} data-char className="chrome-text inline-block">
                {c}
              </span>
            ),
          )}
        </div>
        <div className="mt-1 flex flex-col-reverse items-start gap-3 md:flex-row md:items-end md:justify-between md:gap-4">
          <p data-fade className="max-w-[22rem] text-sm text-muted md:text-base">
            Websites & web apps that look premium, load fast and actually convert, at honest prices.
          </p>
          <div aria-hidden className="self-end overflow-hidden pr-1 md:self-auto">
            <span data-char className="inline-block font-serif text-[14vw] italic leading-none md:text-[7vw]">
              Developer
            </span>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-line px-4 py-3 md:px-10">
        <span data-fade className="label">Available for work</span>
        <span data-fade className="label hidden md:block">Remote-first · Worldwide</span>
        <button data-fade onClick={() => scrollToTarget("#about")} className="label hover:!text-fg">
          Scroll to explore ↓
        </button>
      </div>
    </section>
  );
}
