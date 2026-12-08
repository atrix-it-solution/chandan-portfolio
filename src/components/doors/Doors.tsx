"use client";

import { useRouter } from "next/navigation";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Reveal from "../Reveal";
import { categories, type Category } from "@/content";
import { clearDoorReturn, markDoorOpened, pendingDoorReturn } from "@/lib/doorReturn";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const brass = "linear-gradient(180deg,#f7dc96 0%,#d6a743 45%,#9c6e1d 100%)";

function Door({ c, index, onOpen }: { c: Category; index: number; onOpen: (c: Category, el: HTMLElement) => void }) {
  const router = useRouter();
  return (
    <button
      data-door
      data-slug={c.slug}
      aria-label={`Open the ${c.title} door`}
      onMouseEnter={() => router.prefetch(`/work/${c.slug}`)}
      onFocus={() => router.prefetch(`/work/${c.slug}`)}
      onClick={(e) => onOpen(c, e.currentTarget)}
      className="group relative mx-auto block aspect-[0.56] w-full max-w-[250px] [perspective:1400px]"
    >
      {/* frame */}
      <div
        className="absolute inset-0 rounded-t-full shadow-[inset_0_2px_0_rgba(255,255,255,.15),0_30px_60px_-25px_rgba(0,0,0,.8)]"
        style={{ background: `linear-gradient(180deg, color-mix(in oklab, ${c.color} 45%, #2a2a2e), color-mix(in oklab, ${c.color} 30%, #141416))` }}
      />
      {/* interior */}
      <div
        className="absolute inset-[7%] overflow-hidden rounded-t-full bg-[#050506]"
        style={{ backgroundImage: `radial-gradient(circle at 30% 60%, color-mix(in oklab, ${c.color} 55%, transparent), transparent 65%)` }}
      >
        <div data-inside className="flex h-full flex-col items-start justify-center gap-2 p-[16%] text-left text-white opacity-0 transition-opacity duration-500 group-hover:opacity-100">
          <span className="font-mono text-[9px] tracking-[0.2em] text-white/60">0{index + 1} / 04</span>
          <span className="font-display text-[13px] font-bold leading-tight md:text-sm">{c.title}</span>
          {c.bullets.map((b) => (
            <span key={b} className="text-[10px] leading-tight text-white/70">
              — {b}
            </span>
          ))}
        </div>
      </div>
      {/* leaf */}
      <div
        data-leaf
        className="absolute inset-[7%] origin-left rounded-t-full transition-transform duration-700 ease-[cubic-bezier(.2,.8,.2,1)] [transform-style:preserve-3d] group-hover:[transform:rotateY(-40deg)]"
        style={{
          background: `repeating-linear-gradient(90deg, rgba(0,0,0,.13) 0 2px, transparent 2px 10px), linear-gradient(180deg, color-mix(in oklab, ${c.color} 88%, white), ${c.color} 40%, color-mix(in oklab, ${c.color} 75%, black))`,
          boxShadow: "inset 0 0 0 5px rgba(0,0,0,.12), inset 0 0 0 7px rgba(255,255,255,.12), 12px 0 30px -10px rgba(0,0,0,.6)",
        }}
      >
        <div
          className="absolute left-1/2 top-[32%] -translate-x-1/2 whitespace-pre rounded-[3px] px-2.5 py-1.5 text-center font-mono text-[8px] font-bold leading-tight tracking-[0.12em] text-[#3d2a08] shadow-[0_2px_4px_rgba(0,0,0,.4)] md:text-[9px]"
          style={{ background: brass }}
        >
          {c.plate}
        </div>
        <div className="absolute right-[11%] top-[56%] flex flex-col items-center gap-1">
          <span className="h-3 w-3 rounded-full shadow-[0_2px_3px_rgba(0,0,0,.5)]" style={{ background: brass }} />
          <span className="h-2 w-1 rounded-full bg-[#5a3d10]" />
        </div>
      </div>
      {/* floor shadow */}
      <div className="absolute -bottom-3 left-[8%] right-[8%] h-5 rounded-[50%] bg-black/50 blur-md" />
    </button>
  );
}

