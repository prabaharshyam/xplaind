"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { darkScheme } from "@/lib/browser/theme";

/**
 * HD-8 (owner, 2026-12-21: "subtly add the 3D roadmap we have in the current app in the new design ... it should go
 * smooth with the new design"): V1.0's 3D road (MO-6, `road-scene.tsx`), redrawn for the engineer's notebook. The road
 * is drawn like a page of the notebook in perspective: paper surface, ink edges, a dashed teal centre line, ink gates,
 * over a ground of grid paper. Scrolling through the band walks the camera down the road; the stop list beside it marks
 * where you are. Decorative: the stop list is plain text and says everything the road shows.
 *
 * PF-1 holds: phones, small tablets, low-memory devices, Save-Data and reduced motion get a drawn poster and never
 * download three.js. Elsewhere three.js loads when the band comes near, the loop runs only while the band is on screen,
 * and the pixel ratio is capped.
 */

export const ROUTE_STOPS = [
  { title: "Pick your AI role", note: "A roadmap with every topic in order." },
  { title: "Short lessons", note: "Plain words first, then the interview answer." },
  { title: "Practise", note: "Code, flashcards and the question bank." },
  { title: "Mock interview", note: "Scored like a real one, with a detailed report." },
] as const;

/** Where the gates stand along the road (0 = here, 1 = the horizon). */
const GATES = [0.16, 0.38, 0.6, 0.8] as const;
const GOAL = 0.97;

type Mode = "poster" | "pinned";

export function RouteScene() {
  const band = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const mode: Mode = useSyncExternalStore(noop, () => (capable() ? "pinned" : "poster"), () => "poster");
  const [live, setLive] = useState(false);
  const [stop, setStop] = useState(-1);

  useEffect(() => {
    const el = host.current;
    const outer = band.current;
    if (mode !== "pinned" || !el || !outer) return;
    let dispose: (() => void) | null = null;
    let cancelled = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting) || dispose || cancelled) return;
        io.disconnect();
        void mount(el, outer, setStop).then((d) => {
          if (cancelled) d();
          else {
            dispose = d;
            setLive(true);
          }
        });
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(outer);
    return () => {
      cancelled = true;
      io.disconnect();
      dispose?.();
    };
  }, [mode]);

  const pinned = mode === "pinned";
  return (
    <div ref={band} data-route={mode} className={pinned ? "relative h-[260vh]" : "relative"}>
      <figure className={pinned ? "sticky top-24" : ""}>
        <div className="relative isolate rounded-2xl">
          <span aria-hidden="true" className="absolute inset-0 -z-10 translate-x-2 translate-y-2 rounded-2xl bg-brand-700 dark:bg-brand-400/70" />
          <div
            className={`nb-grid relative overflow-hidden rounded-2xl bg-white ring-[1.5px] ring-zinc-950 dark:bg-zinc-900 dark:ring-zinc-500 ${
              pinned ? "h-[min(40rem,calc(100vh-9rem))]" : ""
            }`}
          >
            {pinned ? (
              <div ref={host} aria-hidden="true" className={`absolute inset-0 transition-opacity duration-1000 ${live ? "opacity-100" : "opacity-0"}`} />
            ) : (
              <RoutePoster />
            )}
            <ol
              aria-label="The route, stop by stop"
              className={`relative grid gap-1 p-4 sm:p-6 ${pinned ? "w-[19rem] content-start" : "sm:grid-cols-2 lg:grid-cols-4"}`}
            >
              {ROUTE_STOPS.map((s, i) => {
                const on = !pinned || i <= stop;
                const here = pinned && i === stop;
                return (
                  <li
                    key={s.title}
                    className={`flex gap-3 rounded-2xl px-3 py-2.5 transition-colors duration-500 ${
                      pinned ? "bg-white/85 backdrop-blur-[2px] dark:bg-zinc-900/85" : ""
                    } ${here ? "ring-[1.5px] ring-zinc-950 dark:ring-zinc-400" : ""}`}
                  >
                    <span className={`mt-0.5 font-mono text-sm tabular-nums ${on ? "text-brand-800 dark:text-brand-300" : "text-zinc-500 dark:text-zinc-500"}`}>
                      {String(i + 1).padStart(2, "0")}
                      <span aria-hidden="true" className={`mt-1.5 block h-0.5 transition-all duration-500 ${on ? "w-5 bg-brand-700 dark:bg-brand-300" : "w-2.5 bg-zinc-300 dark:bg-zinc-700"}`} />
                    </span>
                    <span className="min-w-0">
                      <span className={`block font-semibold transition-colors duration-500 ${on ? "text-zinc-950 dark:text-white" : "text-zinc-600 dark:text-zinc-400"}`}>{s.title}</span>
                      <span className="block text-sm leading-6 text-zinc-600 dark:text-zinc-400">{s.note}</span>
                    </span>
                  </li>
                );
              })}
              <li className={`mt-2 flex items-center gap-3 px-3 font-mono text-sm ${pinned ? "" : "sm:col-span-2 lg:col-span-4"}`}>
                <span aria-hidden="true" className={`size-2.5 rounded-full ring-2 ring-brand-700 dark:ring-brand-300 ${!pinned || stop >= ROUTE_STOPS.length ? "bg-brand-700 dark:bg-brand-300" : ""}`} />
                <span className="text-brand-800 dark:text-brand-300">your ai job</span>
              </li>
            </ol>
          </div>
        </div>
        <figcaption className="mt-6 font-mono text-xs text-zinc-600 md:mt-7 dark:text-zinc-400">
          {pinned ? "fig. 0  the route, scroll to walk it" : "fig. 0  the route, from today to your ai job"}
        </figcaption>
      </figure>
    </div>
  );
}

