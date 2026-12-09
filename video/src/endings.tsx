// VID-1: how a video ends. The platform cut (shown inside a lesson) closes quietly and points down the page; the
// YouTube cut adds a spoken end card with what Xplaind offers (owner, 9 Dec: "in the YT videos, we will have a
// marketing CTA at the end where as in the platform videos, they're already inside the platform"). The right half of
// the YouTube card is kept calm for YouTube's own end-screen elements.
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile } from "remotion";
import { type ExplainerData, FPS } from "./data";
import { C, FONT, MONO, SANS } from "./theme";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ground = { background: C.bg, backgroundImage: `radial-gradient(circle, ${C.dot} 1.6px, transparent 2.2px)`, backgroundSize: "60px 60px" };
export const Wordmark = ({ height }: { height: number }) => <Img src={staticFile("wordmark.png")} style={{ height, width: (1008 / 159) * height, display: "block" }} />;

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

/** What the CTA says, as rows that tick in as the voice reaches them (first word of each in the narration). */
const ROWS = [
  { at: "roadmaps", text: "Roadmaps for 10 AI roles" },
  { at: "over", text: "200+ short lessons with hands-on labs" },
  { at: "realistic", text: "Realistic AI mock interviews" },
];

export function YoutubeEnd({ data, frame }: { data: ExplainerData; frame: number }) {
  const p = spring({ frame, fps: FPS, config: { damping: 13 } });
  const when = (word: string) => {
    const w = data.cta.words.find((x) => x.w.toLowerCase().replace(/[^a-z]/g, "") === word);
    return Math.round((w?.t ?? 0) * FPS) + 6;
  };
  const urlAt = when("start");
  const u = spring({ frame: frame - urlAt, fps: FPS, config: { damping: 11 } });
  const pulse = 1 + Math.max(0, Math.sin((frame - urlAt) / 8)) * 0.03 * (frame > urlAt + 20 ? 1 : 0);
  return (
    <AbsoluteFill style={ground}>
      <div style={{ position: "absolute", left: 150, top: 170, width: 900 }}>
        <div style={{ opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
          <Wordmark height={46} />
        </div>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 66, lineHeight: 1.12, color: C.ink, marginTop: 44, letterSpacing: "-0.02em", opacity: p }}>Learn AI, step by step. Free to start.</div>
        <div style={{ marginTop: 48, display: "flex", flexDirection: "column", gap: 26 }}>
          {ROWS.map((r) => {
            const q = spring({ frame: frame - when(r.at), fps: FPS, config: { damping: 12 } });
            const tick = interpolate(frame - when(r.at), [6, 18], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
            return (
              <div key={r.at} style={{ display: "flex", alignItems: "center", gap: 22, opacity: Math.min(1, q * 1.4), transform: `translateX(${(1 - q) * -40}px)` }}>
                <svg width={44} height={44}>
                  <circle cx={22} cy={22} r={20} fill={C.teal} />
                  <path d="M 13 23 L 19 29 L 31 16" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={30} strokeDashoffset={30 * (1 - tick)} />
                </svg>
                <span style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, color: C.ink }}>{r.text}</span>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 60, display: "inline-flex", alignItems: "center", gap: 18, padding: "22px 40px", borderRadius: 999, background: C.teal, color: "#fff", fontFamily: MONO, fontSize: 44, opacity: u, transform: `scale(${(0.8 + 0.2 * u) * pulse})`, transformOrigin: "left center" }}>
          Start free · xplaind.in
        </div>
      </div>
    </AbsoluteFill>
  );
}
