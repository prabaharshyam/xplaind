// VID-1: how a video ends. The platform cut (shown inside a lesson) closes quietly and points down the page; the
// YouTube cut adds a spoken end card with what Xplaind offers (owner, 9 Dec: "in the YT videos, we will have a
// marketing CTA at the end where as in the platform videos, they're already inside the platform"). The right half of
// the YouTube card is kept calm for YouTube's own end-screen elements.
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile } from "remotion";
import { type ExplainerData, FPS } from "./data";
import { C, FONT, MONO, SANS } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ground = { background: C.bg, backgroundImage: `radial-gradient(circle, ${C.dot} 1.6px, transparent 2.2px)`, backgroundSize: "60px 60px" };
/** The logo with ".in" joined on in the logo's own letter shapes (owner, 10 Dec: xplaind.com is someone else). */
export const Wordmark = ({ height }: { height: number }) => <Img src={staticFile("wordmark-in.png")} style={{ height, width: (1283 / 154) * height, display: "block" }} />;

export type Variant = "platform" | "youtube";
export const PLATFORM_END = Math.round(3.5 * FPS);
export const youtubeEnd = (d: ExplainerData) => Math.ceil((d.cta.seconds + 3.5) * FPS);

export function PlatformEnd({ frame }: { frame: number }) {
  const p = spring({ frame, fps: FPS, config: { damping: 13 } });
  const q = spring({ frame: frame - 8, fps: FPS, config: { damping: 13 } });
  const arrow = Math.sin(frame / 7) * 8;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", ...ground }}>
      <div style={{ opacity: p, transform: `scale(${0.9 + 0.1 * p})` }}>
        <Wordmark height={64} />
      </div>
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 44, color: C.ink, marginTop: 48, opacity: q }}>Keep going: the full lesson and a quick check are just below.</div>
      <div style={{ fontFamily: MONO, fontSize: 56, color: C.teal, marginTop: 18, opacity: q, transform: `translateY(${arrow}px)` }}>↓</div>
    </AbsoluteFill>
  );
}

/**
 * VID-1 (owner, 10 Dec): the YouTube card sells the outcome: from any job into AI, a step-by-step roadmap, lessons and
 * videos, reviews and quizzes, a daily challenge, mock interviews. Something moves on screen from the first frame;
 * each part lands on the word the voice says it.
 */
const JOBS = ["Teacher", "Accountant", "Sales", "Support", "Designer", "Engineer"];
const TILES = [
  { at: "roadmap", title: "Step-by-step roadmap", sub: "for 10 AI roles" },
  { at: "lessons", title: "Lessons & videos", sub: "self-paced, easy to follow" },
  { at: "reviews", title: "Reviews & quizzes", sub: "so it sticks" },
  { at: "daily", title: "Daily challenge", sub: "practise every day" },
  { at: "mock", title: "Mock interviews", sub: "never fear the real one" },
];

