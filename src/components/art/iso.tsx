// HD-13 (owner, 2026-12-29: "a 3D animation which is relevant to the role … premium look"): a small kit for drawing solid
// objects in isometric 3D as plain SVG. No WebGL and no library: the scenes are sharp at any size, cost no download, and
// are whole with JavaScript off. The grid runs along x (down and right) and y (down and left); z is up. One unit is U px.
import { useId, type CSSProperties, type ReactNode } from "react";

export type Pt = [x: number, y: number, z?: number];

const U = 22;
const COS = 0.866;
const OX = 200;
const OY = 148;
export const INK = "#0a2e33";

const n = (v: number) => Math.round(v * 10) / 10;
/** Grid to canvas. */
export const at = ([x, y, z = 0]: Pt): [number, number] => [n(OX + (x - y) * COS * U), n(OY + (x + y) * 0.5 * U - z * U)];
const s = (p: Pt) => at(p).join(" ");
const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ((a[2] ?? 0) + (b[2] ?? 0)) / 2];
export const later = (d: number) => ({ "--d": `${n(d * 10) / 10}s` }) as CSSProperties;

/** Each material as light falls on it: top, the left side, the right side in shade. */
const MATERIAL = {
  white: ["#ffffff", "#f3efe6", "#dcd6c9"],
  teal: ["#3a8c8b", "#14595d", "#0b3d42"],
  sea: ["#d3f3ee", "#97dbd1", "#6cbdb2"],
  sky: ["#dfebf6", "#b3cde4", "#8fb0cf"],
  sand: ["#fbeac6", "#eccb8c", "#d2a963"],
  rose: ["#f8d8d6", "#e6a3a3", "#cb7f84"],
  grey: ["#eceeec", "#cfd5d3", "#b2bbb9"],
} as const;
export type Material = keyof typeof MATERIAL;

type Solid = { at: Pt; w?: number; d?: number; h?: number; r?: number; as?: Material; shadow?: boolean; children?: ReactNode };

/** The corners of a rounded footprint at height z, in the order back, right, front, left: [enter, corner, leave]. */
function corners([x, y]: Pt, w: number, d: number, r: number, z: number): [Pt, Pt, Pt][] {
  const [l, k, e, f] = [x - w / 2, x + w / 2, y - d / 2, y + d / 2];
  return [
    [[l, e + r, z], [l, e, z], [l + r, e, z]],
    [[k - r, e, z], [k, e, z], [k, e + r, z]],
    [[k, f - r, z], [k, f, z], [k - r, f, z]],
    [[l + r, f, z], [l, f, z], [l, f - r, z]],
  ];
}
/** The outermost point of a rounded corner, and the two controls that split its curve there. */
const tip = ([a, c, b]: [Pt, Pt, Pt]) => ({ in: mid(a, c), at: mid(mid(a, c), mid(c, b)), out: mid(c, b) });
const ring = (c: [Pt, Pt, Pt][]) => c.map(([a, k, b], i) => `${i ? "L" : "M"}${s(a)}Q${s(k)} ${s(b)}`).join("") + "Z";

/** A soft shadow on the floor under a solid. */
export const Shade = ({ at: p, w, d }: { at: Pt; w: number; d: number }) => {
  const [x, y] = at([p[0] + 0.25, p[1] + 0.25, p[2]]);
  const span = (w + d) * COS * U;
  return <ellipse fill="var(--iso-shadow)" cx={x} cy={n(y + 4)} rx={n(Math.min(span * 0.78, span / 2 + 32))} ry={n(Math.min(span * 0.45, span * 0.29 + 18))} />;
};