export default function Doors() {
  const root = useRef<HTMLElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const busy = useRef(false);

  useGSAP(
    () => {
      const exitSlug = pendingDoorReturn();
      const door = exitSlug ? root.current?.querySelector<HTMLElement>(`[data-slug="${exitSlug}"]`) : null;

      if (!door) {
        gsap.from("[data-door]", {
          y: 80,
          opacity: 0,
          stagger: 0.12,
          duration: 1.2,
          ease: "expo.out",
          scrollTrigger: { trigger: scene.current, start: "top 80%", once: true },
        });
        return;
      }

      // Coming back from /work/<slug>: start zoomed into that open door behind the black veil
      // (the exact end state of `open`), then pull the camera back out and close the door.
      busy.current = true;
      window.__lenis?.stop();
      const s = scene.current!;
      const leaf = door.querySelector("[data-leaf]");
      const inside = door.querySelector("[data-inside]");
      gsap.set(veil.current, { opacity: 1 });
      gsap.set(leaf, { rotateY: -105 });
      gsap.set(inside, { opacity: 1 });

      // Measure untransformed, centre the door in the viewport, then apply the zoom around it.
      const place = () => {
        gsap.set(s, { clearProps: "transform" });
        ScrollTrigger.refresh();
        const sr = s.getBoundingClientRect();
        const r = door.getBoundingClientRect();
        const y = window.scrollY + r.top + r.height * 0.55 - window.innerHeight / 2;
        if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true, force: true });
        else window.scrollTo(0, y);
        const ox = r.left - sr.left + r.width / 2;
        const oy = r.top - sr.top + r.height * 0.55;
        gsap.set(s, { scale: 5, transformOrigin: `${ox}px ${oy}px` });
      };
      place();

      let tl: gsap.core.Timeline | undefined;
      // Fonts and pinned sections above shift the layout right after navigation; settle first.
      const settle = setTimeout(place, 120);
      const go = setTimeout(() => {
        place();
        clearDoorReturn();
        tl = gsap
          .timeline({
            onComplete: () => {
              gsap.set([s, leaf], { clearProps: "transform,transformOrigin" });
              gsap.set(inside, { clearProps: "opacity" });
              window.__lenis?.start();
              busy.current = false;
            },
          })
          .to(veil.current, { opacity: 0, duration: 0.5, ease: "power1.out" }, 0)
          .to(s, { scale: 1, duration: 1.2, ease: "power3.out" }, 0)
          .to(leaf, { rotateY: 0, duration: 0.9, ease: "power3.inOut" }, 0.45)
          .to(inside, { opacity: 0, duration: 0.3 }, 1.0);
      }, 450);

      return () => {
        clearTimeout(settle);
        clearTimeout(go);
        tl?.kill();
      };
    },
    { scope: root },
  );

  const open = (c: Category, el: HTMLElement) => {
    if (busy.current) return;
    busy.current = true;
    const leaf = el.querySelector("[data-leaf]");
    const inside = el.querySelector("[data-inside]");
    const s = scene.current!;
    const sr = s.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const ox = r.left - sr.left + r.width / 2;
    const oy = r.top - sr.top + r.height * 0.55;
    try {
      sessionStorage.setItem("door-enter", c.color);
    } catch {}
    markDoorOpened(c.slug); // lets the browser back button zoom back out of this door
    window.__lenis?.stop();
    gsap
      .timeline({ onComplete: () => router.push(`/work/${c.slug}`) })
      .to(leaf, { rotateY: -105, duration: 0.9, ease: "power3.inOut" })
      .to(inside, { opacity: 1, duration: 0.3 }, 0)
      .to(s, { scale: 5, transformOrigin: `${ox}px ${oy}px`, duration: 1.1, ease: "power3.in" }, 0.55)
      .to(veil.current, { opacity: 1, duration: 0.5, ease: "power1.in" }, 1.1);
  };

  return (
    <section id="doors" ref={root} className="relative overflow-hidden px-4 py-28 md:px-10 md:py-36">
      <div className="label mb-5 text-center">What I do</div>
      <Reveal as="h2" by="words" className="text-center font-display text-[clamp(2rem,4.4vw,4.6rem)] font-bold tracking-[-0.03em] md:whitespace-nowrap">
        Magic happens behind the doors
      </Reveal>
      <div aria-hidden className="pointer-events-none mx-auto -mt-1 hidden h-[0.55em] scale-y-[-1] overflow-hidden whitespace-nowrap text-center font-display text-[clamp(2rem,4.4vw,4.6rem)] font-bold leading-none tracking-[-0.03em] opacity-[0.12] [mask-image:linear-gradient(transparent_10%,#000)] md:block">
        Magic happens behind the doors
      </div>
      <p className="mx-auto mt-4 max-w-md text-center text-sm text-muted">Pick a door. Each one opens into a different kind of work.</p>

      <div ref={scene} className="relative mx-auto mt-16 max-w-[1200px]">
        <div className="grid grid-cols-2 gap-x-6 gap-y-16 md:grid-cols-4 md:gap-10">
          {categories.map((c, i) => (
            <Door key={c.slug} c={c} index={i} onOpen={open} />
          ))}
        </div>
        {/* skirting board */}
        <div className="mt-10 h-px w-full bg-gradient-to-r from-transparent via-line to-transparent" />
      </div>

      <div ref={veil} className="pointer-events-none fixed inset-0 z-[80] bg-[#050506] opacity-0" />
    </section>
  );
}
