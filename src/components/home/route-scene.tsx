"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { darkScheme } from "@/lib/browser/theme";
import { CARD_H, CARD_W, cardFonts, cardPalette, drawCard, drawSeal, type CardKind, type RoleCardRow } from "./route-cards";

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

/**
 * Scroll to road: the walk pauses in front of each gate, so each picture has a moment, then moves on to the next.
 * Each fifth of the scroll holds for its first 30% and travels for the rest.
 */
const HOLDS = [0.02, ...GATES.map((t) => t - 0.03), GOAL - 0.045];
function walk(p: number): number {
  const n = HOLDS.length - 1;
  const x = Math.min(0.9999, Math.max(0, p)) * n;
  const i = Math.floor(x);
  const f = Math.min(1, Math.max(0, (x - i - 0.3) / 0.7));
  return HOLDS[i] + (HOLDS[i + 1] - HOLDS[i]) * f * f * (3 - 2 * f);
}

type Mode = "poster" | "pinned";

export function RouteScene({ roles }: { roles: RoleCardRow[] }) {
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
        void mount(el, outer, setStop, roles).then((d) => {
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
  }, [mode, roles]);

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
              className={`relative grid gap-1 p-3 sm:p-6 ${pinned ? "w-[19rem] content-start" : "grid-cols-2 lg:grid-cols-4"}`}
            >
              {ROUTE_STOPS.map((s, i) => {
                const on = !pinned || i <= stop;
                const here = pinned && i === stop;
                return (
                  <li
                    key={s.title}
                    className={`flex gap-2 rounded-2xl px-2 py-1.5 transition-colors duration-500 sm:gap-3 sm:px-3 sm:py-2.5 ${
                      pinned ? "bg-white/85 backdrop-blur-[2px] dark:bg-zinc-900/85" : ""
                    } ${here ? "ring-[1.5px] ring-zinc-950 dark:ring-zinc-400" : ""}`}
                  >
                    <span className={`mt-0.5 font-mono text-sm tabular-nums ${on ? "text-brand-800 dark:text-brand-300" : "text-zinc-500 dark:text-zinc-500"}`}>
                      {String(i + 1).padStart(2, "0")}
                      <span aria-hidden="true" className={`mt-1.5 block h-0.5 transition-all duration-500 ${on ? "w-5 bg-brand-700 dark:bg-brand-300" : "w-2.5 bg-zinc-300 dark:bg-zinc-700"}`} />
                    </span>
                    <span className="min-w-0">
                      <span className={`block text-sm leading-5 font-semibold transition-colors duration-500 sm:text-base sm:leading-6 ${on ? "text-zinc-950 dark:text-white" : "text-zinc-600 dark:text-zinc-400"}`}>{s.title}</span>
                      {/* Phones show the titles only, so the home page stays short (HM-7). */}
                      <span className="hidden text-sm leading-6 text-zinc-600 sm:block dark:text-zinc-400">{s.note}</span>
                    </span>
                  </li>
                );
              })}
              <li className={`mt-1 flex items-center gap-3 px-2 font-mono text-sm sm:mt-2 sm:px-3 ${pinned ? "" : "col-span-2 lg:col-span-4"}`}>
                <span aria-hidden="true" className={`size-2.5 rounded-full ring-2 ring-brand-700 dark:ring-brand-300 ${!pinned || stop >= ROUTE_STOPS.length ? "bg-brand-700 dark:bg-brand-300" : ""}`} />
                <span className="text-brand-800 dark:text-brand-300">your ai job</span>
              </li>
            </ol>
          </div>
        </div>
        <figcaption className="mt-6 font-mono text-xs text-zinc-600 md:mt-7 dark:text-zinc-400">
          {pinned ? "fig. 2  the route, scroll to walk it" : "fig. 2  the route, from today to your ai job"}
        </figcaption>
      </figure>
    </div>
  );
}

