"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Component, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import * as THREE from "three";

export type ParticleCtl = { form: number; scatter: number };

const vertex = /* glsl */ `
  uniform float uForm;
  uniform float uScatter;
  uniform float uTime;
  uniform float uScale;
  uniform float uMode;
  uniform vec2 uMouse;
  attribute vec3 aStart;
  attribute float aDelay;
  attribute float aLum;
  attribute float aStar;
  varying float vAlpha;

  void main() {
    float p = clamp((uForm - aDelay) / 0.55, 0.0, 1.0);
    p = p * p * (3.0 - 2.0 * p);
    p *= (1.0 - aStar);
    float s = clamp(uScatter, 0.0, 1.0);

    vec3 pos = mix(aStart, position, p);
    float t = uTime * 0.35 + aDelay * 40.0;
    pos += vec3(sin(t) * 0.04, cos(t * 1.3) * 0.04, sin(t * 0.7) * 0.04) * (1.0 - p * 0.85);

    // scroll: blow particles towards the camera and outward
    pos.xy += normalize(pos.xy + 0.0001) * s * (0.6 + aDelay * 4.0);
    pos.z += s * (1.0 + aDelay * 7.0);

    // mouse repel on the formed portrait
    vec2 d = pos.xy - uMouse;
    float dist = length(d);
    pos.xy += normalize(d + 0.0001) * smoothstep(0.85, 0.0, dist) * 0.32 * p;

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;

    float lum = uMode < 0.5 ? aLum : min(1.0, aLum * 1.15 + 0.08);
    float size = mix(0.35 + aLum * 0.6, 0.3 + lum * 1.05, p);
    float tw = aStar > 0.5 ? 0.55 + 0.45 * sin(uTime * 1.8 + aDelay * 90.0) : 1.0;
    gl_PointSize = size * uScale / -mv.z;
    vAlpha = mix(0.35 + aLum * 0.5, 0.18 + lum * 0.82, p) * tw * (1.0 - s * 0.6);
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.1, d) * vAlpha;
    gl_FragColor = vec4(uColor, a);
  }
`;

type Data = { target: Float32Array; start: Float32Array; delay: Float32Array; lum: Float32Array; star: Float32Array; pointBoost: number };

// Phones get roughly half the particles (bigger points keep the portrait solid) so it stays smooth.
const isSmallScreen = () => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;

// lite: fewer, bigger dots for the CPU-drawn 2D fallback.
function buildData(img: HTMLImageElement, lite = false): Data {
  const small = isSmallScreen();
  const SW = lite ? (small ? 100 : 124) : small ? 110 : 150;
  const SH = Math.round((SW * img.naturalHeight) / img.naturalWidth);
  const c = document.createElement("canvas");
  c.width = SW;
  c.height = SH;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, SW, SH);
  const px = ctx.getImageData(0, 0, SW, SH).data;
  const worldH = 4.2;
  const worldW = (worldH * SW) / SH;

  const tgt: number[] = [];
  const lum: number[] = [];
  for (let y = 0; y < SH; y++) {
    for (let x = 0; x < SW; x++) {
      const i = (y * SW + x) * 4;
      if (px[i + 3] < 110) continue;
      const l = (0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255;
      tgt.push((x / SW - 0.5) * worldW + (Math.random() - 0.5) * 0.01, -(y / SH - 0.5) * worldH + 0.15, (l - 0.5) * 0.25);
      lum.push(Math.pow(l, 0.85));
    }
  }
  const portraitCount = lum.length;
  const STARS = lite ? (small ? 600 : 1200) : small ? 1100 : 2600;
  const total = portraitCount + STARS;
  const target = new Float32Array(total * 3);
  const start = new Float32Array(total * 3);
  const delay = new Float32Array(total);
  const lumA = new Float32Array(total);
  const star = new Float32Array(total);
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  for (let i = 0; i < total; i++) {
    const sx = rnd(-10, 10);
    const sy = rnd(-6, 6);
    const sz = rnd(-9, 1.5);
    start.set([sx, sy, sz], i * 3);
    if (i < portraitCount) {
      target.set(tgt.slice(i * 3, i * 3 + 3), i * 3);
      lumA[i] = lum[i];
      delay[i] = Math.random() * 0.45;
    } else {
      target.set([sx, sy, sz], i * 3);
      lumA[i] = Math.random();
      delay[i] = Math.random();
      star[i] = 1;
    }
  }
  return { target, start, delay, lum: lumA, star, pointBoost: 150 / SW };
}

