"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/** Soft trailing ring that grows over links and buttons. Native cursor stays visible. */
export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = ring.current!;
    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const hot = (e.target as HTMLElement)?.closest?.("a,button,[data-cursor]");
      gsap.to(el, { scale: hot ? 2.2 : 1, opacity: 1, duration: 0.3 });
    };
    const leave = () => gsap.to(el, { opacity: 0, duration: 0.3 });
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div
      ref={ring}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[95] -ml-4 -mt-4 h-8 w-8 rounded-full border border-fg/40 opacity-0 mix-blend-difference"
      style={{ borderColor: "rgba(255,255,255,.6)" }}
    />
  );
}
