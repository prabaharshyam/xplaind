"use client";
// XP-1: an honest estimate of how text splits into tokens, and why Hindi and Tamil need more of them than English.
import { useState } from "react";
import { Lab, Readout } from "./kit";

/** About 150 frequent English words that a real tokenizer keeps whole. */
const COMMON = new Set(
  (
    "the be to of and a in that have i it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us is are was were been has had did said please send last month next week today thank thanks yes help need here where why very much more many each tell ask find feel try leave call let put mean keep may should still own long great little old big high small large same able"
  ).split(" "),
);

const LATIN = /^[A-Za-z]+$/;
const INDIC = /[ऀ-ॿ஀-௿]/;

function graphemes(word: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(word), (s) => s.segment);
  }
  return Array.from(word);
}

function chunk(text: string, size: number): string[] {
  const out: string[] = [];
  for (let i = 0; i < text.length; i += size) out.push(text.slice(i, i + size));
  return out;
}

/** Group grapheme clusters 1 to 2 per token: two simple letters share a token, a heavy cluster stands alone. */
function groupClusters(clusters: string[]): string[] {
  const out: string[] = [];
  let open = false;
  for (const c of clusters) {
    const simple = Array.from(c).length <= 2;
    if (open && simple) {
      out[out.length - 1] += c;
      open = false;
    } else {
      out.push(c);
      open = simple;
    }
  }
  return out;
}

/**
 * An estimating splitter, not a real tokenizer. A leading space stays attached to the next piece.
 * Joining the pieces gives back the text (trailing spaces aside).
 */
export function estimateTokens(text: string): string[] {
  const pieces = text.match(/\s*[\p{L}\p{M}\p{N}]+|\s*[^\s\p{L}\p{M}\p{N}]/gu) ?? [];
  return pieces.flatMap((piece) => {
    const lead = piece.match(/^\s*/)![0];
    const core = piece.slice(lead.length);
    let parts: string[];
    if (LATIN.test(core) && COMMON.has(core.toLowerCase())) parts = [core];
    else if (INDIC.test(core)) parts = groupClusters(graphemes(core));
    else parts = chunk(core, 4);
    parts[0] = lead + parts[0];
    return parts;
  });
}

const PRESETS = [
  { value: "en", label: "English", text: "Please send me the invoice for last month." },
  { value: "hi", label: "Hindi", text: "कृपया मुझे पिछले महीने का बिल भेज दीजिए।" },
  { value: "ta", label: "Tamil", text: "தயவுசெய்து கடந்த மாதத்துக்கான பில்லை எனக்கு அனுப்புங்கள்." },
] as const;

const CHIP = ["bg-brand-100 text-brand-950 dark:bg-brand-900 dark:text-brand-50", "bg-amber-100 text-amber-950 dark:bg-amber-900/60 dark:text-amber-50"];
const show = (t: string) => t.replace(/^\s+/, "·");
const chars = (t: string) => Array.from(t).length;

export default function Tokens() {
  const [text, setText] = useState<string>(PRESETS[0].text);
  const tokens = estimateTokens(text);
  const count = tokens.length;
  const n = chars(text);

  return (
    <Lab
      controls={
        <>
          <div>
            <label htmlFor="xp-tokens-text" className="text-sm font-medium">
              Your text
            </label>
            <textarea
              id="xp-tokens-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              className="mt-1 w-full rounded-2xl border border-zinc-300 bg-white p-3 text-base focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-700 dark:bg-zinc-900"
            />
          </div>
          <fieldset>
            <legend className="text-sm font-medium">Try the same sentence in</legend>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  aria-pressed={text === p.text}
                  onClick={() => setText(p.text)}
                  className="min-h-11 rounded-full border border-zinc-200 bg-white px-3.5 text-sm font-medium hover:border-brand-700 aria-pressed:border-brand-800 aria-pressed:bg-brand-800 aria-pressed:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-700 dark:bg-zinc-900 dark:aria-pressed:border-brand-300 dark:aria-pressed:bg-brand-300 dark:aria-pressed:text-brand-950"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="grid grid-cols-3 gap-2">
            <Readout label="Tokens" value={String(count)} />
            <Readout label="Characters" value={String(n)} />
            <Readout label="Chars per token" value={count ? (n / count).toFixed(1) : "0"} />
          </div>
        </>
      }
    >
      <p className="text-sm font-medium">The pieces a model reads</p>
      <ul className="mt-2 flex flex-wrap gap-1" aria-label={`${count} estimated tokens`}>
        {tokens.map((t, i) => (
          <li key={i} className={`rounded-sm px-1.5 py-0.5 font-mono text-base whitespace-pre ${CHIP[i % 2]}`}>
            {show(t)}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">A dot (·) marks a space that belongs to the start of the next token.</p>

      <table className="mt-6 w-full text-left text-sm">
        <caption className="text-left text-sm font-medium">Same sentence, three languages</caption>
        <thead>
          <tr className="text-xs text-zinc-600 dark:text-zinc-400">
            <th scope="col" className="py-1.5 font-normal">Language</th>
            <th scope="col" className="py-1.5 text-right font-normal">Characters</th>
            <th scope="col" className="py-1.5 text-right font-normal">Tokens</th>
          </tr>
        </thead>
        <tbody>
          {PRESETS.map((p) => (
            <tr key={p.value} className="border-t border-zinc-200 dark:border-zinc-800">
              <th scope="row" className="py-1.5 font-medium">{p.label}</th>
              <td className="py-1.5 text-right tabular-nums">{chars(p.text)}</td>
              <td className="py-1.5 text-right font-semibold tabular-nums">{estimateTokens(p.text).length}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-xs text-zinc-600 dark:text-zinc-400">
        An estimate to show the idea. Real tokenizers (each model has its own) split differently, but the pattern holds: Indian scripts usually need more tokens than English for the same sentence.
      </p>
    </Lab>
  );
}
