// VS-4: word error rate, for the accent test of speech-to-text. Pure, for tests.

/** Lower case, numbers and words only, so punctuation and case do not count as errors. */
export const words = (s: string): string[] =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9' ]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);

/** (substitutions + deletions + insertions) / words in the reference, 0 to 1 or more. */
export function wer(reference: string, heard: string): number {
  const r = words(reference);
  const h = words(heard);
  if (r.length === 0) return h.length ? 1 : 0;
  let prev = Array.from({ length: h.length + 1 }, (_, j) => j);
  for (let i = 1; i <= r.length; i++) {
    const cur = [i];
    for (let j = 1; j <= h.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (r[i - 1] === h[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[h.length] / r.length;
}
