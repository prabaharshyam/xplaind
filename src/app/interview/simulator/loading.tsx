import { Bar, PagePlaceholder } from "@/components/skeleton";

/** AQ-5: the mock interview's placeholder, in the AQ-1 layout: Zarina's dark call panel, then the setup panel. */
export default function Loading() {
  return (
    <PagePlaceholder label="Loading the mock interview" className="mx-auto flex w-full max-w-[72rem] flex-col gap-8 px-4 pt-6 pb-28 md:px-8 md:pt-8 lg:pb-24">
      <div className="flex flex-col gap-3">
        <Bar className="h-9 w-2/3" />
        <Bar className="h-4 w-1/2" />
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-8">
        <div aria-hidden="true" className="h-[26rem] rounded-3xl bg-brand-950/90 motion-safe:animate-pulse" />
        <div aria-hidden="true" className="h-[26rem] rounded-3xl bg-white ring-1 ring-zinc-200 motion-safe:animate-pulse dark:bg-zinc-900 dark:ring-zinc-800" />
      </div>
    </PagePlaceholder>
  );
}
