// UX-28 (2026-12-16, owner: "make it look like a top 1% app design"): the shared pieces of an app screen, so every
// signed-in page has one header, one card, one way to show progress and one empty state. Spec:
// docs/plans/design-audit-2026-12.md, section 2. Server-safe: no hooks here (the segmented control is in segmented.tsx).
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/art/icons";
import type { IconName } from "@/lib/themes";
import { TILE, type Tone } from "@/lib/tones";

/**
 * The app page header: a title, one quiet line, actions on the right (below on phones). No band.
 * HD-7: the notebook's margin mark (a short teal rule) above the title, and an optional lowercase mono note beside it.
 */
export function AppPageHeader({ title, subtitle, actions, meta, label, as: Heading = "h1" }: { title: string; subtitle?: ReactNode; actions?: ReactNode; meta?: ReactNode; label?: string; as?: "h1" | "h2" }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p aria-hidden={label ? undefined : true} className="mb-3 flex items-center gap-3 font-mono text-xs text-brand-800 lowercase dark:text-brand-300">
          <span className="nb-rule" />
          {label}
        </p>
        <Heading className="text-2xl leading-tight font-semibold tracking-[-0.03em] text-balance md:text-h2 md:leading-9">{title}</Heading>
        {subtitle && <div className="mt-1 max-w-2xl text-card leading-6 text-zinc-600 dark:text-zinc-400">{subtitle}</div>}
        {meta && <div className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{meta}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/** The one card: a white surface with a hairline ring and no shadow at rest. */
export function Panel({ title, action, children, className = "", padded = true }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; padded?: boolean }) {
  return (
    <section className={`rounded-2xl bg-white ring-1 ring-zinc-900/10 dark:bg-zinc-900 dark:ring-white/10 ${padded ? "p-5 md:p-6" : ""} ${className}`}>
      {/* HD-7: a panel's title sits on a ruled line, like a heading in a notebook. */}
      {(title || action) && (
        <div className={`flex items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 ${padded ? "mb-4 pb-3" : "mx-5 pt-5 pb-3 md:mx-6"}`}>
          {title && <h2 className="text-base font-semibold tracking-tight">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const CALLOUT = {
  info: { box: "bg-brand-50 text-brand-950 dark:bg-brand-950/50 dark:text-brand-100", icon: "shield" },
  warn: { box: "bg-amber-50 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100", icon: "bolt" },
  paused: { box: "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200", icon: "timer" },
} as const satisfies Record<string, { box: string; icon: IconName }>;

/** A state, said once: one icon, one sentence and an optional link. Amber is for warnings only. */
export function Callout({ kind = "info", children }: { kind?: keyof typeof CALLOUT; children: ReactNode }) {
  const c = CALLOUT[kind];
  return (
    <div className={`flex items-start gap-3 rounded-2xl px-4 py-3 text-sm leading-6 ${c.box}`}>
      <Icon name={c.icon} size={16} className="mt-1 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** Figures that matter, in one panel split into cells; on phones a compact row without the hints. */
export function StatRow({ items }: { items: { label: string; value: ReactNode; hint?: ReactNode }[] }) {
  return (
    <dl className="grid grid-flow-col auto-cols-fr divide-x divide-zinc-100 rounded-2xl bg-white ring-1 ring-zinc-900/10 dark:divide-white/10 dark:bg-zinc-900 dark:ring-white/10">
      {items.map((s) => (
        <div key={s.label} className="min-w-0 px-3 py-3 sm:px-5 sm:py-4">
          {/* HD-7: figures in mono, labelled like notes in a margin, as on the home page. */}
          <dt className="font-mono text-xs text-zinc-600 lowercase dark:text-zinc-400">{s.label}</dt>
          <dd className="mt-1 font-mono text-2xl leading-tight font-medium tabular-nums sm:text-3xl">{s.value}</dd>
          {s.hint && <dd className="mt-1 hidden text-sm text-zinc-600 sm:block dark:text-zinc-400">{s.hint}</dd>}
        </div>
      ))}
    </dl>
  );
}

/** How far through something, as a share from 0 to 1 (clamped). Pure, for tests. */
export const share = (value: number, max: number) => (max > 0 ? Math.min(1, Math.max(0, value / max)) : 0);

/** A progress bar: brand while under way, brass once complete (brass is for earned things). */
export function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const s = share(value, max);
  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(value, max)} className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
      <span className={`block h-full rounded-full transition-[width] duration-500 ${s >= 1 ? "bg-brass-400" : "bg-brand-600 dark:bg-brand-300"}`} style={{ width: `${s * 100}%` }} />
    </div>
  );
}

/** A progress ring with the percentage inside; 40 or 72 px. */
export function ProgressRing({ value, max, label, size = "sm" }: { value: number; max: number; label: string; size?: "sm" | "lg" }) {
  const s = share(value, max);
  const r = 15;
  const c = 2 * Math.PI * r;
  const pct = Math.round(s * 100);
  return (
    <span role="img" aria-label={`${label}: ${pct}%`} className={`relative grid shrink-0 place-items-center ${size === "lg" ? "size-18" : "size-10"}`}>
      <svg aria-hidden="true" viewBox="0 0 36 36" className="absolute inset-0 size-full -rotate-90">
        <circle cx="18" cy="18" r={r} fill="none" strokeWidth="3.5" className="stroke-zinc-200 dark:stroke-zinc-800" />
        <circle cx="18" cy="18" r={r} fill="none" strokeWidth="3.5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - s)} className={`transition-[stroke-dashoffset] duration-700 ${s >= 1 ? "stroke-brass-400" : "stroke-brand-600 dark:stroke-brand-300"}`} />
      </svg>
      <span aria-hidden="true" className={`font-semibold tabular-nums ${size === "lg" ? "text-lg" : "text-xs tracking-tight"}`}>{pct}%</span>
    </span>
  );
}

/** A list in one panel: rows divided by hairlines instead of a stack of separate cards. */
export function List({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <ul aria-label={label} className="divide-y divide-zinc-100 overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-900/10 dark:divide-white/10 dark:bg-zinc-900 dark:ring-white/10">
      {children}
    </ul>
  );
}

/** One row: something on the left (icon, ring or thumb), the title and one line of meta, and a status or chevron. */
export function ListRow({ href, leading, title, meta, trailing }: { href?: string; leading?: ReactNode; title: ReactNode; meta?: ReactNode; trailing?: ReactNode }) {
  const body = (
    <>
      {leading}
      <span className="min-w-0 flex-1">
        <span className="block text-card font-medium">{title}</span>
        {meta && <span className="block truncate text-sm text-zinc-600 dark:text-zinc-400">{meta}</span>}
      </span>
      {trailing ?? (href && <span aria-hidden="true" className="text-zinc-400">›</span>)}
    </>
  );
  const row = "flex min-h-14 items-center gap-3 px-4 py-3 md:px-5";
  return (
    <li>
      {href ? (
        <Link href={href} className={`${row} transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700 dark:hover:bg-white/5`}>
          {body}
        </Link>
      ) : (
        <div className={row}>{body}</div>
      )}
    </li>
  );
}

/** A tool's icon in its tone. Tones are for tool icons only. */
export function IconTile({ icon, tone = "teal", size = "md" }: { icon: IconName; tone?: Tone; size?: "md" | "lg" }) {
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-2xl ${TILE[tone]} ${size === "lg" ? "size-12" : "size-10"}`}>
      <Icon name={icon} size={size === "lg" ? 22 : 18} />
    </span>
  );
}

/** An empty or blocked screen: an icon, a title, one sentence, one action, and optionally a muted preview of the filled state. */
export function EmptyState({ icon, tone = "teal", title, text, action, preview }: { icon: IconName; tone?: Tone; title: string; text: ReactNode; action?: ReactNode; preview?: ReactNode }) {
  return (
    <div className="nb-grid rounded-2xl bg-white px-5 py-12 text-center ring-1 ring-zinc-900/10 dark:bg-zinc-900 dark:ring-white/10">
      <div className="flex justify-center">
        <IconTile icon={icon} tone={tone} size="lg" />
      </div>
      <h2 className="mt-4 text-lg font-semibold">{title}</h2>
      <div className="mx-auto mt-1 max-w-md text-card leading-6 text-zinc-600 dark:text-zinc-400">{text}</div>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
      {preview && (
        <div aria-hidden="true" inert className="pointer-events-none mx-auto mt-8 max-w-md select-none grayscale">
          {preview}
        </div>
      )}
    </div>
  );
}

/** A form field: label above, the control, then a hint or error tied to it. */
export function Field({ id, label, hint, error, children }: { id: string; label: string; hint?: ReactNode; error?: ReactNode; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      <div className="mt-1">{children}</div>
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </p>
      )}
    </div>
  );
}

/** The one input and select shape in the app. */
export const fieldControl =
  "block min-h-11 w-full rounded-2xl bg-white px-3 text-base ring-1 ring-zinc-300 outline-none focus:ring-2 focus:ring-brand-600 dark:bg-zinc-950 dark:ring-zinc-700 dark:focus:ring-brand-300";
