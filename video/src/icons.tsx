// VID-1: the video's own line-art set, drawn on a 64 x 64 grid with round strokes, so every illustration shares one
// hand. `draw` (0 to 1) traces the strokes in, which is how each icon arrives.
const PATHS: Record<string, string> = {
  doc: "M18 8h20l10 10v38H18z M38 8v10h10 M24 30h18 M24 38h18 M24 46h12",
  search: "M44 27a17 17 0 1 1-34 0a17 17 0 1 1 34 0 M39 39l15 15",
  chat: "M10 14h44v28H30l-12 10v-10h-8z M20 25h24 M20 32h16",
  model: "M18 18h28v28H18z M26 26h12v12H26z M24 10v8 M32 10v8 M40 10v8 M24 46v8 M32 46v8 M40 46v8 M10 24h8 M10 32h8 M10 40h8 M46 24h8 M46 32h8 M46 40h8",
  database: "M14 16c0-8 36-8 36 0s-36 8-36 0 M14 16v32c0 8 36 8 36 0V16 M14 32c0 8 36 8 36 0",
  user: "M44 22a12 12 0 1 1-24 0a12 12 0 1 1 24 0 M12 56c2-12 12-18 20-18s18 6 20 18",
  ticket: "M10 18h44v8a6 6 0 0 0 0 12v8H10v-8a6 6 0 0 0 0-12z M28 21v4 M28 30v4 M28 39v4",
  code: "M22 20L10 32l12 12 M42 20l12 12-12 12 M36 14l-8 36",
  chart: "M10 54h46 M16 54V36 M28 54V24 M40 54V30 M52 54V14",
  globe: "M54 32a22 22 0 1 1-44 0a22 22 0 1 1 44 0 M10 32h44 M32 10c-8 8-8 36 0 44 M32 10c8 8 8 36 0 44",
  warning: "M32 8L58 54H6z M32 26v12 M32 46v1",
  check: "M54 32a22 22 0 1 1-44 0a22 22 0 1 1 44 0 M22 32l7 7 13-14",
  scissors: "M24 20a7 7 0 1 1-14 0a7 7 0 1 1 14 0 M24 44a7 7 0 1 1-14 0a7 7 0 1 1 14 0 M22 24l32 24 M22 40l32-24",
  card: "M8 16h48v32H8z M8 26h48 M16 40h12",
  play: "M8 14h48v36H8z M28 24v16l13-8z",
  sparkle: "M32 8l5 15 15 5-15 5-5 15-5-15-15-5 15-5z",
  layers: "M32 10l24 12-24 12L8 22z M8 32l24 12 24-12 M8 42l24 12 24-12",
  mail: "M8 16h48v32H8z M8 16l24 18 24-18",
};

export function Icon({ name, size, color, draw = 1, stroke = 3 }: { name: string; size: number; color: string; draw?: number; stroke?: number }) {
  const parts = (PATHS[name] ?? PATHS.sparkle).split(" M").map((d, i) => (i ? `M${d}` : d));
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" style={{ overflow: "visible", flex: "none" }}>
      {parts.map((d, i) => {
        // Strokes trace in one after another.
        const local = Math.max(0, Math.min(1, draw * (parts.length * 0.6 + 1) - i * 0.6));
        return <path key={i} d={d} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - local} />;
      })}
    </svg>
  );
}