function Points({ ctl, light }: { ctl: RefObject<ParticleCtl>; light: boolean }) {
  const [data, setData] = useState<Data | null>(null);
  const { size, viewport } = useThree();
  const pts = useRef<THREE.Points>(null);
  const lastPointer = useRef({ key: "", t: 0 });

  useEffect(() => {
    const img = new Image();
    img.src = "/img/chandan.webp";
    img.onload = () => setData(buildData(img));
  }, []);

  const geometry = useMemo(() => {
    if (!data) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(data.target, 3));
    g.setAttribute("aStart", new THREE.BufferAttribute(data.start, 3));
    g.setAttribute("aDelay", new THREE.BufferAttribute(data.delay, 1));
    g.setAttribute("aLum", new THREE.BufferAttribute(data.lum, 1));
    g.setAttribute("aStar", new THREE.BufferAttribute(data.star, 1));
    return g;
  }, [data]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        depthWrite: false,
        blending: light ? THREE.NormalBlending : THREE.AdditiveBlending,
        uniforms: {
          uForm: { value: 0 },
          uScatter: { value: 0 },
          uTime: { value: 0 },
          uScale: { value: 20 },
          uMode: { value: light ? 1 : 0 },
          uMouse: { value: new THREE.Vector2(99, 99) },
          uColor: { value: new THREE.Color(light ? "#141416" : "#f4f2ee") },
        },
      }),
    [light],
  );

  useEffect(() => () => material.dispose(), [material]);

  useFrame((state, dt) => {
    const m = pts.current?.material as THREE.ShaderMaterial | undefined;
    if (!m) return;
    const u = m.uniforms;
    u.uTime.value += dt;
    u.uForm.value = ctl.current?.form ?? 0;
    u.uScatter.value = ctl.current?.scatter ?? 0;
    u.uScale.value = (size.height / 900) * 24 * Math.min(state.gl.getPixelRatio(), 2) * (data?.pointBoost ?? 1);
    const s = pts.current?.scale.x ?? 1;
    const pk = `${state.pointer.x},${state.pointer.y}`;
    if (pk !== lastPointer.current.key) lastPointer.current = { key: pk, t: state.clock.elapsedTime };
    const idle = state.clock.elapsedTime - lastPointer.current.t > 1.5;
    const tx = idle ? 99 : (state.pointer.x * viewport.width) / 2 / s;
    const ty = idle ? 99 : (state.pointer.y * viewport.height) / 2 / s;
    u.uMouse.value.lerp(new THREE.Vector2(tx, ty), idle ? 0.02 : 0.15);
  });

  const scale = Math.min(1, (viewport.width * 0.82) / 3.2);
  if (!geometry) return null;
  return <points ref={pts} geometry={geometry} material={material} scale={scale} />;
}

// Some browsers have WebGL off (hardware acceleration disabled, GPU blocklisted, sandboxed).
// three.js throws when it can't get a context, and an uncaught render error takes down the whole page.
function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

// Last resort if even a 2D canvas isn't available.
function StaticPortrait({ light }: { light: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/img/chandan.webp"
      alt=""
      aria-hidden
      className={`pointer-events-none absolute left-1/2 top-[44%] h-[62%] max-w-[82vw] -translate-x-1/2 -translate-y-1/2 object-contain grayscale ${light ? "opacity-80" : "opacity-70"}`}
    />
  );
}

const TAN_HALF_FOV = Math.tan((45 / 2) * (Math.PI / 180));
const CAM_Z = 6;
const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

/**
 * The same dotted portrait drawn with a plain 2D canvas, for browsers without WebGL.
 * It runs the vertex shader's maths per dot on the CPU (same camera, forming, drift,
 * scroll scatter, mouse repel and star twinkle), so it looks the same as the WebGL version.
 */
