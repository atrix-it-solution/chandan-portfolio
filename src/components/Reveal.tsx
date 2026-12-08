"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(SplitText, ScrollTrigger, useGSAP);

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  by?: "lines" | "words" | "chars";
  delay?: number;
  stagger?: number;
};

/** Masked text reveal on scroll (GSAP SplitText). */
export default function Reveal({ as: Tag = "div", children, className, by = "lines", delay = 0, stagger }: Props) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      // SplitText puts aria-label on the element, which is only valid ARIA on headings;
      // plain blocks are split by line/word, so screen readers still read them normally.
      const isHeading = /^h[1-6]$/i.test(el.tagName);
      SplitText.create(el, {
        aria: isHeading || by === "chars" ? "auto" : "none",
        type: by === "chars" ? "words,chars" : by,
        mask: by === "chars" ? "words" : by,
        autoSplit: true,
        onSplit(self) {
          const targets = by === "lines" ? self.lines : by === "words" ? self.words : self.chars;
          return gsap.from(targets, {
            yPercent: 115,
            duration: 1.1,
            ease: "expo.out",
            delay,
            stagger: stagger ?? (by === "chars" ? 0.025 : 0.08),
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        },
      });
    },
    { scope: ref },
  );
  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
