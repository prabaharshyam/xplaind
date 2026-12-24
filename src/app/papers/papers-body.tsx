import { getLevel } from "@/lib/content";
import { levelWords } from "@/lib/levels";
import { getLibrary } from "@/lib/content/papers";
import { THEMES } from "@/lib/themes";
import { DownloadLink } from "./download-link";
import { Callout } from "@/components/app";

export function papersData() {
  const items = getLibrary();
  const books = items.filter((i) => i.kind === "book").sort((a, b) => a.title.localeCompare(b.title));
  const papers = items.filter((i) => i.kind === "paper");
  return { books, papers };
}

/** LB-1, LB-2: landmark papers and free books, grouped by topic. LY-5: the Papers page and the Library's tab share it. */
export function PapersBody() {
  const { books, papers } = papersData();
  const groups = THEMES.map((t) => ({ theme: t, items: papers.filter((p) => p.theme === t.id).sort((a, b) => a.year - b.year) })).filter((g) => g.items.length);
  const sections = [...groups.map((g) => ({ id: g.theme.id, label: `Papers: ${g.theme.label}`, items: g.items })), { id: "free-books", label: "Free books", items: books }];
  return (
    <>
        {/* UX-33 (batch 5): a callout, compact section links with counts, and each section as one list. */}
        <Callout>Links go only to author or publisher copies. New? Start with Attention Is All You Need.</Callout>
        <nav aria-label="Library sections" className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pt-1 pb-1 no-scrollbar max-md:[mask-image:linear-gradient(to_right,black_calc(100%-24px),transparent)] md:mx-0 md:flex-wrap md:px-0">
          {sections.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium ring-1 ring-zinc-900/[0.08] transition-colors hover:bg-zinc-50 dark:bg-zinc-900 dark:ring-white/10 dark:hover:bg-white/5">
              {s.label}
              <span className="text-zinc-600 tabular-nums dark:text-zinc-400">{s.items.length}</span>
            </a>
          ))}
        </nav>
        {sections.map((s) => (
          <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="mt-10 scroll-mt-24">
            <h2 id={`${s.id}-h`} className="text-xl font-semibold tracking-tight">
              {s.label}
            </h2>
            <ul className="mt-4 divide-y divide-zinc-100 overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-900/10 dark:divide-white/10 dark:bg-zinc-900 dark:ring-white/10">
              {s.items.map((i) => (
                <li key={i.id} className="px-4 py-4 md:px-5">
                  <h3 className="leading-snug font-semibold">{i.title}</h3>
                  <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">
                    {i.authors} · {i.year} · {levelWords(i.level)}: {getLevel(i.level)?.name}
                  </p>
                  <p className="mt-1.5 text-card leading-6 text-zinc-700 dark:text-zinc-300">{i.why}</p>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <DownloadLink url={i.url} title={i.title} kind={i.kind} />
                    <span className="text-xs text-zinc-600 dark:text-zinc-400">Hosted by {i.hosted_by}</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
    </>
  );
}
