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

function buildData(img: HTMLImageElement): Data {
  const small = isSmallScreen();
  const SW = small ? 110 : 150;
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
  const STARS = small ? 1100 : 2600;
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

class CanvasBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn("Particle portrait disabled:", err);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function ParticlePortrait({ ctl, light, active }: { ctl: RefObject<ParticleCtl>; light: boolean; active: boolean }) {
  const [gl] = useState(webglAvailable); // module is client-only (dynamic, ssr: false)
  if (!gl) return <StaticPortrait light={light} />;
  return (
    <CanvasBoundary fallback={<StaticPortrait light={light} />}>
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