/** The still version: the same road, drawn in perspective with ink and a dashed teal line. */
function RoutePoster() {
  return (
    <svg aria-hidden="true" viewBox="0 0 640 200" preserveAspectRatio="xMidYMax slice" className="block h-36 w-full sm:h-44">
      <g fill="none" strokeLinecap="round" className="text-zinc-950 dark:text-zinc-300">
        <path d="M120 200 C 250 150, 420 150, 380 110 S 300 70, 360 40" stroke="currentColor" strokeWidth="1.5" />
        <path d="M300 200 C 360 160, 470 150, 420 110 S 330 72, 372 40" stroke="currentColor" strokeWidth="1.5" />
        <path d="M210 200 C 305 155, 445 150, 400 110 S 315 71, 366 40" className="stroke-brand-700 dark:stroke-brand-300" strokeWidth="2" strokeDasharray="10 9" />
        <ellipse cx="404" cy="112" rx="26" ry="30" stroke="currentColor" strokeWidth="1.5" />
        <ellipse cx="342" cy="74" rx="14" ry="17" stroke="currentColor" strokeWidth="1.25" />
        <circle cx="366" cy="34" r="5" className="fill-brand-700 dark:fill-brand-300" />
      </g>
    </svg>
  );
}

const noop = () => () => {};

let able: boolean | undefined;
function capable(): boolean {
  able ??= check();
  return able;
}

