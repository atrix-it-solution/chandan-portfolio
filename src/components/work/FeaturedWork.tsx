"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Laptop from "./Laptop";
import ProjectActions, { Tags } from "./ProjectActions";
import { projects } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function FeaturedWork() {
  const root = useRef<HTMLElement>(null);
  const list = projects.filter((p) => p.featured);

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>("[data-row]").forEach((row) => {
        const lap = row.querySelector("[data-lap]");
        const screen = row.querySelector("[data-screen]");
        gsap.from(lap, {
          y: 90,
          rotateX: 14,
          opacity: 0,
          duration: 1.3,
          ease: "expo.out",
          scrollTrigger: { trigger: row, start: "top 80%", once: true },
        });
        gsap.from(row.querySelectorAll("[data-txt]"), {
          y: 40,
          opacity: 0,
          stagger: 0.08,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: row, start: "top 75%", once: true },
        });
        // Zoom + parallax only real screenshots; on the designed mock screens it cropped the sidebar text.
        if (screen?.querySelector("img")) {
          gsap.set(screen, { scale: 1.14 });
          gsap.fromTo(
            screen,
            { yPercent: -5 },
            { yPercent: 5, ease: "none", scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: true } },
          );
        }
      });
      gsap.from("[data-title] > span", {
        yPercent: 100,
        stagger: 0.1,
        duration: 1.2,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-title]", start: "top 85%", once: true },
      });
    },
    { scope: root },
  );

  return (
    <section id="featured" ref={root} className="relative px-4 py-24 md:px-10 md:py-32">
      <div className="mx-auto max-w-[1400px]">
        <div className="label mb-5 flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Selected projects
        </div>
        <h2 data-title className="mb-10 overflow-hidden font-display text-[clamp(2.4rem,10vw,9.5rem)] font-black leading-[0.86] tracking-[-0.045em]">
          <span className="stroke-text block">FEATURED</span>
          <span className="chrome-text block">WORK</span>
        </h2>

        {list.map((p, i) => (
          <div key={p.slug} data-row className="grid items-center gap-10 border-t border-line py-16 md:gap-14 md:py-24 lg:grid-cols-12">
            <div data-lap className={`lg:col-span-7 [perspective:1200px] ${i % 2 ? "lg:order-2" : ""}`}>
              <Laptop p={p} />
            </div>
            <div className="lg:col-span-5">
              <div data-txt className="label mb-4 flex items-center gap-3">
                <span className="text-accent">0{i + 1}</span>
                <span>{p.kind}</span>
              </div>
              <h3 data-txt className="font-display text-[clamp(2rem,4vw,3.8rem)] font-black uppercase leading-[0.9] tracking-[-0.035em]">
                {p.name}
              </h3>
              <div data-txt className="mt-1 font-serif text-[clamp(1.8rem,3vw,2.8rem)] italic leading-none" style={{ color: p.accent }}>
                {p.script}
              </div>
              <p data-txt className="mt-6 leading-relaxed text-muted">
                {p.description}
              </p>
              <div data-txt className="mt-6">
                <Tags tags={p.tags} />
              </div>
              <div data-txt className="mt-8">
                <ProjectActions p={p} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
