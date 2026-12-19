// AQ-1: the interview score as a ring, shared by the report and the public score card.

/** AQ-1: the score as a 160 px ring: zinc track, a brass arc with a darker brass end, the number in the middle. */
export function ScoreRing({ score }: { score: number }) {
  const r = 75;
  const turn = 2 * Math.PI * r;
  const s = Math.max(0, Math.min(100, score));
  const angle = (s / 100) * 2 * Math.PI - Math.PI / 2;
  return (
    <div role="meter" aria-label="Interview score" aria-valuemin={0} aria-valuemax={100} aria-valuenow={score} className="relative grid size-40 shrink-0 place-items-center">
      <svg viewBox="0 0 160 160" className="absolute inset-0 size-full" aria-hidden="true">
        <circle cx="80" cy="80" r={r} fill="none" strokeWidth="10" className="stroke-zinc-200 dark:stroke-zinc-800" />
        {s > 0 && (
          <>
            <circle
              cx="80"
              cy="80"
              r={r}
              fill="none"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${(s / 100) * turn} ${turn}`}
              transform="rotate(-90 80 80)"
              className="stroke-brass-300"
            />
            <circle cx={80 + r * Math.cos(angle)} cy={80 + r * Math.sin(angle)} r="5" className="fill-brass-500" />
          </>
        )}
      </svg>
      <p className="relative flex items-baseline gap-1">
        <span className="font-display text-[3.5rem] leading-none font-extrabold tabular-nums">{score}</span>
        <span className="text-base text-zinc-500 dark:text-zinc-400">/ 100</span>
      </p>
    </div>
  );
}

