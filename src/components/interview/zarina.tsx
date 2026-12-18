// AQ-1: Zarina, the AI interviewer, drawn as a calm teal orb instead of a letter in a circle.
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

const FILL =
  "bg-[radial-gradient(circle_at_35%_30%,var(--color-brand-300)_0%,var(--color-brand-500)_45%,var(--color-brand-800)_100%)]";
const SHADOW = "shadow-[0_20px_40px_-16px_color-mix(in_oklab,var(--color-brand-950)_45%,transparent)]";
const RING = "pointer-events-none absolute inset-0 rounded-full border-2 border-brand-300/45";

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
  const listenLevel = typeof level === "number" && Number.isFinite(level) ? Math.max(0, Math.min(1, level)) : null;
  return (
    <span
      aria-hidden="true"
      data-zarina-state={state}
      className={`relative inline-grid shrink-0 place-items-center ${SIZE[size]}`}
      style={listenLevel === null ? undefined : ({ "--xp-level": listenLevel } as CSSProperties)}
    >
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
        className={`relative block size-full overflow-hidden rounded-full ring-1 ring-inset ring-white/25 ${FILL} ${big ? SHADOW : ""} ${
          state === "idle" ? "motion-safe:animate-[xp-orb-breathe_4s_ease-in-out_infinite]" : ""
        }`}
      >
        <span className={`absolute left-[14%] top-[12%] h-[25%] w-[40%] rounded-full bg-white/35 ${big ? "blur-[6px]" : "blur-[2px]"}`} />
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

// Satori (next/og) can't read CSS variables, so share images draw the orb with literal colours:
// brand-300, brand-500 and brand-800 from globals.css.
export function zarinaOrbStyle(size: number): CSSProperties {
  return {
    width: size,
    height: size,
    borderRadius: size / 2,
    display: "flex",
    backgroundImage: "radial-gradient(circle at 35% 30%, #7fd1c7 0%, #2a9488 45%, #0c3f44 100%)",
    boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.25), 0 20px 40px -16px rgba(6,31,34,0.45)",
  };
}