function check(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  if (window.innerWidth < 1024) return false;
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false;
  if (nav.hardwareConcurrency && nav.hardwareConcurrency < 4) return false;
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

const ROAD_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying float vDist;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDist = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

// Paper with ink edges and a dashed teal centre line, fading into the page with distance.
const ROAD_FRAGMENT = /* glsl */ `
  uniform vec3 uPaper;
  uniform vec3 uInk;
  uniform vec3 uTeal;
  uniform float uFar;
  varying vec2 vUv;
  varying float vDist;
  void main() {
    float across = abs(vUv.x - 0.5) * 2.0;
    float edge = smoothstep(0.88, 0.93, across);
    float dash = step(fract(vUv.y * 70.0), 0.5) * smoothstep(0.05, 0.03, abs(vUv.x - 0.5));
    vec3 col = mix(uPaper, uInk, edge);
    col = mix(col, uTeal, dash);
    float fade = 1.0 - smoothstep(uFar * 0.3, uFar, vDist);
    gl_FragColor = vec4(col, (0.96) * fade);
    #include <colorspace_fragment>
  }
`;

type Palette = { paper: string; ink: string; teal: string; grid: string };
const LIGHT: Palette = { paper: "#ffffff", ink: "#0a2226", teal: "#0e4a50", grid: "#0e4a50" };
const DARK: Palette = { paper: "#0d2a2e", ink: "#d4dfe0", teal: "#7fd1c7", grid: "#7fd1c7" };

async function mount(el: HTMLElement, band: HTMLElement, onStop: (i: number) => void): Promise<() => void> {
  const THREE = await import("three");
  const dark = darkScheme();

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  const pixel = Math.min(window.devicePixelRatio, 2);
  renderer.setPixelRatio(pixel);
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const FAR = 80;
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, FAR + 10);

  // The road: the V1.0 curve, flatter, so it lies on the grid paper.
  const points: InstanceType<typeof THREE.Vector3>[] = [];
  for (let i = 0; i <= 24; i++) points.push(new THREE.Vector3(Math.sin(i * 0.55) * 7 + Math.sin(i * 0.21) * 4, Math.sin(i * 0.37) * 0.35, -i * 12));
  const curve = new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.5);

  const segments = 1200;
  const width = 2.6;
  const pos = new Float32Array((segments + 1) * 6);
  const uvs = new Float32Array((segments + 1) * 4);
  const index: number[] = [];
  const up = new THREE.Vector3(0, 1, 0);
  const side = new THREE.Vector3();
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = curve.getPointAt(t);
    side.crossVectors(curve.getTangentAt(t), up).normalize();
    const l = p.clone().addScaledVector(side, -width / 2);
    const r = p.clone().addScaledVector(side, width / 2);
    pos.set([l.x, l.y, l.z, r.x, r.y, r.z], i * 6);
    uvs.set([0, t, 1, t], i * 4);
    if (i < segments) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const roadGeometry = new THREE.BufferGeometry();
  roadGeometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  roadGeometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  roadGeometry.setIndex(index);

  const palette = () => (dark.matches ? DARK : LIGHT);
  const uniforms = {
    uPaper: { value: new THREE.Color() },
    uInk: { value: new THREE.Color() },
    uTeal: { value: new THREE.Color() },
    uFar: { value: FAR },
  };
  const roadMaterial = new THREE.ShaderMaterial({ vertexShader: ROAD_VERTEX, fragmentShader: ROAD_FRAGMENT, uniforms, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  scene.add(new THREE.Mesh(roadGeometry, roadMaterial));

  // The ground: grid paper in perspective, the same squares as the page.
  const grid = new THREE.GridHelper(360, 120);
  grid.position.set(0, -0.6, -140);
  const gridMaterial = grid.material as InstanceType<typeof THREE.LineBasicMaterial>;
  gridMaterial.transparent = true;
  scene.add(grid);

  // Gates: thin ink rings across the road; teal once you have passed them. The last one, the goal, is teal.
  const gateGeometry = new THREE.TorusGeometry(2.3, 0.045, 12, 160);
  const goalGeometry = new THREE.TorusGeometry(3, 0.07, 12, 180);
  const gates = [...GATES, GOAL].map((t, i) => {
    const material = new THREE.MeshBasicMaterial({ transparent: true });
    const ring = new THREE.Mesh(i === GATES.length ? goalGeometry : gateGeometry, material);
    const p = curve.getPointAt(t);
    ring.position.copy(p).add(new THREE.Vector3(0, 1.5, 0));
    ring.lookAt(p.clone().add(curve.getTangentAt(t)).add(new THREE.Vector3(0, 1.5, 0)));
    scene.add(ring);
    return { ring, material, t, goal: i === GATES.length };
  });

  const ink = new THREE.Color();
  const teal = new THREE.Color();
  const paint = () => {
    const c = palette();
    uniforms.uPaper.value.set(c.paper);
    uniforms.uInk.value.set(c.ink);
    uniforms.uTeal.value.set(c.teal);
    ink.set(c.ink);
    teal.set(c.teal);
    gridMaterial.color.set(c.grid);
    gridMaterial.opacity = dark.matches ? 0.16 : 0.12;
  };
  paint();
  dark.addEventListener("change", paint);

  const resize = () => {
    const w = Math.max(1, el.clientWidth);
    const h = Math.max(1, el.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // The road runs on the right, clear of the stop list on the left.
    camera.setViewOffset(w, h, -Math.round(w * 0.18), 0, w, h);
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(el);

  // Where we are: how far the band has scrolled past its sticky top.
  const progress = () => {
    const r = band.getBoundingClientRect();
    const run = Math.max(1, r.height - window.innerHeight * 0.7);
    return Math.min(1, Math.max(0, (96 - r.top) / run));
  };
  let at = progress();
  let shown = -2;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const onPointer = (e: PointerEvent) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  };
  window.addEventListener("pointermove", onPointer, { passive: true });

  const eye = new THREE.Vector3();
  const look = new THREE.Vector3();
  const lift = new THREE.Vector3();
  const update = (time: number, dt: number) => {
    const target = 0.02 + progress() * (GOAL - 0.08);
    at += (target - at) * Math.min(1, dt * 3);
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 2);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 2);
    const p = curve.getPointAt(at);
    const ahead = curve.getPointAt(Math.min(1, at + 0.04));
    eye.copy(p).add(lift.set(pointer.x * 0.4, 2 - pointer.y * 0.2 + Math.sin(time * 0.7) * 0.03, 0));
    look.copy(ahead).add(lift.set(pointer.x * 0.8, 0.9, 0));
    camera.position.copy(eye);
    camera.lookAt(look);
    let passed = -1;
    for (const [i, g] of gates.entries()) {
      const done = at > g.t - 0.02;
      if (done && !g.goal) passed = i;
      if (done && g.goal) passed = GATES.length;
      g.material.color.copy(g.goal || done ? teal : ink);
      g.material.opacity = g.goal || done ? 1 : 0.85;
      g.ring.rotation.z = time * 0.08;
    }
    if (passed !== shown) {
      shown = passed;
      onStop(passed);
    }
    renderer.render(scene, camera);
  };

  let frame = 0;
  let running = false;
  let visible = true;
  const t0 = performance.now();
  let previous = t0;
  const loop = (now: number) => {
    update((now - t0) / 1000, Math.min(0.05, (now - previous) / 1000));
    previous = now;
    frame = requestAnimationFrame(loop);
  };
  const play = () => {
    if (running || document.hidden || !visible) return;
    running = true;
    previous = performance.now();
    frame = requestAnimationFrame(loop);
  };
  const pause = () => {
    running = false;
    cancelAnimationFrame(frame);
  };
  update(0, 1);
  const io = new IntersectionObserver((entries) => {
    visible = entries.some((e) => e.isIntersecting);
    if (visible) play();
    else pause();
  });
  io.observe(band);
  const onVisibility = () => (document.hidden ? pause() : play());
  document.addEventListener("visibilitychange", onVisibility);
  const onLost = (e: Event) => {
    e.preventDefault();
    pause();
  };
  renderer.domElement.addEventListener("webglcontextlost", onLost);

  return () => {
    pause();
    io.disconnect();
    ro.disconnect();
    window.removeEventListener("pointermove", onPointer);
    dark.removeEventListener("change", paint);
    document.removeEventListener("visibilitychange", onVisibility);
    renderer.domElement.removeEventListener("webglcontextlost", onLost);
    roadGeometry.dispose();
    roadMaterial.dispose();
    grid.geometry.dispose();
    gridMaterial.dispose();
    gateGeometry.dispose();
    goalGeometry.dispose();
    for (const g of gates) g.material.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
