"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Icon } from "@/components/art/icons";
import type { IconName } from "@/lib/themes";
import { muted, primaryButton, secondaryButton } from "@/components/ui";
import { TILE, type Tone } from "@/lib/tones";
import { ProfileAndCertificates } from "./profile-and-certificates";
import { WEEKLY_HOUR_CHOICES } from "@/lib/placement/estimate";

type Card = { id: string; level: string; weeks_active: number; display_name: string | null };
export type PlanSummary = { active: false } | { active: true; name: string; validUntil: string; daysLeft: number };

const untilDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

async function call(path: string, method: string, body?: unknown): Promise<{ ok: boolean; data: { error?: string } & Record<string, unknown> }> {
  const res = await fetch(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  return { ok: res.ok, data: await res.json().catch(() => ({})) };
}

// ST-2 (2026-11-29, owner: "change the look to an app look, it is just texts and boxes"): Settings reads like a phone
// app's settings: a profile header, then grouped lists of rows, each with an icon tile, a label, a short value and a
// chevron. A row that needs a form folds open in place (<details>), so nothing moves to another page.
const field = "min-h-12 w-full rounded-2xl border border-zinc-300 bg-white px-3 dark:border-zinc-700 dark:bg-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";
const rowBase = "flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left";
const chevron = (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-zinc-400 transition-transform group-open:rotate-90 dark:text-zinc-500">
    <path d="M9 6l6 6-6 6" />
  </svg>
);

function Tile({ icon, tone }: { icon: IconName; tone: Tone }) {
  return (
    <span className={`grid size-9 shrink-0 place-items-center rounded-2xl ${TILE[tone]}`} aria-hidden="true">
      <Icon name={icon} size={18} />
    </span>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <h2 className="mb-2 px-4 text-xs font-semibold tracking-[0.12em] text-zinc-600 uppercase dark:text-zinc-400">{title}</h2>
      <div className="divide-y divide-zinc-200 overflow-hidden rounded-3xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">{children}</div>
    </section>
  );
}

function LinkRow({ href, icon, tone, title, value, download }: { href: string; icon: IconName; tone: Tone; title: string; value?: string; download?: boolean }) {
  const inner = (
    <>
      <Tile icon={icon} tone={tone} />
      <span className="min-w-0 flex-1 font-medium">{title}</span>
      {value && <span className={`max-w-[45%] truncate text-sm ${muted}`}>{value}</span>}
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-zinc-400 dark:text-zinc-500">
        <path d="M9 6l6 6-6 6" />
      </svg>
    </>
  );
  const cls = `${rowBase} hover:bg-zinc-50 dark:hover:bg-zinc-800/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700`;
  return download ? (
    <a href={href} download className={cls}>
      {inner}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  );
}

/** A row that folds open in place. */
function Fold({ icon, tone, title, value, open, children }: { icon: IconName; tone: Tone; title: string; value?: string; open?: boolean; children: ReactNode }) {
  return (
    <details className="group" open={open}>
      <summary className={`${rowBase} cursor-pointer list-none hover:bg-zinc-50 dark:hover:bg-zinc-800/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700 [&::-webkit-details-marker]:hidden`}>
        <Tile icon={icon} tone={tone} />
        <span className="min-w-0 flex-1 font-medium">{title}</span>
        {value && <span className={`max-w-[45%] truncate text-sm ${muted}`}>{value}</span>}
        {chevron}
      </summary>
      <div className="flex flex-col gap-3 bg-zinc-50 px-4 py-4 dark:bg-zinc-950/40">{children}</div>
    </details>
  );
}

export function Settings({ email, weeklyHours, plan }: { email: string | null; weeklyHours: number | null; plan: PlanSummary }) {
  const router = useRouter();
  const [hours, setHours] = useState(weeklyHours ?? 5);
  const [hoursSaved, setHoursSaved] = useState<string | null>(null);
  const [cards, setCards] = useState<Card[] | null>(null);
  const [name, setName] = useState("");
  const [cardError, setCardError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const loadCards = () => call("/api/card", "GET").then(({ data }) => setCards((data.cards as Card[]) ?? []));
  useEffect(() => {
    void loadCards();
  }, []);

  const initial = (email ?? "?").trim().charAt(0).toUpperCase();
  const planValue = plan.active ? `Pro · ${untilDate(plan.validUntil)}` : "Free"; // short, so it never cuts off on a phone

  return (
    <div className="mt-5 flex flex-col gap-7">
      {/* The profile header: who is signed in, and what they have. */}
      <div className="flex items-center gap-4 rounded-3xl bg-brand-50 p-5 dark:bg-brand-950/50">
        <span className="grid size-16 shrink-0 place-items-center rounded-full bg-brand-700 text-2xl font-semibold text-white dark:bg-brand-300 dark:text-brand-950" aria-hidden="true">
          {initial}
        </span>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold">{email}</p>
          <p className="mt-1">
            <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${plan.active ? "bg-brand-700 text-white dark:bg-brand-300 dark:text-brand-950" : "bg-white text-zinc-800 ring-1 ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-200 dark:ring-zinc-700"}`}>
              {plan.active ? "Pro" : "Free plan"}
            </span>
            {plan.active && <span className={`ml-2 text-sm ${muted}`}>{plan.daysLeft} {plan.daysLeft === 1 ? "day" : "days"} left</span>}
          </p>
        </div>
      </div>

      <Group title="Plan">
        <LinkRow href="/settings/billing" icon="star" tone="amber" title="Plan and billing" value={planValue} />
      </Group>

      <Group title="Learning">
        <Fold icon="timer" tone="teal" title="Weekly hours" value={`${hours} a week`}>
          <form
            className="flex flex-wrap items-end gap-3"
            onSubmit={async (e) => {
              e.preventDefault();
              const { ok, data } = await call("/api/profile", "POST", { weeklyHours: hours });
              setHoursSaved(ok ? "Saved." : (data.error ?? "Could not save."));
            }}
          >
            <label className="flex flex-1 flex-col gap-1">
              <span className="text-sm">Hours a week</span>
              <select value={hours} onChange={(e) => setHours(Number(e.target.value))} className={field}>
                {WEEKLY_HOUR_CHOICES.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className={secondaryButton}>
              Save
            </button>
            <span role="status" className={`w-full text-sm ${muted}`}>
              {hoursSaved}
            </span>
          </form>
        </Fold>

        <Fold icon="target" tone="sky" title="Level card" value={cards && cards.length > 0 ? `${cards.length} made` : undefined}>
          <p className={`text-sm leading-6 ${muted}`}>
            A picture of your level to share, with only your level, goal, weeks active and, if you want, your first name. No email, photo or dates. Anyone with the link can see it; delete it any time.
          </p>
          <form
            className="flex flex-col gap-3"
            onSubmit={async (e) => {
              e.preventDefault();
              const { ok, data } = await call("/api/card", "POST", name.trim() ? { displayName: name.trim() } : {});
              setCardError(ok ? null : (data.error ?? "Could not create the card."));
              if (ok) {
                setName("");
                await loadCards();
              }
            }}
          >
            <label className="flex flex-col gap-1">
              <span className="text-sm">First name on the card (optional)</span>
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete="given-name" className={field} />
            </label>
            {cardError && (
              <p role="alert" className="text-sm text-rose-800 dark:text-rose-400">
                {cardError}
              </p>
            )}
            <button type="submit" className={primaryButton}>
              Make a level card
            </button>
          </form>
          {cards && cards.length > 0 && (
            <ul className="flex flex-col gap-2">
              {cards.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
                  <Link href={`/card/${c.id}`} className="font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
                    {c.level}
                    {c.display_name ? ` · ${c.display_name}` : ""} · {c.weeks_active} weeks
                  </Link>
                  <button
                    type="button"
                    className="min-h-11 text-sm text-rose-800 underline dark:text-rose-400"
                    onClick={async () => {
                      await call("/api/card", "DELETE", { id: c.id });
                      await loadCards();
                    }}
                  >
                    Delete card
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Fold>

        <Fold icon="cert" tone="emerald" title="Public profile and certificates">
          <ProfileAndCertificates />
        </Fold>
      </Group>

      <Group title="Security">
        <PasswordRow />
      </Group>

      <Group title="Your data">
        <LinkRow href="/api/export" icon="download" tone="sky" title="Download my data" value="JSON" download />
        <div>
          <button type="button" aria-expanded={confirmDelete} className={`${rowBase} hover:bg-rose-50 dark:hover:bg-rose-950/30 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rose-700`} onClick={() => setConfirmDelete((v) => !v)}>
            <Tile icon="close" tone="rose" />
            <span className="flex-1 font-medium text-rose-800 dark:text-rose-300">Delete my account</span>
          </button>
          {confirmDelete && (
            <div className="flex flex-col gap-3 bg-rose-50 px-4 py-4 dark:bg-rose-950/30" role="alert">
              <p className="text-sm leading-6">
                This deletes your account and everything saved with it: results, progress, ratings, badges and cards. It cannot be undone. Progress saved on this device stays here until you clear it.
              </p>
              {deleteError && <p className="text-sm text-rose-800 dark:text-rose-400">{deleteError}</p>}
              <div className="flex gap-3">
                <button
                  type="button"
                  className="inline-flex min-h-12 items-center justify-center rounded-full bg-rose-700 px-5 font-medium text-white hover:bg-rose-800"
                  onClick={async () => {
                    const { ok, data } = await call("/api/account", "DELETE");
                    if (ok) {
                      router.push("/?deleted=1");
                      router.refresh();
                    } else setDeleteError(data.error ?? "Could not delete the account.");
                  }}
                >
                  Delete everything
                </button>
                <button type="button" className={secondaryButton} onClick={() => setConfirmDelete(false)}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </Group>

      <form action="/auth/signout" method="post">
        <button type="submit" className="flex min-h-14 w-full items-center justify-center rounded-3xl border border-zinc-200 bg-white font-semibold text-rose-800 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-rose-300 dark:hover:bg-zinc-800/60">
          Sign out
        </button>
      </form>
    </div>
  );
}

const PASSWORD_STATUS: Record<string, string> = {
  saved: "Password saved. You can now sign in with your email and this password.",
  short: "Use a password of 8 to 72 characters.",
  failed: "We could not save that password. Please try again.",
};

/** Set or change the password, for example after signing up with Google or an email link. */
function PasswordRow() {
  const status = useSearchParams().get("password");
  return (
    <Fold icon="lock" tone="teal" title="Password" open={Boolean(status)}>
      <p className="text-sm leading-6">Signed up with Google, GitHub or an email link? Set a password to sign in with your email too.</p>
      {status && PASSWORD_STATUS[status] && (
        <p role="status" className="rounded-2xl bg-white p-3 text-sm dark:bg-zinc-900">
          {PASSWORD_STATUS[status]}
        </p>
      )}
      <form action="/auth/set-password" method="post" className="flex flex-col gap-2 sm:flex-row sm:items-end">
        <label className="flex flex-1 flex-col gap-1">
          <span className="text-sm font-medium">New password</span>
          <input type="password" name="password" required minLength={8} maxLength={72} autoComplete="new-password" className={field} />
        </label>
        <button type="submit" className={secondaryButton}>
          Save password
        </button>
      </form>
    </Fold>
  );
}
