import type { Metadata } from "next";
import { IconTile, List, ListRow } from "@/components/app";
import { PageHero } from "@/components/page-hero";
import { getComparisons } from "@/lib/content";
import { POSITION } from "@/lib/product-facts";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: ["Xplaind Compared: roadmap.sh, DeepLearning.AI and Bootcamps", "How Xplaind Compares"],
  description: "An honest look at Xplaind next to roadmap.sh, DeepLearning.AI and AI bootcamps: what each is best at, who should pick which, and how to use them together.",
  path: "/compare",
});

/** CP-3: where Xplaind fits, and when something else is the better choice. */
export default function ComparePage() {
  return (
    <main>
      <PageHero theme="career" shape="icon:scale" icon="scale" eyebrow="How we compare" title="Pick what fits you, even if it is not us" lead={POSITION} />
      <div className="mx-auto max-w-3xl px-4 py-8 md:px-6 md:py-12">
        <List label="Comparisons">
          {getComparisons().map((c) => (
            <ListRow key={c.id} href={`/compare/${c.id}`} leading={<IconTile icon="scale" />} title={`Xplaind and ${c.other}`} meta={c.verdict} />
          ))}
        </List>
      </div>
    </main>
  );
}