function Tile({ i, f }: { i: number; f: number }) {
  // f: frames since this tile landed. Each tile keeps a small loop running so the screen never stands still.
  const t = TILES[i];
  const q = spring({ frame: f, fps: FPS, config: { damping: 12 } });
  const loop = (n: number) => ((f % n) + n) % n;
  const art = (() => {
    if (i === 0) {
      const lit = Math.floor(loop(75) / 15);
      return (
        <svg width={220} height={70}>
          <line x1={20} y1={35} x2={200} y2={35} stroke={C.line} strokeWidth={6} strokeLinecap="round" />
          {[0, 1, 2, 3, 4].map((k) => (
            <circle key={k} cx={20 + k * 45} cy={35} r={k <= lit ? 14 : 10} fill={k <= lit ? C.teal : "#fff"} stroke={C.teal} strokeWidth={4} />
          ))}
        </svg>
      );
    }
    if (i === 1) {
      const w = interpolate(loop(90), [0, 80], [0, 1], clamp);
      return (
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width={64} height={64}>
            <circle cx={32} cy={32} r={30} fill={C.teal} />
            <path d="M26 20 L46 32 L26 44 Z" fill="#fff" />
          </svg>
          <div style={{ width: 150, height: 12, borderRadius: 6, background: C.line }}>
            <div style={{ width: 150 * w, height: 12, borderRadius: 6, background: C.teal }} />
          </div>
        </div>
      );
    }
    if (i === 2) {
      const pick = loop(90) > 35;
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {["A", "B", "C"].map((o, k) => (
            <div key={o} style={{ width: 210, height: 20, borderRadius: 10, display: "flex", alignItems: "center", gap: 8, background: pick && k === 1 ? C.teal : C.line }}>
              <span style={{ fontFamily: MONO, fontSize: 14, color: pick && k === 1 ? "#fff" : C.soft, marginLeft: 8 }}>{pick && k === 1 ? "✓" : o}</span>
            </div>
          ))}
        </div>
      );
    }
    if (i === 3) {
      const n = Math.floor(loop(105) / 15) + 1;
      return (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {[1, 2, 3, 4, 5, 6, 7].map((d) => (
            <div key={d} style={{ width: 22, height: 40, borderRadius: 6, background: d <= n ? C.amber : C.line, transform: `scaleY(${d === n ? 1.15 : 1})` }} />
          ))}
          <span style={{ fontFamily: MONO, fontSize: 24, color: C.amber, marginLeft: 10 }}>Day {n}</span>
        </div>
      );
    }
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 6, height: 64 }}>
        {Array.from({ length: 14 }, (_, k) => (
          <div key={k} style={{ width: 9, borderRadius: 5, background: C.teal, height: 12 + Math.abs(Math.sin((f + k * 5) / 6)) * 46 }} />
        ))}
      </div>
    );
  })();
  return (
    <div style={{ width: 520, height: 290, borderRadius: 28, background: "#fff", border: `2px solid ${C.line}`, boxShadow: "0 18px 40px rgba(15,26,28,0.08)", padding: "28px 32px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between", opacity: Math.min(1, q * 1.5), transform: `translateY(${(1 - q) * 40}px) scale(${0.9 + 0.1 * q})` }}>
      <div style={{ height: 110, display: "flex", alignItems: "center", transform: "scale(1.35)", transformOrigin: "left center" }}>{art}</div>
      <div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, color: C.ink }}>{t.title}</div>
        <div style={{ fontFamily: SANS, fontSize: 24, color: C.soft, marginTop: 4 }}>{t.sub}</div>
      </div>
    </div>
  );
}

