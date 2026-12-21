// AQ-1: Zarina, the AI interviewer, drawn as a lit glass sphere ("Aurora glass", the owner's pick on
// 19 Dec): teal and brass light drifts slowly inside a dark teal sphere, with a soft glow behind it.
// The orb has no letter, face or emoji, and is always aria-hidden: the name and the status line
// next to it carry the meaning. Every animation sits behind motion-safe:, so with reduced motion
// the orb is still and each state reads from its status word alone.
import type { CSSProperties } from "react";

export type ZarinaSize = "sm" | "md" | "lg" | "xl";
export type ZarinaState = "idle" | "speaking" | "listening" | "thinking";

const SIZE: Record<ZarinaSize, string> = {
  sm: "size-8",
  md: "size-12",
  lg: "size-24",
  xl: "size-32 md:size-40",
};

// Blur grows with the orb so the light inside looks the same at every size.
const SOFT: Record<ZarinaSize, { light: string; spec: string }> = {
  sm: { light: "blur-[3px]", spec: "blur-[1px]" },
  md: { light: "blur-[5px]", spec: "blur-[2px]" },
  lg: { light: "blur-[10px]", spec: "blur-[4px]" },
  xl: { light: "blur-[16px]", spec: "blur-[6px]" },
};

const FILL =
  "bg-[radial-gradient(circle_at_42%_36%,var(--color-brand-600)_0%,var(--color-brand-800)_55%,var(--color-brand-950)_100%)]";
const SHADOW = "shadow-[0_24px_48px_-20px_color-mix(in_oklab,var(--color-brand-950)_60%,transparent)]";
const RING = "pointer-events-none absolute inset-0 rounded-full border border-brand-200/40";
// How fast the light turns inside: slow at rest, quicker while she speaks.
const DRIFT: Record<ZarinaState, string> = {
  idle: "motion-safe:animate-[xp-aurora_18s_linear_infinite]",
  listening: "motion-safe:animate-[xp-aurora_14s_linear_infinite]",
  thinking: "motion-safe:animate-[xp-aurora_9s_linear_infinite]",
  speaking: "motion-safe:animate-[xp-aurora_5s_linear_infinite]",
};

// The light's edges flow like liquid; quicker and wider while she speaks.
const LIQUID: Record<ZarinaState, string> = {
  idle: "motion-safe:animate-[xp-liquid_9s_ease-in-out_infinite]",
  listening: "motion-safe:animate-[xp-liquid_7s_ease-in-out_infinite]",
  thinking: "motion-safe:animate-[xp-liquid_5s_ease-in-out_infinite]",
  speaking: "motion-safe:animate-[xp-liquid_2.4s_ease-in-out_infinite]",
};