/** A block with rounded edges, lit from the upper left. `at` is the middle of its foot. */
export function Block({ at: p, w = 2.4, d = w, h = 1.8, r = 0.42, as = "white", shadow = true, children }: Solid) {
  const id = useId();
  const [top, left, right] = MATERIAL[as];
  const z = p[2] ?? 0;
  const hi = corners(p, w, d, r, z + h);
  const lo = corners(p, w, d, r, z);
  const [R, L, lR, lL] = [tip(hi[1]), tip(hi[3]), tip(lo[1]), tip(lo[3])];
  const [fa, fc, fb] = lo[2];
  const skirt = `L${s(lR.at)}Q${s(lR.out)} ${s(lo[1][2])}L${s(fa)}Q${s(fc)} ${s(fb)}L${s(lo[3][0])}Q${s(lL.in)} ${s(lL.at)}L${s(L.at)}`;
  const outline = `M${s(L.at)}Q${s(L.out)} ${s(hi[3][2])}L${s(hi[0][0])}Q${s(hi[0][1])} ${s(hi[0][2])}L${s(hi[1][0])}Q${s(R.in)} ${s(R.at)}${skirt}Z`;
  const lip = `M${s(L.at)}Q${s(L.in)} ${s(hi[3][0])}L${s(hi[2][2])}Q${s(hi[2][1])} ${s(hi[2][0])}L${s(hi[1][2])}Q${s(R.out)} ${s(R.at)}`;
  const f = w / (w + d);
  const soft = Math.min(0.16, r / (w + d));
  return (
    <g>
      {shadow && <Shade at={p} w={w} d={d} />}
      <linearGradient id={id}>
        <stop offset={n((f - soft) * 100) + "%"} stopColor={left} />
        <stop offset={n((f + soft) * 100) + "%"} stopColor={right} />
      </linearGradient>
      <path d={outline} fill={`url(#${id})`} />
      <path d={ring(hi)} fill={top} />
      <path d={lip} fill="none" stroke="#fff" strokeOpacity={as === "teal" ? 0.4 : 0.85} strokeWidth="1.5" />
      <path d={outline} fill="none" stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
      {children}
    </g>
  );
}

/** A drum: a database, a store, a coin. */
export function Drum({ at: p, w = 2, h = 1.8, as = "white", bands = 0, shadow = true, children }: Solid & { bands?: number }) {
  const id = useId();
  const [top, left, right] = MATERIAL[as];
  const [x, y] = at(p);
  const [rx, ry, up] = [n((w / 2) * 1.2247 * U), n((w / 2) * 0.7071 * U), n(h * U)];
  const side = `M${n(x - rx)} ${n(y - up)}V${y}A${rx} ${ry} 0 0 0 ${n(x + rx)} ${y}V${n(y - up)}`;
  return (
    <g>
      {shadow && <Shade at={p} w={w} d={w} />}
      <linearGradient id={id}>
        <stop offset="0" stopColor={left} />
        <stop offset=".35" stopColor={top} />
        <stop offset="1" stopColor={right} />
      </linearGradient>
      <path d={`${side}A${rx} ${ry} 0 0 0 ${n(x - rx)} ${n(y - up)}Z`} fill={`url(#${id})`} />
      {Array.from({ length: bands }, (_, i) => n(y - (up * (i + 1)) / (bands + 1))).map((b) => (
        <path key={b} d={`M${n(x - rx)} ${b}A${rx} ${ry} 0 0 0 ${n(x + rx)} ${b}`} fill="none" stroke={INK} strokeOpacity=".45" strokeWidth="1.25" />
      ))}
      <path d={side} fill="none" stroke={INK} strokeWidth="1.75" />
      <ellipse cx={x} cy={n(y - up)} rx={rx} ry={ry} fill={top} stroke={INK} strokeWidth="1.75" />
      {children}
    </g>
  );
}

/** A person, about as tall as a block. */
export function Person({ at: p, as = "sand", tall = 1 }: { at: Pt; as?: Material; tall?: number }) {
  const id = useId();
  const [x, y] = at(p);
  const [top, left, right] = MATERIAL[as];
  const [w, h] = [9 * tall, 25 * tall];
  return (
    <g>
      <ellipse fill="var(--iso-shadow)" cx={x + 3} cy={y + 1} rx={n(w * 2.2)} ry={n(w * 1.1)} />
      <linearGradient id={id}>
        <stop offset="0" stopColor={left} />
        <stop offset=".35" stopColor={top} />
        <stop offset="1" stopColor={right} />
      </linearGradient>
      <path d={`M${n(x - w)} ${n(y - h + w)}a${w} ${w} 0 0 1 ${2 * w} 0V${n(y - 3)}a${w} ${n(w * 0.55)} 0 0 1 ${-2 * w} 0Z`} fill={`url(#${id})`} stroke={INK} strokeWidth="1.75" strokeLinejoin="round" />
      <circle cx={x} cy={n(y - h - 4 * tall)} r={7.5 * tall} fill="#fffaf0" stroke={INK} strokeWidth="1.75" />
      <path d={`M${n(x - 4 * tall)} ${n(y - h - 6 * tall)}a${5 * tall} ${5 * tall} 0 0 1 ${5 * tall} ${-3 * tall}`} fill="none" stroke="#fff" strokeWidth="1.75" strokeLinecap="round" />
    </g>
  );
}

