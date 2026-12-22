import { Bar, Block, PagePlaceholder } from "@/components/skeleton";

/** AQ-5: the pricing page's placeholder: the title, then the three plans (side by side from 1024 px). */
export default function Loading() {
  return (
    <PagePlaceholder label="Loading the prices" className="mx-auto max-w-page px-4 pt-12 pb-10 md:px-6 md:pt-20">
      <Bar className="h-9 w-2/3 md:w-1/2" />
      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <Block key={i} className="h-[26rem] rounded-3xl" />
        ))}
      </div>
    </PagePlaceholder>
  );
}
