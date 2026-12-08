"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Reveal from "../Reveal";
import Laptop from "./Laptop";
import ProjectActions, { Tags } from "./ProjectActions";
import { categories, projects, waLink, type CategorySlug } from "@/content";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function CategoryView({ slug }: { slug: CategorySlug }) {
  const root = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const idx = categories.findIndex((c) => c.slug === slug);
  const c = categories[idx];
  const list = projects.filter((p) => p.category === slug);
  const router = useRouter();
  const leaving = useRef(false);

  // Fade to black, then let the doors section zoom back out of this door.
  const backToDoors = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (leaving.current) return;
    leaving.current = true;
    try {
      sessionStorage.setItem("door-exit", slug);
    } catch {}
    window.__lenis?.stop();
    gsap.to(veil.current, {
      opacity: 1,
      duration: 0.45,
      ease: "power2.in",
      // No hash and scroll:false: Next would otherwise jump to #doors and fight the zoom-out positioning.
      onComplete: () => router.push("/", { scroll: false }),
    });
  };

  useEffect(() => {
    window.__lenis?.start();
    window.__lenis?.scrollTo(0, { immediate: true });
    let fromDoor = false;
    try {
      fromDoor = !!sessionStorage.getItem("door-enter");
      sessionStorage.removeItem("door-enter");
    } catch {}
    gsap.fromTo(veil.current, { opacity: fromDoor ? 1 : 0 }, { opacity: 0, duration: 1, ease: "power2.out" });
  }, []);

  useEffect(() => {
    try {
      sessionStorage.removeItem("door-exit"); // drop a stale flag from an interrupted exit
    } catch {}
  }, []);

  useGSAP(
    () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]");
      cards.forEach((card, i) => {
        const next = cards[i + 1];
        if (!next) return;
        // Explicit "from" values: tweening from filter "none" makes GSAP start at
        // brightness(0), which turned the card almost black as soon as the next one appeared.
        gsap.fromTo(
          card.firstElementChild,
          { scale: 1, filter: "brightness(1)" },
          {
            scale: 0.92,
            filter: "brightness(0.6)",
            ease: "none",
            immediateRender: false,
            scrollTrigger: { trigger: next, start: "top 70%", end: "top 20%", scrub: true },
          },
        );
      });
      gsap.from("[data-up]", { y: 30, opacity: 0, stagger: 0.08, duration: 1, ease: "power3.out", delay: 0.3 });
    },
    { scope: root },
  );

  return (
    <div ref={root} className="relative">
      <div ref={veil} className="pointer-events-none fixed inset-0 z-[80] bg-[#050506]" />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[70vh]"
        style={{ background: `radial-gradient(ellipse at 20% 0%, color-mix(in oklab, ${c.color} 35%, transparent), transparent 60%)` }}
      />

      <header className="relative px-4 pb-16 pt-36 md:px-10 md:pt-44">
        <div data-up className="label mb-6 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: c.color }} /> Door 0{idx + 1} of 04
        </div>
        <Reveal as="h1" by="chars" className="font-display text-[clamp(2.8rem,9vw,8.5rem)] font-black leading-[0.9] tracking-[-0.04em]">
          {c.title}
        </Reveal>
        <p data-up className="mt-6 max-w-2xl text-lg text-muted">
          {c.blurb}
        </p>
        <div data-up className="mt-8 flex flex-wrap gap-2">
          {categories
            .filter((o) => o.slug !== slug)
            .map((o) => (
              <Link
                key={o.slug}
                href={`/work/${o.slug}`}
                className="flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm hover:bg-glass"
              >
                <span className="h-2 w-2 rounded-full" style={{ background: o.color }} />
                {o.title}
              </Link>
            ))}
        </div>
      </header>

      <section className="relative px-4 pb-24 md:px-10">
        {list.map((p, i) => (
          <div key={p.slug} data-card className="sticky mb-10" style={{ top: `calc(84px + ${i * 22}px)` }}>
            <article className="grid origin-top items-center gap-8 rounded-[28px] border border-line bg-card p-6 shadow-[var(--shadow)] md:min-h-[72vh] md:grid-cols-[1fr_1.2fr] md:gap-12 md:p-12">
              <div>
                <div className="mb-5 flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-xl font-display text-lg font-bold text-white" style={{ background: p.accent }}>
                    {p.name[0]}
                  </span>
                  <span className="label">{p.kind}</span>
                </div>
                <h2 className="font-display text-[clamp(1.9rem,3.6vw,3.4rem)] font-bold leading-none tracking-[-0.03em]">{p.name}</h2>
                <div className="mt-2 font-serif text-2xl italic text-muted md:text-3xl">{p.script}</div>
                <p className="mt-5 max-w-lg leading-relaxed text-muted">{p.description}</p>
                <div className="mt-6">
                  <Tags tags={p.tags} />
                </div>
                <div className="mt-8">
                  <ProjectActions p={p} />
                </div>
              </div>
              <Laptop p={p} />
            </article>
          </div>
        ))}
      </section>

      <section className="px-4 pb-32 text-center md:px-10">
        <div className="label mb-4">Like what&apos;s behind this door?</div>
        <h3 className="font-display text-[clamp(2rem,5vw,4.5rem)] font-bold tracking-[-0.03em]">Let&apos;s build yours.</h3>
        <a
          href={waLink(`Hi Chandan, I saw your ${c.title} work and I'd like to discuss a project.`)}
          target="_blank"
          rel="noreferrer"
          className="mt-8 inline-flex items-center gap-3 rounded-full bg-accent px-7 py-3.5 font-semibold text-white"
        >
          Start a project →
        </a>
      </section>

      <Link
        href="/#doors"
        onClick={backToDoors}
        className="fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-full border border-line bg-card/80 px-5 py-3 text-sm font-semibold shadow-[var(--shadow)] backdrop-blur-md hover:bg-card md:bottom-8 md:left-8"
      >
        ← Back to the doors
      </Link>
    </div>
  );
}
