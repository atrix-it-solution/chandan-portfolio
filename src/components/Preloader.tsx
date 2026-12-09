"use client";

import { pendingDoorReturn } from "@/lib/doorReturn";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { isIntroDone, markIntroDone } from "@/lib/intro";

const NAME = "CHANDAN";

/** Black screen, a spotlight sweeps across and reveals the name, counter 0→100, then the curtain lifts. */
export default function Preloader() {
  const [show, setShow] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let seen = false;
    try {
      // Also skip when coming back through a door: Doors plays its zoom-out instead.
      seen = sessionStorage.getItem("intro-seen") === "1" || !!pendingDoorReturn();
    } catch {}
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isIntroDone() || seen || reduce) {
      markIntroDone();
      const id = requestAnimationFrame(() => setShow(false));
      return () => cancelAnimationFrame(id);
    }
    const el = root.current!;
    const w = word.current!;
    requestAnimationFrame(() => window.__lenis?.stop());
    document.documentElement.style.overflow = "hidden";

    const spot = { x: -0.2, y: 0.5, r: 150 };
    const paint = () => {
      const b = w.getBoundingClientRect();
      w.style.setProperty("--x", `${spot.x * b.width}px`);
      w.style.setProperty("--y", `${spot.y * b.height}px`);
      w.style.setProperty("--r", `${spot.r}px`);
      el.style.setProperty("--gx", `${b.left + spot.x * b.width}px`);
      el.style.setProperty("--gy", `${b.top + spot.y * b.height}px`);
    };

    const onMove = (e: PointerEvent) => {
      if (tl.time() > 3) return;
      const b = w.getBoundingClientRect();
      gsap.to(spot, { x: (e.clientX - b.left) / b.width, y: (e.clientY - b.top) / b.height, duration: 0.6, overwrite: "auto" });
    };
    window.addEventListener("pointermove", onMove);

    const n = { v: 0 };
    const tl = gsap.timeline({ onUpdate: paint });
    tl.to(n, {
      v: 100,
      duration: 3,
      ease: "power2.inOut",
      onUpdate: () => {
        if (count.current) count.current.textContent = String(Math.round(n.v)).padStart(3, "0");
      },
    })
      .to(spot, { x: 0.92, duration: 2.6, ease: "sine.inOut" }, 0.2)
      .to(spot, { y: 0.35, duration: 1.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0.2)
      .to(spot, { r: 1600, x: 0.5, y: 0.5, duration: 1, ease: "power3.in" }, 3)
      .to(w.querySelectorAll("span"), { yPercent: -120, opacity: 0, stagger: 0.04, duration: 0.6, ease: "power3.in" }, 3.7)
      .to(el.querySelectorAll("[data-meta]"), { opacity: 0, duration: 0.3 }, 3.7)
      .add(() => markIntroDone(), 4.1)
      .to(el, { clipPath: "inset(0 0 100% 0)", duration: 0.9, ease: "expo.inOut" }, 4.1)
      .add(() => {
        try {
          sessionStorage.setItem("intro-seen", "1");
        } catch {}
        document.documentElement.style.overflow = "";
        window.__lenis?.start();
        setShow(false);
      });

    return () => {
      tl.kill();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.style.overflow = "";
      window.__lenis?.start();
    };
  }, []);

  if (!show) return null;

  return (
    <div
      ref={root}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#050506] text-white"
      style={{ clipPath: "inset(0 0 0% 0)" }}
    >
      {/* soft glow that follows the spotlight */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle 260px at var(--gx, -300px) var(--gy, 50%), rgba(255,255,255,.09), transparent 70%)",
        }}
      />
      <div
        ref={word}
        // Unbounded is wide (~0.95em a letter): 7 letters at 12.5vw ≈ 83vw, so the name never wraps on any screen.
        className="relative select-none whitespace-nowrap font-display text-[12.5vw] font-black leading-none tracking-tight md:text-[12vw]"
        style={{
          WebkitMaskImage: "radial-gradient(circle var(--r,150px) at var(--x,-200px) var(--y,50%), #000 35%, transparent 100%)",
          maskImage: "radial-gradient(circle var(--r,150px) at var(--x,-200px) var(--y,50%), #000 35%, transparent 100%)",
        }}
      >
        {NAME.split("").map((c, i) => (
          <span key={i} className="chrome-text inline-block" style={{ backgroundImage: "linear-gradient(180deg,#fff,#d9d9e0 45%,#7c7c86 70%,#fff)" }}>
            {c}
          </span>
        ))}
      </div>
      <div data-meta className="label absolute bottom-8 left-6 right-32 !text-white/50 md:left-10 md:right-auto">
        Full Stack Developer · Portfolio 2026
      </div>
      <div data-meta className="absolute bottom-6 right-6 font-display text-4xl font-bold tabular-nums text-white/80 sm:text-5xl md:right-10 md:text-7xl">
        <span ref={count}>000</span>
      </div>
    </div>
  );
}
