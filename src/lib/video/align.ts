// VID-1: line up an explainer's script words with the times a speech-to-text pass heard them, so captions highlight
// the word being spoken and each animation cue ("at": a phrase from the narration) starts on that phrase.
// Pure: no file, network or UI imports.

/** Lower case, letters and digits only; "Here's" -> "heres", "UPI," -> "upi". */
export const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, "");

/** The script's words, as written (punctuation kept for the captions). */
export const scriptWords = (say: string) => say.split(/\s+/).filter((w) => norm(w));

export type Heard = { word: string; start: number; end: number };

/**
 * The start time of every script word. Words are matched in order (a longest-common-subsequence over normalised
 * words); a word the transcript spelled differently ("0.98" for "nought point nine eight") gets a time spread
 * evenly between its matched neighbours.
 */
export function alignWords(say: string, heard: Heard[], seconds: number): number[] {
  const a = scriptWords(say).map(norm);
  const b = heard.map((h) => norm(h.word));
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const t: (number | null)[] = new Array(n).fill(null);
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (a[i] === b[j]) t[i++] = heard[j++].start;
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  // Fill the gaps linearly between known times (0 and the clip's end as the outer bounds).
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    if (t[i] !== null) {
      out.push(t[i] as number);
      continue;
    }
    let k = i;
    while (k < n && t[k] === null) k++;
    const lo = i ? out[i - 1] : 0;
    const hi = k < n ? (t[k] as number) : seconds;
    for (let g = i; g < k; g++) out.push(lo + ((hi - lo) * (g - i + 1)) / (k - i + 1));
    i = k - 1;
  }
  return out;
}

/**
 * Where each cue phrase starts, as a word index, searching forward from the previous cue. Returns -1 for a phrase
 * that is not in the narration after the previous cue (the content check reports it).
 */
export function cueIndexes(say: string, cues: string[]): number[] {
  const words = scriptWords(say).map(norm);
  let from = 0;
  return cues.map((cue) => {
    const want = scriptWords(cue).map(norm);
    for (let i = from; i + want.length <= words.length; i++) {
      if (want.every((w, k) => words[i + k] === w)) {
        from = i;
        return i;
      }
    }
    return -1;
  });
}

const NUMBER_WORDS = new Set(
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion point percent nought".split(" "),
);

/**
 * Did the narration reach the end of its text? The voice model sometimes stops before a short closing sentence.
 * Matches the script against what was heard (in order, as alignWords does), then looks at the script words after
 * the last one heard: two or more real words left over (longer than three letters, not numbers, which the
 * transcript writes as digits) means a sentence was skipped. One odd word, such as a brand name the transcript
 * spells differently, is not. False means re-record.
 */
export function endWasSpoken(say: string, heard: Heard[]): boolean {
  const a = scriptWords(say).map(norm);
  const b = heard.map((h) => norm(h.word));
  const n = a.length;
  const m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Int32Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  let last = -1;
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (a[i] === b[j]) {
      last = i;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }
  const left = a.slice(last + 1).filter((w) => w.length > 3 && !NUMBER_WORDS.has(w) && !/\d/.test(w));
  return left.length < 2;
}