export function ZarinaOrb({
  size = "md",
  state = "idle",
  level,
  liveLevel = false,
}: {
  size?: ZarinaSize;
  state?: ZarinaState;
  /** The microphone's loudness, 0 to 1, while listening. Without it the listening ring pulses. */
  level?: number;
  /** Read the level from an inherited --xp-level instead (the call screen writes it about every frame). */
  liveLevel?: boolean;
}) {
  const big = size === "lg" || size === "xl";
  const soft = SOFT[size];
  const listenLevel = typeof level === "number" && Number.isFinite(level) ? Math.max(0, Math.min(1, level)) : null;
  return (
    <span
      aria-hidden="true"
      data-zarina-state={state}
      className={`relative inline-grid shrink-0 place-items-center ${SIZE[size]}`}
      style={listenLevel === null ? undefined : ({ "--xp-level": listenLevel } as CSSProperties)}
    >
      {big && (
        <>
          <span className={`pointer-events-none absolute -inset-[45%] rounded-full bg-brand-500/30 blur-[48px] ${state === "speaking" ? "motion-safe:animate-[xp-talk-glow_1.7s_ease-in-out_infinite]" : "motion-safe:animate-[xp-orb-breathe_6s_ease-in-out_infinite]"}`} />
          <span className="pointer-events-none absolute inset-[5%] translate-x-[30%] translate-y-[25%] rounded-full bg-brass-300/15 blur-[40px]" />
        </>
      )}
      {state === "speaking" &&
        ["", "motion-safe:[animation-delay:0.45s]", "motion-safe:[animation-delay:0.9s]"].map((delay, i) => (
          <span key={i} className={`${RING} hidden motion-safe:block motion-safe:animate-[xp-orb-ring_1.4s_ease-out_infinite] ${delay}`} />
        ))}
      {state === "listening" && (
        <span
          className={`${RING} hidden motion-safe:block ${
            listenLevel === null && !liveLevel
              ? "motion-safe:animate-[xp-orb-pulse_0.9s_ease-in-out_infinite]"
              : "motion-safe:scale-[calc(1+var(--xp-level)*0.3)] motion-safe:transition-transform motion-safe:duration-[80ms] motion-safe:ease-linear"
          }`}
        />
      )}
      {state === "thinking" && (
        <svg viewBox="0 0 100 100" className="pointer-events-none absolute -inset-[10%] size-[120%] text-brand-200 motion-safe:animate-[spin_1.6s_linear_infinite]">
          <circle cx="50" cy="50" r="48" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" pathLength={100} strokeDasharray="75 25" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
      <span
        className={`xp-orb-clip relative block size-full overflow-hidden rounded-full ring-1 ring-inset ring-white/15 ${FILL} ${big ? SHADOW : ""} ${
          state === "idle" ? "motion-safe:animate-[xp-orb-breathe_4s_ease-in-out_infinite]" : state === "speaking" ? "motion-safe:animate-[xp-talk-bright_1.7s_ease-in-out_infinite]" : ""
        }`}
      >
        {/* The light inside: teal low on the left, brass on the right, a pale glow at the bottom. It turns slowly. */}
        <span className={`absolute inset-0 ${DRIFT[state]}`}>
          <span className={`absolute top-[48%] left-[-12%] h-[48%] w-[104%] -rotate-[18deg] rounded-[50%] bg-brand-300/85 ${LIQUID[state]} ${soft.light}`} />
          <span className={`absolute top-[12%] left-[58%] h-[64%] w-[44%] rounded-[50%] bg-brass-300/55 ${LIQUID[state]} motion-safe:[animation-delay:-1.3s] ${soft.light}`} />
          <span className={`absolute top-[86%] left-[6%] h-[38%] w-[88%] rounded-[50%] bg-brand-200/45 ${soft.light}`} />
        </span>
        {/* While she speaks, a lit core swells and settles in an uneven, voice-like rhythm. */}
        {state === "speaking" && (
          <>
            <span className="absolute top-[22%] left-[18%] hidden h-[62%] w-[64%] rounded-full bg-[radial-gradient(circle,var(--color-brand-50)_0%,var(--color-brand-200)_35%,transparent_70%)] opacity-0 mix-blend-screen motion-safe:block motion-safe:animate-[xp-talk_1.7s_ease-in-out_infinite]" />
            <span className="absolute top-[30%] left-[48%] hidden h-[40%] w-[40%] rounded-full bg-[radial-gradient(circle,var(--color-brass-100)_0%,var(--color-brass-300)_40%,transparent_70%)] opacity-0 mix-blend-screen motion-safe:block motion-safe:animate-[xp-talk_1.3s_ease-in-out_-0.4s_infinite]" />
          </>
        )}
        {/* The window reflection stays put while the light moves. */}
        <span className={`absolute top-[16%] left-[12%] h-[15%] w-[36%] -rotate-[32deg] rounded-[50%] bg-white/40 ${soft.spec}`} />
      </span>
    </span>
  );
}

export const ZARINA_STATUS: Record<ZarinaState, string> = {
  speaking: "Speaking",
  listening: "Listening",
  thinking: "Thinking",
  idle: "Ready",
};

// The name beside a small orb. On the dark call screen pass tone="dark"; pass live to announce
// status changes to screen readers.
export function ZarinaPlate({
  size = "md",
  status,
  state = "idle",
  tone = "light",
  live = false,
}: {
  size?: "sm" | "md";
  status?: string;
  state?: ZarinaState;
  tone?: "light" | "dark";
  live?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <ZarinaOrb size={size} state={state} />
      <div className="min-w-0">
        <p className={`font-display font-bold leading-tight ${size === "sm" ? "text-base" : "text-lg"}`}>Zarina</p>
        {status && (
          <p
            aria-live={live ? "polite" : undefined}
            className={`text-sm ${tone === "dark" ? "text-white/75" : "text-zinc-600 dark:text-zinc-400"}`}
          >
            {status}
          </p>
        )}
      </div>
    </div>
  );
}

// Satori (next/og) can't read CSS variables or blur, so share images draw the orb with literal colours
// from globals.css (brand-200, brand-300, brand-600, brand-800, brand-950 and brass-300) as layered gradients.
export function zarinaOrbStyle(size: number): CSSProperties {
  return {
    width: size,
    height: size,
    borderRadius: size / 2,
    display: "flex",
    backgroundImage: [
      "radial-gradient(circle at 32% 24%, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0) 13%)",
      "radial-gradient(circle at 74% 42%, rgba(217,178,106,0.6) 0%, rgba(217,178,106,0) 30%)",
      "radial-gradient(circle at 36% 74%, rgba(127,209,199,0.95) 0%, rgba(127,209,199,0) 42%)",
      "radial-gradient(circle at 50% 100%, rgba(181,216,211,0.5) 0%, rgba(181,216,211,0) 30%)",
      "radial-gradient(circle at 42% 36%, #1b7a72 0%, #0c3f44 55%, #061f22 100%)",
    ].join(", "),
    boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.16), 0 0 80px 10px rgba(42,148,136,0.35)",
  };
}
