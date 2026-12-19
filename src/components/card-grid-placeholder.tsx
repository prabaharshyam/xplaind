import { Bar, Block, PagePlaceholder } from "@/components/skeleton";

/** AQ-5: a title and a grid of cards, the placeholder for /switch and /paths. */
export function CardGridPlaceholder({ label, className }: { label: string; className: string }) {
  return (
    <PagePlaceholder label={label} className={className}>
      <Bar className="h-9 w-2/3 md:w-1/2" />
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, i) => (
          <Block key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
    </PagePlaceholder>
  );
}
