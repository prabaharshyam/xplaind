import { Block, PagePlaceholder } from "@/components/skeleton";

/** AQ-5: the lesson's placeholder: the outline on the left (from 1024 px), the video and two cards in the middle. */
export default function Loading() {
  return (
    <PagePlaceholder label="Loading the lesson" className="mx-auto grid max-w-7xl gap-8 px-4 pb-16 md:px-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <div className="hidden flex-col gap-2 pt-10 lg:flex">
        {Array.from({ length: 8 }, (_, i) => (
          <Block key={i} className="h-9 rounded-2xl" />
        ))}
      </div>
      <div className="flex min-w-0 flex-col gap-6 pt-6 lg:pt-10">
        <Block className="aspect-video rounded-2xl" />
        <Block className="h-28 rounded-2xl" />
        <Block className="h-28 rounded-2xl" />
      </div>
    </PagePlaceholder>
  );
}
