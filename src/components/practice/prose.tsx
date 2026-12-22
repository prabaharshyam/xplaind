// EX-2, EX-3: the small Markdown a practice file uses (paragraphs, "- " lists, **bold** and `code`), drawn
// as React elements. Content files are ours and validated, and nothing is set as raw HTML.
import type { ReactNode } from "react";

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : part.startsWith("`") && part.endsWith("`") ? (
      <code key={i} className="rounded bg-zinc-100 px-1 font-mono text-[0.9em] dark:bg-white/10">
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    ),
  );
}

export function Prose({ text, className = "" }: { text: string; className?: string }) {
  // A list may follow its lead-in line without a blank line between them, as in every practice file.
  const blocks = text.trim().replace(/^(?!- )(.+)\n(?=- )/gm, "$1\n\n").split(/\n\s*\n/);
  return (
    <div className={`flex flex-col gap-3 leading-7 ${className}`}>
      {blocks.map((b, i) => {
        const lines = b.split("\n");
        if (lines.every((l) => l.startsWith("- ")))
          return (
            <ul key={i} className="flex list-disc flex-col gap-1.5 pl-5">
              {lines.map((l, j) => (
                <li key={j}>{inline(l.slice(2))}</li>
              ))}
            </ul>
          );
        return <p key={i}>{inline(b.replace(/\n/g, " "))}</p>;
      })}
    </div>
  );
}

/** One to three stars, as text for screen readers and filled or hollow marks on screen. */
export function Stars({ won, of = 3 }: { won: number; of?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${won} of ${of} stars`}>
      {Array.from({ length: of }, (_, i) => (
        <span key={i} aria-hidden="true" className={i < won ? "text-brass-600 dark:text-brass-300" : "text-zinc-300 dark:text-zinc-600"}>
          ★
        </span>
      ))}
    </span>
  );
}
