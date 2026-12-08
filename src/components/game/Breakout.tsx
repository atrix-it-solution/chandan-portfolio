"use client";

import { useEffect, useRef, useState } from "react";
import { textToCells } from "./pixelFont";
import { scrollToTarget } from "../SmoothScroll";
import { useTheme } from "@/lib/theme";

type Mode = "ready" | "play" | "won" | "lost";
type Brick = { x: number; y: number; s: number; alive: boolean };
type Spark = { x: number; y: number; vx: number; vy: number; life: number };

const LINES = ["HIRE", "CHANDAN"];
const { cells, cols, rows } = textToCells(LINES);

export default function Breakout() {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<Mode>("ready");
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const theme = useTheme();
  const colors = useRef({ fg: "#f3f1ec", accent: "#ff5a1f" });
  const api = useRef<{ launch: () => void; reset: () => void } | null>(null);

  useEffect(() => {
    colors.current.fg = theme === "light" ? "#121214" : "#f3f1ec";
  }, [theme]);

  useEffect(() => {
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    let W = 0;
    let H = 0;
    let bricks: Brick[] = [];
    const sparks: Spark[] = [];
    const paddle = { x: 0, w: 0, h: 10, y: 0 };
    const ball = { x: 0, y: 0, vx: 0, vy: 0, r: 7 };
    let m: Mode = "ready";
    let lv = 3;
    let sc = 0;
    let keys = { l: false, r: false };
    let raf = 0;
    let last = 0;
    let visible = false;

    const setM = (v: Mode) => {
      m = v;
      setMode(v);
    };

    const layout = (keepAlive = true) => {
      const r = wrap.current!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width;
      H = Math.max(360, Math.min(560, W * 0.6));
      cv.width = W * dpr;
      cv.height = H * dpr;
      cv.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cell = Math.min((W * 0.86) / cols, (H * 0.48) / rows);
      const ox = (W - cell * cols) / 2;
      const oy = H * 0.1;
      const prev = bricks;
      bricks = cells.map(([c, rr], i) => ({
        x: ox + c * cell,
        y: oy + rr * cell,
        s: cell * 0.84,
        alive: keepAlive && prev[i] ? prev[i].alive : true,
      }));
      paddle.w = Math.max(70, W * 0.14);
      paddle.y = H - 30;
      paddle.x = Math.min(Math.max(paddle.x || W / 2, paddle.w / 2), W - paddle.w / 2);
      ball.r = Math.max(5, Math.min(8, W / 110));
      if (m === "ready") stick();
    };

    const stick = () => {
      ball.x = paddle.x;
      ball.y = paddle.y - ball.r - 2;
      ball.vx = 0;
      ball.vy = 0;
    };

    const speed = () => Math.max(320, W * 0.55);

    const launch = () => {
      if (m === "won" || m === "lost") return reset();
      if (m !== "ready") return;
      const s = speed();
      const a = (-Math.PI / 2) + (Math.random() - 0.5) * 0.8;
      ball.vx = Math.cos(a) * s;
      ball.vy = Math.sin(a) * s;
      setM("play");
    };

    const reset = () => {
      lv = 3;
      sc = 0;
      setLives(3);
      setScore(0);
      bricks.forEach((b) => (b.alive = true));
      setM("ready");
      stick();
    };
    api.current = { launch, reset };

    const burst = (x: number, y: number) => {
      for (let i = 0; i < 6; i++)
        sparks.push({ x, y, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.5) * 260, life: 1 });
    };

    const update = (dt: number) => {
      if (keys.l) paddle.x -= 700 * dt;
      if (keys.r) paddle.x += 700 * dt;
      paddle.x = Math.min(Math.max(paddle.x, paddle.w / 2), W - paddle.w / 2);
      if (m === "ready") stick();
      if (m === "play") {
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        if (ball.x < ball.r) {
          ball.x = ball.r;
          ball.vx = Math.abs(ball.vx);
        }
        if (ball.x > W - ball.r) {
          ball.x = W - ball.r;
          ball.vx = -Math.abs(ball.vx);
        }
        if (ball.y < ball.r) {
          ball.y = ball.r;
          ball.vy = Math.abs(ball.vy);
        }
        // paddle
        const left = paddle.x - paddle.w / 2;
        if (
          ball.vy > 0 &&
          ball.y + ball.r >= paddle.y &&
          ball.y + ball.r <= paddle.y + paddle.h + 8 &&
          ball.x >= left - ball.r &&
          ball.x <= left + paddle.w + ball.r
        ) {
          const hit = (ball.x - paddle.x) / (paddle.w / 2);
          const ang = -Math.PI / 2 + hit * 1.05;
          const s = Math.min(speed() * 1.35, Math.hypot(ball.vx, ball.vy) * 1.015);
          ball.vx = Math.cos(ang) * s;
          ball.vy = Math.sin(ang) * s;
          ball.y = paddle.y - ball.r;
        }
        // bricks (one per frame)
        for (const b of bricks) {
          if (!b.alive) continue;
          const cx = Math.max(b.x, Math.min(ball.x, b.x + b.s));
          const cy = Math.max(b.y, Math.min(ball.y, b.y + b.s));
          if ((ball.x - cx) ** 2 + (ball.y - cy) ** 2 > ball.r * ball.r) continue;
          b.alive = false;
          const ox = Math.min(Math.abs(ball.x - b.x), Math.abs(ball.x - (b.x + b.s)));
          const oy = Math.min(Math.abs(ball.y - b.y), Math.abs(ball.y - (b.y + b.s)));
          if (ox < oy) ball.vx *= -1;
          else ball.vy *= -1;
          burst(b.x + b.s / 2, b.y + b.s / 2);
          sc += 10;
          setScore(sc);
          if (!bricks.some((x) => x.alive)) setM("won");
          break;
        }
        if (ball.y > H + 20) {
          lv -= 1;
          setLives(lv);
          if (lv <= 0) setM("lost");
          else {
            setM("ready");
            stick();
          }
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 500 * dt;
        s.life -= dt * 1.8;
        if (s.life <= 0) sparks.splice(i, 1);
      }
    };

    const draw = () => {
      const { fg, accent } = colors.current;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = fg;
      for (const b of bricks) if (b.alive) ctx.fillRect(b.x, b.y, b.s, b.s);
      ctx.fillStyle = accent;
      for (const s of sparks) {
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillRect(s.x, s.y, 3, 3);
      }
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.roundRect(paddle.x - paddle.w / 2, paddle.y, paddle.w, paddle.h, 5);
      ctx.fill();
      ctx.shadowColor = accent;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    };

    const loop = (t: number) => {
      const dt = Math.min(0.033, (t - last) / 1000 || 0);
      last = t;
      update(dt);
      draw();
      if (visible) raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    });
    io.observe(cv);

    const ro = new ResizeObserver(() => {
      layout(true);
      draw();
    });
    ro.observe(wrap.current!);
    layout(false);
    draw();

    const onPointer = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      paddle.x = e.clientX - r.left;
    };
    const onKey = (e: KeyboardEvent) => {
      const down = e.type === "keydown";
      if (e.key === "ArrowLeft" || e.key === "a") {
        keys.l = down;
        e.preventDefault();
      }
      if (e.key === "ArrowRight" || e.key === "d") {
        keys.r = down;
        e.preventDefault();
      }
      if (down && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        launch();
      }
    };
    const onBlur = () => (keys = { l: false, r: false });
    cv.addEventListener("pointermove", onPointer);
    cv.addEventListener("pointerdown", onPointer);
    cv.addEventListener("keydown", onKey);
    cv.addEventListener("keyup", onKey);
    cv.addEventListener("blur", onBlur);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      cv.removeEventListener("pointermove", onPointer);
      cv.removeEventListener("pointerdown", onPointer);
      cv.removeEventListener("keydown", onKey);
      cv.removeEventListener("keyup", onKey);
      cv.removeEventListener("blur", onBlur);
    };
  }, []);

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <span className="label border-b-2 border-accent pb-1 !text-fg">Destructible 5×7 pixel matrix</span>
        <div className="flex items-center gap-4 font-mono text-xs">
          <span>
            SCORE <span className="text-accent">{String(score).padStart(4, "0")}</span>
          </span>
          <span className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className={`h-2 w-2 rounded-full ${i < lives ? "bg-accent" : "bg-line"}`} />
            ))}
          </span>
        </div>
      </div>
      <div ref={wrap} className="relative overflow-hidden rounded-3xl border border-line bg-bg-2">
        <canvas
          ref={canvas}
          tabIndex={0}
          aria-label="Breakout game. Move the mouse or use arrow keys; click or press space to launch."
          onClick={() => {
            canvas.current?.focus();
            api.current?.launch();
          }}
          className="block w-full cursor-none touch-none outline-none"
        />
        {mode !== "play" && (
          <div className="pointer-events-none absolute inset-x-0 bottom-16 flex flex-col items-center gap-3 text-center">
            {mode === "ready" && <span className="label !text-fg">Click / tap or press Space to launch · ← → to move</span>}
            {mode === "lost" && <span className="font-display text-xl font-bold">Game over · click to try again</span>}
            {mode === "won" && (
              <>
                <span className="font-display text-2xl font-bold">You broke it. Now let&apos;s build something.</span>
                <button
                  onClick={() => scrollToTarget("#contact")}
                  className="pointer-events-auto rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white"
                >
                  Hire Chandan →
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