/** Draws flat things on a face: words and glyphs lie on the solid instead of floating over it. (0, 0) is `at`. */
export function On({ side, at: p, children }: { side: "top" | "left" | "right"; at: Pt; children: ReactNode }) {
  const [x, y] = at(p);
  const m = side === "top" ? `${COS} .5 -${COS} .5` : side === "left" ? `${COS} .5 0 1` : `${COS} -.5 0 1`;
  return <g transform={`matrix(${m} ${x} ${y})`}>{children}</g>;
}

/** A path along the floor through grid points, its corners rounded. */
export function route(points: Pt[], r = 0.5) {
  return points
    .map((p, i) => {
      if (i === 0) return `M${s(p)}`;
      const next = points[i + 1];
      if (!next) return `L${s(p)}`;
      const toward = (q: Pt): Pt => {
        const len = Math.hypot(q[0] - p[0], q[1] - p[1], (q[2] ?? 0) - (p[2] ?? 0)) || 1;
        const k = Math.min(r / len, 0.5);
        return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, (p[2] ?? 0) + ((q[2] ?? 0) - (p[2] ?? 0)) * k];
      };
      return `L${s(toward(points[i - 1]))}Q${s(p)} ${s(toward(next))}`;
    })
    .join("");
}

/** A wire on the floor with an arrow at its end. `draw` gives the moment it draws itself; `bad` and `idle` are dashed. */
export function Wire({ to, look = "live", draw, head = true }: { to: Pt[]; look?: "live" | "idle" | "bad"; draw?: number; head?: boolean }) {
  const [e, b] = [at(to[to.length - 1]), at(to[to.length - 2])];
  const turn = n((Math.atan2(e[1] - b[1], e[0] - b[0]) * 180) / Math.PI);
  return (
    <g className={`iso-wire iso-${look}`}>
      <path d={route(to)} {...(draw !== undefined && look === "live" ? { pathLength: 1, className: "iso-draw", style: later(draw) } : {})} />
      {head && (
        <g transform={`translate(${e[0]} ${e[1]}) rotate(${turn})`}>
          <path d="M-9 -4.5L1 0L-9 4.5Z" className={draw !== undefined ? "iso-pop iso-head" : "iso-head"} style={draw !== undefined ? later(draw + 0.45) : undefined} />
        </g>
      )}
    </g>
  );
}

/** A packet that runs along a wire: a round dash that slides, so it needs no script. */
export function Packet({ to, d = 0, on = "#f0b866", time = 1.6 }: { to: Pt[]; d?: number; on?: string; time?: number }) {
  const path = route(to);
  const style = { ...later(d), "--t": `${time}s` } as CSSProperties;
  return (
    <g fill="none" strokeLinecap="round">
      <path d={path} pathLength={1} className="iso-run" style={style} stroke={INK} strokeWidth="11.5" />
      <path d={path} pathLength={1} className="iso-run" style={style} stroke={on} strokeWidth="8" />
    </g>
  );
}

/** A flat outline on the floor: a place something will stand, or a zone. */
export function Zone({ at: p, w, d = w, className = "iso-zone" }: { at: Pt; w: number; d?: number; className?: string }) {
  return <path d={ring(corners(p, w, d, 0.45, p[2] ?? 0))} className={className} />;
}

/** A ring that spreads over the floor when something lands or lights up. */
export const Ripple = ({ at: p, w, d = w, wait = 0 }: { at: Pt; w: number; d?: number; wait?: number }) => (
  <g className="iso-ripple" style={later(wait)}>
    <Zone at={p} w={w} d={d} className="iso-ring" />
  </g>
);

