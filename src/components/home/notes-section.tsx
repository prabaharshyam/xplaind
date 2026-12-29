import Link from "next/link";
import { MiniNotes } from "@/components/home/showcase";
import { NbSection } from "@/components/notebook";
import { ProductFrame } from "@/components/product-frame";
import { arrowLink } from "@/components/ui";
import { toolTone } from "@/lib/nav";

/**
 * CR-1 (2026-12-29, owner: "Study From My Notes ... must explain ... how the feature improves the learning experience"):
 * the notes tool on the home page, by what it changes for a learner. No number and no figure caption, so the notebook's
 * 01 to 06 and its figures stay as they are. The picture and the longer words start at 768 px, so the
 * phone page stays short (home.spec: under 10.5 screens at 360 px).
 */
export function NotesSection() {
  return (
    <NbSection id="your-notes" labelledBy="notes-heading" eyebrow="study from your notes" compact>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
        <div>
          <h2 id="notes-heading" className="mt-3 max-w-2xl text-3xl font-semibold tracking-[-0.03em] text-balance md:text-5xl">
            Stop rereading your notes. Test yourself.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-zinc-700 md:text-lg md:leading-8 dark:text-zinc-300">
            <span className="max-md:hidden">Rereading feels like studying. A test shows what you really know. </span>Turn a PDF, Word or PowerPoint file into flashcards and a timed test.<span className="max-md:hidden"> Then retest only what you missed.</span>
          </p>
          <p className="mt-3 max-w-xl text-base leading-7 text-zinc-700 max-md:hidden md:text-lg md:leading-8 dark:text-zinc-300">Every answer shows its page, so you can check it. Your file stays on your device; only the passages it needs go to the AI.</p>
          <Link href="/ai/book" className={`${arrowLink} mt-4 md:mt-7`}>
            Study from my notes <span aria-hidden="true">→</span>
          </Link>
        </div>
        <ProductFrame tone={toolTone("/ai/book")} label="Study from my notes" className="hidden md:block">
          <MiniNotes />
        </ProductFrame>
      </div>
    </NbSection>
  );
}
