"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { pendingDoorReturn } from "@/lib/doorReturn";

/** When arriving at /#section (e.g. "Back to the doors"), jump to that section. */
export default function HashScroll() {
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash) return;
    if (pendingDoorReturn()) return; // Doors plays the zoom-out and positions the page
    const jump = () => {
      ScrollTrigger.refresh();
      const el = document.querySelector<HTMLElement>(hash);
      if (!el) return;
      if (window.__lenis) window.__lenis.scrollTo(el, { immediate: true, force: true });
      else el.scrollIntoView();
    };
    // fonts, images and pinned sections change the layout after load, so settle a few times
    const timers = [80, 400, 1000].map((ms) => setTimeout(jump, ms));
    return () => timers.forEach(clearTimeout);
  }, []);
  return null;
}