/** Something that comes down from above and lands. */
export const Drop = ({ d = 0, children }: { d?: number; children: ReactNode }) => <g className="iso-drop" style={later(d)}>{children}</g>;
export const Pop = ({ d = 0, children }: { d?: number; children: ReactNode }) => <g className="iso-pop" style={later(d)}>{children}</g>;
/** Something that slides in along the floor from `from`, given as a step on the grid. */
export const Slide = ({ d = 0, from, time = 0.9, children }: { d?: number; from: Pt; time?: number; children: ReactNode }) => {
  const [x, y] = [at(from)[0] - OX, at(from)[1] - OY];
  return <g className="iso-slide" style={{ ...later(d), "--x": `${n(x)}px`, "--y": `${n(y)}px`, "--t": `${time}s` } as CSSProperties}>{children}</g>;
};
/** Something that walks to `to`, a step on the grid, and back while the job is open. */
export const Pace = ({ d = 0, to, time = 1.1, children }: { d?: number; to: Pt; time?: number; children: ReactNode }) => {
  const [x, y] = [at(to)[0] - OX, at(to)[1] - OY];
  return <g className="iso-pace" style={{ ...later(d), "--x": `${n(x)}px`, "--y": `${n(y)}px`, "--t": `${time}s` } as CSSProperties}>{children}</g>;
};
/** Something that bobs while the job is open. */
export const Bob = ({ d = 0, children }: { d?: number; children: ReactNode }) => <g className="iso-bob" style={later(d)}>{children}</g>;
/** A solid that grows out of the floor: it slides up behind the front edges of its own foot. */
export function Grow({ at: p, w, h, d = 0, children }: { at: Pt; w: number; h: number; d?: number; children: ReactNode }) {
  const id = useId();
  const [x, y] = at(p);
  const [hx, hy] = [n(w * COS * U + 2), n(w * 0.5 * U)];
  return (
    <g clipPath={`url(#${id})`}>
      <clipPath id={id}>
        <path d={`M${x - hx} ${y + 1}L${x} ${y + hy + 2}L${x + hx} ${y + 1}V-90H${x - hx}Z`} />
      </clipPath>
      <g className="iso-grow" style={{ ...later(d), "--y": `${n(h * U + hy * 2)}px` } as CSSProperties}>{children}</g>
    </g>
  );
}

/** A notebook label: white, an ink frame, standing on a teal block. (x, y) is its middle, in canvas px. */
export function Tag({ x, y, children, look = "plain" }: { x: number; y: number; children: string; look?: "plain" | "good" | "bad" }) {
  const w = n(children.length * 9.3 + 22 + (look === "plain" ? 0 : 20));
  const l = n(x - w / 2);
  return (
    <g className={`iso-tag iso-tag-${look}`}>
      <rect x={l + 2.5} y={y - 10.5} width={w} height="27" rx="13.5" className="iso-tag-back" />
      <rect x={l} y={y - 13.5} width={w} height="27" rx="13.5" className="iso-tag-front" />
      {look === "good" && <path d={`M${l + 13} ${y}l4 4.5l7.5 -9`} className="iso-tag-mark" />}
      {look === "bad" && <path d={`M${l + 14} ${y - 4.5}l9 9M${l + 23} ${y - 4.5}l-9 9`} className="iso-tag-mark" />}
      <text x={look === "plain" ? x : x + 10} y={y + 5} textAnchor="middle" textLength={n(children.length * 9.3)}>{children}</text>
    </g>
  );
}

/** Shown only once the job is done; its parts play as they appear. */
export const Win = ({ children }: { children: ReactNode }) => <g className="iso-win">{children}</g>;
/** Shown only until the job is done. */
export const Before = ({ children }: { children: ReactNode }) => <g className="iso-before">{children}</g>;

/** The room every scene stands in: a mist floor with grid paper that fades out at the edges. */
export function Stage({ children }: { children: ReactNode }) {
  // Ids of its own: a browser drops a paint whose definition sits in a hidden scene.
  const id = useId();
  return (
    <svg viewBox="0 0 400 260" className="iso block h-auto w-full font-mono" style={{ "--iso-shadow": `url(#${id}s)` } as CSSProperties}>
      <defs>
        <pattern id={`${id}g`} width={U} height={U} patternUnits="userSpaceOnUse" patternTransform={`matrix(${COS} .5 -${COS} .5 ${OX} ${OY})`}>
          <path d={`M0 0H${U}M0 0V${U}`} className="iso-grid" />
        </pattern>
        <radialGradient id={`${id}f`} cx=".5" cy=".52" r=".56">
          <stop offset=".35" className="iso-fade" stopOpacity="0" />
          <stop offset="1" className="iso-fade" />
        </radialGradient>
        <radialGradient id={`${id}s`}>
          <stop offset=".3" className="iso-shade" stopOpacity=".3" />
          <stop offset=".65" className="iso-shade" stopOpacity=".12" />
          <stop offset="1" className="iso-shade" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="260" fill={`url(#${id}g)`} />
      <rect width="400" height="260" fill={`url(#${id}f)`} />
      {children}
    </svg>
  );
}