/** The still version: the same road in perspective (projected from a camera over flat ground), in ink and a dashed teal line. */
function RoutePoster() {
  return (
    <svg aria-hidden="true" viewBox="0 0 640 200" preserveAspectRatio="xMidYMid meet" className="block h-24 w-full sm:h-44">
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" className="text-zinc-950 dark:text-zinc-300">
        <path d="M222.2 261.3 L227.6 252.9 L232.9 244.8 L238.0 237.0 L242.9 229.5 L247.6 222.2 L252.2 215.2 L256.6 208.4 L260.9 201.8 L265.0 195.4 L269.0 189.3 L272.8 183.4 L276.5 177.6 L280.1 172.1 L283.5 166.8 L286.8 161.6 L290.0 156.6 L293.1 151.8 L296.0 147.1 L298.9 142.6 L301.6 138.3 L304.3 134.1 L306.8 130.0 L309.2 126.1 L311.6 122.3 L313.8 118.6 L316.0 115.1 L318.0 111.7 L320.0 108.4 L321.9 105.2 L323.7 102.1 L325.4 99.1 L327.1 96.2 L328.6 93.5 L330.1 90.8 L331.5 88.2 L332.8 85.7 L334.1 83.2 L335.2 80.9 L336.3 78.6 L337.3 76.5 L338.3 74.3 L339.1 72.3 L339.9 70.3 L340.7 68.4 L341.3 66.6 L341.9 64.8 L342.3 63.1 L342.8 61.4 L343.1 59.8 L343.4 58.3 L343.5 56.8 L343.6 55.3 L343.7 53.9 L343.6 52.6 L343.5 51.3 L343.3 50.0 L343.0 48.8 L342.6 47.6 L342.2 46.5 L341.6 45.4 L341.0 44.3 L340.3 43.3 L339.6 42.3 L338.8 41.4 L337.9 40.4 L337.0 39.5 L336.0 38.7 L334.9 37.8 L333.8 37.0 L332.7 36.3 L331.5 35.5 L330.4 34.8 L329.2 34.1 L328.1 33.4 L327.0 32.7 L325.9 32.1 L324.9 31.5 L324.0 30.9 L323.2 30.3 L322.5 29.8 L321.9 29.2 L321.5 28.7 L321.3 28.2 L321.3 27.7 L321.5 27.3 L322.0 26.8 L322.6 26.4 L323.5 26.0 L324.6 25.6" stroke="currentColor" strokeWidth="1.5" />
        <path d="M454.0 261.3 L451.6 252.9 L449.3 244.8 L447.1 237.0 L444.9 229.5 L442.8 222.2 L440.8 215.2 L438.8 208.4 L436.9 201.8 L435.1 195.4 L433.3 189.3 L431.6 183.4 L429.9 177.6 L428.3 172.1 L426.7 166.8 L425.2 161.6 L423.7 156.6 L422.2 151.8 L420.8 147.1 L419.5 142.6 L418.1 138.3 L416.8 134.1 L415.5 130.0 L414.3 126.1 L413.1 122.3 L411.9 118.6 L410.7 115.1 L409.6 111.7 L408.5 108.4 L407.4 105.2 L406.3 102.1 L405.2 99.1 L404.2 96.2 L403.1 93.5 L402.1 90.8 L401.0 88.2 L400.0 85.7 L399.0 83.2 L397.9 80.9 L396.9 78.6 L395.9 76.5 L394.8 74.3 L393.8 72.3 L392.7 70.3 L391.7 68.4 L390.6 66.6 L389.5 64.8 L388.4 63.1 L387.2 61.4 L386.1 59.8 L384.9 58.3 L383.6 56.8 L382.4 55.3 L381.1 53.9 L379.8 52.6 L378.4 51.3 L377.0 50.0 L375.6 48.8 L374.1 47.6 L372.6 46.5 L371.1 45.4 L369.5 44.3 L367.8 43.3 L366.1 42.3 L364.4 41.4 L362.7 40.4 L360.9 39.5 L359.1 38.7 L357.3 37.8 L355.4 37.0 L353.6 36.3 L351.7 35.5 L349.9 34.8 L348.0 34.1 L346.3 33.4 L344.5 32.7 L342.9 32.1 L341.3 31.5 L339.8 30.9 L338.5 30.3 L337.3 29.8 L336.2 29.2 L335.3 28.7 L334.7 28.2 L334.2 27.7 L334.0 27.3 L334.0 26.8 L334.2 26.4 L334.7 26.0 L335.5 25.6" stroke="currentColor" strokeWidth="1.5" />
        <path d="M338.1 261.3 L339.6 252.9 L341.1 244.8 L342.5 237.0 L343.9 229.5 L345.2 222.2 L346.5 215.2 L347.7 208.4 L348.9 201.8 L350.1 195.4 L351.1 189.3 L352.2 183.4 L353.2 177.6 L354.2 172.1 L355.1 166.8 L356.0 161.6 L356.8 156.6 L357.6 151.8 L358.4 147.1 L359.2 142.6 L359.9 138.3 L360.5 134.1 L361.2 130.0 L361.8 126.1 L362.3 122.3 L362.9 118.6 L363.3 115.1 L363.8 111.7 L364.2 108.4 L364.6 105.2 L365.0 102.1 L365.3 99.1 L365.6 96.2 L365.9 93.5 L366.1 90.8 L366.3 88.2 L366.4 85.7 L366.5 83.2 L366.6 80.9 L366.6 78.6 L366.6 76.5 L366.6 74.3 L366.5 72.3 L366.3 70.3 L366.2 68.4 L365.9 66.6 L365.7 64.8 L365.4 63.1 L365.0 61.4 L364.6 59.8 L364.1 58.3 L363.6 56.8 L363.0 55.3 L362.4 53.9 L361.7 52.6 L361.0 51.3 L360.1 50.0 L359.3 48.8 L358.4 47.6 L357.4 46.5 L356.3 45.4 L355.2 44.3 L354.1 43.3 L352.9 42.3 L351.6 41.4 L350.3 40.4 L348.9 39.5 L347.5 38.7 L346.1 37.8 L344.6 37.0 L343.1 36.3 L341.6 35.5 L340.1 34.8 L338.6 34.1 L337.2 33.4 L335.8 32.7 L334.4 32.1 L333.1 31.5 L331.9 30.9 L330.8 30.3 L329.9 29.8 L329.1 29.2 L328.4 28.7 L328.0 28.2 L327.8 27.7 L327.8 27.3 L328.0 26.8 L328.4 26.4 L329.1 26.0 L330.0 25.6" className="stroke-brand-700 dark:stroke-brand-300" strokeWidth="2" strokeDasharray="10 9" />
        <ellipse cx="363.6" cy="80.5" rx="24.7" ry="30.9" stroke="currentColor" strokeWidth="1.25" />
        <ellipse cx="365.4" cy="47.2" rx="12.4" ry="15.5" stroke="currentColor" strokeWidth="1.25" />
        <ellipse cx="349.5" cy="31.4" rx="6.5" ry="8.1" stroke="currentColor" strokeWidth="1.25" />
        <circle cx="330.7" cy="23.2" r="5" className="fill-brand-700 dark:fill-brand-300" stroke="none" />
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

async function mount(el: HTMLElement, band: HTMLElement, onStop: (i: number) => void, roles: RoleCardRow[]): Promise<() => void> {
  const THREE = await import("three");
  const dark = darkScheme();

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  const pixel = Math.min(window.devicePixelRatio, 2);
  renderer.setPixelRatio(pixel);
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  // The grid fades into the paper towards the horizon instead of bunching into a grey band.
  scene.fog = new THREE.Fog(0xffffff, 18, 56);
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

  // Gates: thin ink rings across the road, teal once passed; the goal ring is teal. Inside each stands its picture
  // (route-cards.ts): the role you pick, a lesson, practice, the interview score, and at the goal the certificate.
  await document.fonts.ready;
  const fonts = cardFonts();
  const KINDS: CardKind[] = ["role", "lesson", "practise", "interview", "certificate"];
  const gateGeometry = new THREE.TorusGeometry(2.5, 0.045, 12, 160);
  const goalGeometry = new THREE.TorusGeometry(3.3, 0.07, 12, 180);
  const cardGeometry = new THREE.PlaneGeometry(3.5, 3.5 * (CARD_H / CARD_W));
  const certGeometry = new THREE.PlaneGeometry(4.6, 4.6 * (CARD_H / CARD_W));
  const blockGeometry = new THREE.PlaneGeometry(1, 1);
  const badgeGeometry = new THREE.PlaneGeometry(1, 1);
  const textures: InstanceType<typeof THREE.CanvasTexture>[] = [];
  const canvasTexture = (w: number, h: number) => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    textures.push(texture);
    return { g: canvas.getContext("2d")!, texture };
  };
  const gates = [...GATES, GOAL].map((t, i) => {
    const goal = i === GATES.length;
    const kind = KINDS[i];
    const group = new THREE.Group();
    const p = curve.getPointAt(t);
    group.position.copy(p).add(new THREE.Vector3(0, goal ? 2 : 1.5, 0));
    // Face the walker: +z points back down the road.
    group.lookAt(p.clone().sub(curve.getTangentAt(t)).add(new THREE.Vector3(0, goal ? 2 : 1.5, 0)));
    const material = new THREE.MeshBasicMaterial({ transparent: true });
    const ring = new THREE.Mesh(goal ? goalGeometry : gateGeometry, material);
    group.add(ring);
    // The card on its teal block, like the figures on the page.
    const card = new THREE.Group();
    const size = goal ? 4.6 : 3.5;
    const blockMaterial = new THREE.MeshBasicMaterial({ transparent: true });
    const block = new THREE.Mesh(blockGeometry, blockMaterial);
    block.scale.set(size, size * (CARD_H / CARD_W), 1);
    block.position.set(0.12, -0.12, -0.04);
    const face = canvasTexture(CARD_W, CARD_H);
    const faceMaterial = new THREE.MeshBasicMaterial({ map: face.texture, transparent: true });
    card.add(block, new THREE.Mesh(goal ? certGeometry : cardGeometry, faceMaterial));
    // The tick on the chosen role, and the seal on the certificate.
    let badge: InstanceType<typeof THREE.Mesh> | null = null;
    let badgeArt: ReturnType<typeof canvasTexture> | null = null;
    if (kind === "role" || kind === "certificate") {
      badgeArt = canvasTexture(256, 256);
      badge = new THREE.Mesh(badgeGeometry, new THREE.MeshBasicMaterial({ map: badgeArt.texture, transparent: true }));
      if (kind === "role") badge.position.set(1.29, 0.36, 0.04);
      else badge.position.set(1.62, -0.78, 0.06);
      card.add(badge);
    }
    group.add(card);
    scene.add(group);
    const draw = () => {
      const c = cardPalette(dark.matches);
      drawCard(face.g, kind, c, fonts, roles);
      face.texture.needsUpdate = true;
      blockMaterial.color.set(c.teal);
      if (badgeArt) {
        drawSeal(badgeArt.g, c, kind === "role");
        badgeArt.texture.needsUpdate = true;
      }
    };
    return { group, ring, card, badge, material, faceMaterial, blockMaterial, draw, t, goal, kind, seen: 0 };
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
    (scene.fog as InstanceType<typeof THREE.Fog>).color.set(c.paper);
    for (const g of gates) g.draw();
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
    const run = Math.max(1, r.height - window.innerHeight);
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
    const target = walk(progress());
    at += (target - at) * Math.min(1, dt * 3);
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 2);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 2);
    const p = curve.getPointAt(at);
    const ahead = curve.getPointAt(Math.min(1, at + 0.04));
    eye.copy(p).add(lift.set(pointer.x * 0.4, 2.7 - pointer.y * 0.2 + Math.sin(time * 0.7) * 0.03, 0));
    look.copy(ahead).add(lift.set(pointer.x * 0.8, 1.3, 0));
    camera.position.copy(eye);
    camera.lookAt(look);
    let passed = -1;
    for (const [i, g] of gates.entries()) {
      const done = at > (g.goal ? GOAL - 0.06 : g.t - 0.02);
      if (done) passed = g.goal ? GATES.length : i;
      g.material.color.copy(g.goal || done ? teal : ink);
      g.material.opacity = g.goal || done ? 1 : 0.85;
      g.ring.rotation.z = time * 0.08;
      // The picture turns to face you and settles as you come near, then fades as you pass through the gate.
      const d = camera.position.distanceTo(g.group.position);
      const near = 1 - Math.min(1, Math.max(0, (d - 6) / 22));
      g.seen += (near - g.seen) * Math.min(1, dt * 4);
      const e = g.seen * g.seen * (3 - 2 * g.seen);
      const fade = g.goal ? 1 : Math.min(1, Math.max(0, (d - 1.2) / 2.5));
      g.card.scale.setScalar(0.72 + 0.28 * e);
      g.card.rotation.y = (1 - e) * 0.6 + Math.sin(time * 0.6 + i) * 0.05;
      g.card.rotation.x = Math.sin(time * 0.5 + i * 2) * 0.025;
      g.card.position.y = Math.sin(time * 0.8 + i) * 0.05;
      g.faceMaterial.opacity = (0.35 + 0.65 * e) * fade;
      g.blockMaterial.opacity = g.faceMaterial.opacity;
      if (g.badge) {
        // The tick lands on the chosen role, the seal stamps onto the certificate and keeps a slow turn.
        const pop = Math.min(1, Math.max(0, (e - 0.55) / 0.35));
        const s = (g.kind === "role" ? 0.5 : 1.15) * (pop < 1 ? pop * (1.25 - 0.25 * pop) : 1);
        g.badge.scale.setScalar(Math.max(0.001, s));
        if (g.kind === "certificate") g.badge.rotation.z = Math.sin(time * 0.9) * 0.1;
        (g.badge.material as InstanceType<typeof THREE.MeshBasicMaterial>).opacity = pop * fade;
      }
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
    cardGeometry.dispose();
    certGeometry.dispose();
    blockGeometry.dispose();
    badgeGeometry.dispose();
    for (const t of textures) t.dispose();
    for (const g of gates) {
      g.material.dispose();
      g.faceMaterial.dispose();
      g.blockMaterial.dispose();
      if (g.badge) (g.badge.material as InstanceType<typeof THREE.MeshBasicMaterial>).dispose();
    }
    renderer.dispose();
    renderer.domElement.remove();
  };
}
