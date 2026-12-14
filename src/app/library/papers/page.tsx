import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PapersBody } from "../../papers/papers-body";

// LY-5: the same list as /papers, so search engines are pointed there.
export const metadata: Metadata = pageMeta({
  title: "AI research papers and free AI books (PDF)",
  description:
    "The papers that built modern AI, from Attention Is All You Need to DeepSeek-R1, and free AI books shared by their authors, each with a line in simple English on why to read it.",
  path: "/papers",
});

export default function LibraryPapersPage() {
  return (
    <div className="max-w-4xl">
      <PapersBody />
    </div>
  );
}
