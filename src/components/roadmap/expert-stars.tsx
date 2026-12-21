"use client";

// EX-4: the stars this device has won, beside each drill and lab and for the whole expert track.
import { Stars } from "@/components/practice/prose";
import { useStars } from "@/lib/browser/practice-stars";
import { starKey, starTotal, type PracticeKind } from "@/lib/practice/stars";

export function PieceStars({ kind, id }: { kind: PracticeKind; id: string }) {
  const won = useStars().best[starKey(kind, id)] ?? 0;
  return <Stars won={won} />;
}

export function TrackStars({ pieces }: { pieces: { kind: PracticeKind; id: string }[] }) {
  const { won, of } = starTotal(useStars(), pieces);
  return (
    <span className="font-mono text-xs text-zinc-600 tabular-nums lowercase dark:text-zinc-400">
      {won} of {of} stars
    </span>
  );
}
