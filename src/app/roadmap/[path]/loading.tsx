import { Bar, Block, PagePlaceholder } from "@/components/skeleton";

/** AQ-5: the roadmap's placeholder while it opens: the title, its line, then three stages of topic rows. */
export default function Loading() {
  return (
    <PagePlaceholder label="Loading the roadmap" className="mx-auto max-w-page px-4 pt-6 pb-16 md:px-6 md:pt-10">
      <Bar className="h-9 w-2/3" />
      <Bar className="mt-3 h-4 w-1/2" />
      {[0, 1, 2].map((stage) => (
        <div key={stage} className="mt-10 flex flex-col gap-3">
          <Bar className="h-6 w-1/3" />
          {[0, 1, 2, 3].map((row) => (
            <Block key={row} className="h-14 rounded-2xl" />
          ))}
        </div>
      ))}
    </PagePlaceholder>
  );
}