function Portrait2D({ ctl, light, active }: { ctl: RefObject<ParticleCtl>; light: boolean; active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d");
    if (!ctx) throw new Error("2D canvas unavailable");
    let data: Data | null = null;
    const img = new Image();
    img.src = "/img/chandan.webp";
    img.onload = () => (data = buildData(img, true));

    // Without a GPU, asking the canvas to paint thousands of shapes is what's slow, not the maths.
    // So dots are written straight into a pixel buffer and handed over once per frame.
    let W = 0;
    let H = 0;
    let dpr = 1;
    let cw = 0;
    let ch = 0;
    let image: ImageData | null = null;
    let px = new Uint32Array(0);
    let acc = new Float32Array(0);
    let touched = new Int32Array(0);
    let nTouched = 0;
    const [cr, cg, cb] = light ? [20, 20, 22] : [244, 242, 238];
    const resize = () => {
      const r = cv.getBoundingClientRect();
      W = r.width;
      H = r.height;
      // Without a GPU, compositing a big canvas every frame is the real cost, so the buffer is capped
      // at ~500k pixels and scaled up by CSS (pixelated keeps the square dots crisp).
      dpr = Math.min(window.devicePixelRatio || 1, Math.sqrt(5e5 / Math.max(1, W * H)));
      cw = cv.width = Math.max(1, Math.round(W * dpr));
      ch = cv.height = Math.max(1, Math.round(H * dpr));
      image = ctx.createImageData(cw, ch);
      px = new Uint32Array(image.data.buffer);
      acc = new Float32Array(cw * ch);
      touched = new Int32Array(cw * ch);
      nTouched = 0;
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);

    const pointer = { x: 0, y: 0, t: -1e9 };
    const mouse = { x: 99, y: 99 };
    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
      pointer.t = performance.now();
    };
    window.addEventListener("pointermove", onMove);

    let time = 0;
    let last = performance.now();
    let raf = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      // Each redraw makes a GPU-less browser repaint the hero underneath, so cap it at ~24fps;
      // the frames in between stay cheap and scrolling stays responsive.
      if (now - last < 1000 / 24 - 2) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!activeRef.current || !data || !W || !H) return;
      time += dt;

      const form = ctl.current?.form ?? 0;
      const sc = Math.min(1, Math.max(0, ctl.current?.scatter ?? 0));
      const f = H / 2 / TAN_HALF_FOV; // px per world unit at depth 1
      const viewW = (W / H) * 2 * CAM_Z * TAN_HALF_FOV; // world width visible at z=0
      const viewH = 2 * CAM_Z * TAN_HALF_FOV;
      const s = Math.min(1, (viewW * 0.82) / 3.2);
      const idle = now - pointer.t > 1500;
      const tx = idle ? 99 : (pointer.x * viewW) / 2 / s;
      const ty = idle ? 99 : (pointer.y * viewH) / 2 / s;
      const k = idle ? 0.02 : 0.15;
      mouse.x += (tx - mouse.x) * k;
      mouse.y += (ty - mouse.y) * k;
      const sizeK = (H / 900) * 24 * data.pointBoost;

      if (!image) return;
      // clear only the pixels the last frame drew
      for (let j = 0; j < nTouched; j++) {
        const q = touched[j];
        acc[q] = 0;
        px[q] = 0;
      }
      nTouched = 0;
      const { target, start, delay, lum, star } = data;
      const n = delay.length;
      for (let i = 0; i < n; i++) {
        const d = delay[i];
        const st = star[i];
        let p = Math.min(1, Math.max(0, (form - d) / 0.55));
        p = p * p * (3 - 2 * p) * (1 - st);
        const i3 = i * 3;
        let x = start[i3] + (target[i3] - start[i3]) * p;
        let y = start[i3 + 1] + (target[i3 + 1] - start[i3 + 1]) * p;
        let z = start[i3 + 2] + (target[i3 + 2] - start[i3 + 2]) * p;
        const t = time * 0.35 + d * 40;
        const drift = 0.04 * (1 - p * 0.85);
        x += Math.sin(t) * drift;
        y += Math.cos(t * 1.3) * drift;
        z += Math.sin(t * 0.7) * drift;
        if (sc > 0) {
          const len = Math.hypot(x, y) + 1e-4;
          const push = sc * (0.6 + d * 4);
          x += (x / len) * push;
          y += (y / len) * push;
          z += sc * (1 + d * 7);
        }
        if (p > 0) {
          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const dist = Math.hypot(dx, dy) + 1e-4;
          const rep = smooth(0.85, 0, dist) * 0.32 * p;
          if (rep > 0) {
            x += (dx / dist) * rep;
            y += (dy / dist) * rep;
          }
        }
        const depth = CAM_Z - z * s;
        if (depth < 0.2) continue;
        const sx = W / 2 + (x * s * f) / depth;
        const sy = H / 2 - (y * s * f) / depth;
        if (sx < -10 || sx > W + 10 || sy < -10 || sy > H + 10) continue;
        const a0 = lum[i];
        const l = light ? Math.min(1, a0 * 1.15 + 0.08) : a0;
        const size = (0.35 + a0 * 0.6) + ((0.3 + l * 1.05) - (0.35 + a0 * 0.6)) * p;
        const tw = st > 0.5 ? 0.55 + 0.45 * Math.sin(time * 1.8 + d * 90) : 1;
        const alpha = ((0.35 + a0 * 0.5) + ((0.18 + l * 0.82) - (0.35 + a0 * 0.5)) * p) * tw * (1 - sc * 0.6);
        if (alpha < 0.03) continue;
        // the shader draws a soft disc; a square ~55% of the point size reads the same at this scale
        const ps = ((size * sizeK) / depth) * 0.55 * dpr;
        const side = Math.max(1, Math.round(ps));
        if (ps < 0.35) continue;
        // sub-pixel dots: spread their area into the alpha so tiny stars stay faint
        const a = Math.min(1, ps < 1 ? alpha * ps * ps : alpha);
        const x0 = Math.round(sx * dpr - side / 2);
        const y0 = Math.round(sy * dpr - side / 2);
        for (let yy = y0 < 0 ? 0 : y0, ye = Math.min(ch, y0 + side); yy < ye; yy++) {
          const row = yy * cw;
          for (let xx = x0 < 0 ? 0 : x0, xe = Math.min(cw, x0 + side); xx < xe; xx++) {
            const q = row + xx;
            const prev = acc[q];
            if (prev === 0) touched[nTouched++] = q;
            // dark theme adds light (like additive blending); light theme stacks ink
            acc[q] = light ? prev + a * (1 - prev) : Math.min(1, prev + a);
          }
        }
      }
      const rgb = (cb << 16) | (cg << 8) | cr;
      for (let j = 0; j < nTouched; j++) {
        const q = touched[j];
        px[q] = (((acc[q] * 255) | 0) << 24) | rgb;
      }
      ctx.putImageData(image, 0, 0);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      img.onload = null;
    };
  }, [ctl, light]);

  return <canvas ref={ref} data-portrait="2d" aria-hidden style={{ position: "absolute", inset: 0, width: "100%", height: "100%", imageRendering: "pixelated" }} />;
}

class CanvasBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn("Particle portrait fell back:", err);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function ParticlePortrait({ ctl, light, active }: { ctl: RefObject<ParticleCtl>; light: boolean; active: boolean }) {
  const [gl] = useState(webglAvailable); // module is client-only (dynamic, ssr: false)
  // No WebGL (or it fails later): same dots on a 2D canvas; a plain photo only if that fails too.
  const dots2d = (
    <CanvasBoundary fallback={<StaticPortrait light={light} />}>
      <Portrait2D ctl={ctl} light={light} active={active} />
    </CanvasBoundary>
  );
  if (!gl) return dots2d;
  return (
    <CanvasBoundary fallback={dots2d}>
      <Canvas
        frameloop={active ? "always" : "never"}
        dpr={[1, isSmallScreen() ? 1.5 : 1.75]}
        camera={{ position: [0, 0, 6], fov: 45 }}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        style={{ position: "absolute", inset: 0 }}
      >
        <Points ctl={ctl} light={light} />
      </Canvas>
    </CanvasBoundary>
  );
}