export function YoutubeEnd({ data, frame }: { data: ExplainerData; frame: number }) {
  const when = (word: string, fallback: number) => {
    const w = data.cta.words.find((x) => x.w.toLowerCase().replace(/[^a-z]/g, "") === word);
    return w ? Math.round(w.t * FPS) : fallback;
  };
  const tJobs = when("whatever", 90);
  const tTiles = when("roadmap", 160);
  const tStart = when("start", 700);
  const tileAt = TILES.map((t, k) => when(t.at, tTiles + k * 60));
  const sp = (f: number, damping = 12) => spring({ frame: f, fps: FPS, config: { damping } });

  // Phase 1: the worry, and every job flowing into AI.
  const fly = interpolate(frame - tJobs, [0, 24], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const p1 = 1 - interpolate(frame - tTiles, [0, 12], [0, 1], clamp);
  const head2 = sp(frame - tJobs);
  // Phase 3: the call to action.
  const cta = sp(frame - tStart, 11);
  const pulse = 1 + 0.035 * Math.sin(frame / 6);
  const tilesFade = 1 - 0.55 * cta;
  const spin = frame * 2.2;

  return (
    <AbsoluteFill style={ground}>
      {p1 > 0 && (
        <AbsoluteFill style={{ opacity: p1 }}>
          <div style={{ position: "absolute", left: 150, top: 150, width: 1000 }}>
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 76, lineHeight: 1.1, color: C.ink, letterSpacing: "-0.02em", opacity: sp(frame) * (1 - head2), transform: `translateY(${(1 - sp(frame)) * 24}px)` }}>Worried AI could replace your job?</div>
            <div style={{ position: "absolute", top: 0, fontFamily: FONT, fontWeight: 700, fontSize: 76, lineHeight: 1.1, color: C.teal, letterSpacing: "-0.02em", opacity: head2, transform: `translateY(${(1 - head2) * 24}px)` }}>From any job, into AI.</div>
            <div style={{ position: "absolute", top: 200, width: 760, fontFamily: SANS, fontWeight: 600, fontSize: 46, lineHeight: 1.3, color: C.ink, opacity: sp(frame - tJobs - 12), transform: `translateY(${(1 - sp(frame - tJobs - 12)) * 20}px)` }}>Keep what you know.<br />Add the AI skills that make you the one who uses it.</div>
          </div>
          <div style={{ position: "absolute", left: 1290, top: 380, width: 360, height: 360, transform: `scale(${sp(frame - 2) * (1 + 0.12 * fly)})` }}>
            <svg width={360} height={360} style={{ position: "absolute", transform: `rotate(${spin}deg)` }}>
              <circle cx={180} cy={180} r={170} fill="none" stroke={C.line} strokeWidth={3} strokeDasharray="10 14" />
              {[0, 120, 240].map((a) => (
                <circle key={a} cx={180 + 170 * Math.cos((a * Math.PI) / 180)} cy={180 + 170 * Math.sin((a * Math.PI) / 180)} r={12} fill={C.teal} />
              ))}
            </svg>
            <div style={{ position: "absolute", left: 60, top: 60, width: 240, height: 240, borderRadius: "50%", background: C.teal, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT, fontWeight: 700, fontSize: 96, color: "#fff", transform: `scale(${1 + 0.04 * Math.sin(frame / 8)})` }}>AI</div>
          </div>
          {JOBS.map((j, k) => {
            // Each job pops in, then flies to a slot on a ring around "AI" and keeps orbiting there.
            const q = sp(frame - 4 - k * 5);
            const cx0 = 270 + (k % 3) * 300;
            const cy0 = 560 + Math.floor(k / 3) * 130 + Math.sin((frame + k * 9) / 14) * 6;
            const a = ((k * 60 + frame * 0.6) * Math.PI) / 180;
            const cx = cx0 + (1470 + 300 * Math.cos(a) - cx0) * fly;
            const cy = cy0 + (560 + 250 * Math.sin(a) - cy0) * fly;
            return (
              <div key={j} style={{ position: "absolute", left: cx, top: cy, whiteSpace: "nowrap", padding: "18px 34px", borderRadius: 999, background: "#fff", border: `2px solid ${fly > 0.5 ? C.teal : C.line}`, fontFamily: SANS, fontWeight: 600, fontSize: 36, color: C.ink, opacity: q, transform: `translate(-50%, -50%) scale(${(0.7 + 0.3 * q) * (1 - 0.25 * fly)})` }}>
                {j}
              </div>
            );
          })}
        </AbsoluteFill>
      )}

      {frame >= tTiles - 2 && (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 150, top: 140, display: "flex", alignItems: "center", gap: 40, opacity: sp(frame - tTiles) }}>
            <Wordmark height={52} />
            <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 52, color: C.ink, letterSpacing: "-0.02em" }}>Your way into AI</div>
          </div>
          <div style={{ position: "absolute", left: 150, top: 300, width: 1620, display: "flex", flexWrap: "wrap", gap: 30, opacity: tilesFade }}>
            {TILES.map((t, k) => (frame >= tileAt[k] ? <Tile key={t.at} i={k} f={frame - tileAt[k]} /> : <div key={t.at} style={{ width: 520, height: 290 }} />))}
          </div>
          {frame >= tStart && (
            <div style={{ position: "absolute", left: 150 + 2 * 550, top: 300 + 320, width: 520, height: 290, display: "flex", alignItems: "center", justifyContent: "center", opacity: cta, transform: `scale(${(0.85 + 0.15 * cta) * pulse})` }}>
              <div style={{ whiteSpace: "nowrap", padding: "30px 40px", borderRadius: 999, background: C.teal, color: "#fff", fontFamily: MONO, fontSize: 38, boxShadow: "0 18px 50px rgba(14,124,116,0.35)" }}>Start free · xplaind.in</div>
            </div>
          )}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
}
