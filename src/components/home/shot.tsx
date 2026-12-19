import Image from "next/image";
import { PRODUCT_SHOTS, type ShotName } from "@/lib/product-shots";

const SHADOW = "shadow-[0_1px_2px_rgb(0_0_0/0.04),0_24px_48px_-20px_color-mix(in_oklab,var(--color-brand-950)_28%,transparent)]";

/**
 * AQ-2: a real screenshot of the product, framed as a browser window (desktop) or a phone. The light and dark
 * pictures swap with the site's own theme, like the logo. Served as pre-compressed files (unoptimized), so Vercel's
 * image optimisation is not used; width and height are set, so nothing shifts while it loads.
 */
export function Shot({
  name,
  device,
  priority = false,
  sizes,
  width = "w-[260px] md:w-[300px]",
  className = "",
}: {
  name: ShotName;
  device: "desktop" | "phone";
  priority?: boolean;
  sizes?: string;
  /** Phones: the frame's width classes (300 px in desktop slots, 260 px on phones by default). */
  width?: string;
  className?: string;
}) {
  const s = PRODUCT_SHOTS[name];
  const slot = sizes ?? (device === "phone" ? "(min-width: 768px) 300px, 260px" : "(min-width: 1280px) 34rem, (min-width: 768px) 50vw, 100vw");
  const pictures = (
    <>
      <Image src={s.light} alt={s.alt} width={s.width} height={s.height} sizes={slot} unoptimized priority={priority} decoding="async" className="block h-auto w-full dark:hidden" />
      <Image src={s.dark} alt={s.alt} width={s.width} height={s.height} sizes={slot} unoptimized priority={priority} decoding="async" className="hidden h-auto w-full dark:block" />
    </>
  );
  if (device === "phone") {
    return (
      <div data-shot={name} className={`${width} shrink-0 rounded-3xl bg-zinc-950 p-2.5 ${SHADOW} ${className}`}>
        <div className="overflow-hidden rounded-2xl">{pictures}</div>
      </div>
    );
  }
  return (
    <div data-shot={name} className={`overflow-hidden rounded-2xl bg-white ring-1 ring-black/5 dark:bg-zinc-900 dark:ring-white/10 ${SHADOW} ${className}`}>
      <div aria-hidden="true" className="flex h-9 items-center gap-1.5 border-b border-zinc-100 px-4 dark:border-zinc-800">
        <span className="size-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
        <span className="size-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
        <span className="size-2 rounded-full bg-zinc-300 dark:bg-zinc-700" />
        <span className="ml-3 truncate text-xs text-zinc-500 dark:text-zinc-400">{s.path}</span>
      </div>
      {pictures}
    </div>
  );
}
