"use client";

import { useEffect, useRef, useState } from "react";
import { toggleTheme } from "@/lib/theme";

const N = 11; // points
const SEG = 12; // rest segment length (px)
const W = 120;
const H = 340;
const AX = W / 2;

type P = { x: number; y: number; px: number; py: number };

/** A physics pull-cord hanging from the top of the screen. Pull it to switch light/dark. */
export default function LampCord() {
  const wrap = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const knob = useRef<HTMLButtonElement>(null);
  const [hint, setHint] = useState(true);

  useEffect(() => {
    const pts: P[] = Array.from({ length: N }, (_, i) => ({ x: AX, y: i * SEG, px: AX, py: i * SEG }));
    let drag: { x: number; y: number } | null = null;
    let maxPull = 0;
    let raf = 0;
    let downAt = 0;

    const local = (e: PointerEvent) => {
      const r = wrap.current!.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    const step = () => {
      const last = pts[N - 1];
      let seg = SEG;
      if (drag) {
        const dx = drag.x - AX;
        const dy = Math.min(Math.max(drag.y, 20), (N - 1) * SEG + 110);
        const d = Math.hypot(dx, dy);
        seg = Math.max(SEG, d / (N - 1));
        maxPull = Math.max(maxPull, d - (N - 1) * SEG);
      }
      for (let i = 1; i < N; i++) {
        const p = pts[i];
        const vx = (p.x - p.px) * 0.97;
        const vy = (p.y - p.py) * 0.97;
        p.px = p.x;
        p.py = p.y;
        p.x += vx;
        p.y += vy + 0.45;
      }
      if (drag) {
        last.x = drag.x;
        last.y = Math.min(Math.max(drag.y, 20), (N - 1) * SEG + 110);
      }
      for (let k = 0; k < 8; k++) {
        pts[0].x = AX;
        pts[0].y = 0;
        for (let i = 0; i < N - 1; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.001;
          const diff = (d - seg) / d;
          const fixedB = drag && i + 1 === N - 1;
          if (i === 0) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else if (fixedB) {
            a.x += dx * diff;
            a.y += dy * diff;
          } else {
            a.x += dx * diff * 0.5;
            a.y += dy * diff * 0.5;
            b.x -= dx * diff * 0.5;
            b.y -= dy * diff * 0.5;
          }
        }
      }
      let d = `M ${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i < N - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) / 2;
        const my = (pts[i].y + pts[i + 1].y) / 2;
        d += ` Q ${pts[i].x} ${pts[i].y} ${mx} ${my}`;
      }
      d += ` L ${last.x} ${last.y}`;
      path.current?.setAttribute("d", d);
      if (knob.current) knob.current.style.transform = `translate(${last.x - 11}px, ${last.y - 4}px)`;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    const fire = () => {
      const r = knob.current!.getBoundingClientRect();
      toggleTheme(r.left + r.width / 2, r.top + r.height / 2);
      setHint(false);
    };

    const down = (e: PointerEvent) => {
      e.preventDefault();
      knob.current!.setPointerCapture(e.pointerId);
      drag = local(e);
      maxPull = 0;
      downAt = performance.now();
    };
    const move = (e: PointerEvent) => {
      if (drag) drag = local(e);
    };
    const up = () => {
      if (!drag) return;
      const quick = performance.now() - downAt < 250 && maxPull < 8;
      drag = null;
      if (maxPull > 55 || quick) setTimeout(fire, 120);
      // little kick so it swings back
      const last = pts[N - 1];
      last.py = last.y + 6;
    };
    const k = knob.current!;
    k.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(raf);
      k.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  return (
    <div
      ref={wrap}
      className="pointer-events-none fixed right-0 top-0 z-[60] md:right-2"
      style={{ width: W, height: H }}
      aria-hidden={false}
    >
      <svg width={W} height={H} className="absolute inset-0 overflow-visible">
        <path ref={path} fill="none" stroke="var(--fg)" strokeOpacity={0.55} strokeWidth={1.6} strokeLinecap="round" />
      </svg>
      <button
        ref={knob}
        aria-label="pull me: switch light / dark theme"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            const r = e.currentTarget.getBoundingClientRect();
            toggleTheme(r.left + 11, r.top + 14);
          }
        }}
        className="pointer-events-auto absolute left-0 top-0 h-7 w-[22px] cursor-grab touch-none active:cursor-grabbing"
      >
        <span className="absolute left-1/2 top-0 h-2 w-[6px] -translate-x-1/2 rounded-sm bg-[#8a6a3a]" />
        <span
          className="absolute left-1/2 top-1.5 h-5 w-3.5 -translate-x-1/2 rounded-full shadow-[0_6px_14px_-4px_rgba(0,0,0,.6)]"
          style={{ background: "radial-gradient(circle at 35% 30%, #ffe2a8, #c98f3c 55%, #6e4718)" }}
        />
        {hint && (
          <span className="label pointer-events-none absolute right-7 top-2 hidden whitespace-nowrap md:block !text-[9px] !tracking-[0.2em]">
            pull me ↓
          </span>
        )}
      </button>
    </div>
  );
}
