"use client";
// PAY-26 (2026-12-22, owner: "very minimal, very kind, and feeling good kind of vibe"): a small note in the corner on
// each of the last three days of a Pro pass. It never covers the page or takes the keyboard, and one renewal ends it.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { useAccountState } from "@/components/account-link";
import type { MyPass } from "@/components/billing/my-pass";
import { primaryButton, quietButton } from "@/components/ui";
import { LATER_MS, type LastDay, type RenewalNote, reminderDue, reminderWords, shouldAsk } from "@/lib/billing/renewal";
import { proOnSale } from "@/lib/lesson-access";

const KEY = "xp-renewal";
/** The prices and pass pages already say it; sign-in, policy and owner pages have their own job; the rest are timed or graded. */
const QUIET = ["/pricing", "/settings/billing", "/signin", "/auth", "/owner", "/terms", "/privacy", "/refunds", "/contact", "/start", "/interview/simulator", "/interview/drill", "/drills", "/labs", "/build"];
const quietOn = (path: string) => QUIET.some((q) => path === q || path.startsWith(`${q}/`)) || document.documentElement.dataset.focus === "on";

function read(): RenewalNote | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null") as RenewalNote | null;
  } catch {
    return null;
  }
}
/** False when this device cannot remember: then the note stays away, because it could not keep its word about "later". */
function save(note: RenewalNote): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(note));
    return true;
  } catch {
    return false;
  }
}

type Shown = { until: string; day: LastDay; now: number };

export function RenewalNoteCard() {
  const path = usePathname();
  const account = useAccountState();
  const [shown, setShown] = useState<Shown | null>(null);
  const id = useId();

  useEffect(() => {
    if (account === "out") {
      // The next learner on this device starts fresh.
      try {
        localStorage.removeItem(KEY);
      } catch {}
    }
    if (!proOnSale() || account !== "in" || shown || quietOn(path) || !shouldAsk(read(), Date.now())) return;
    let live = true;
    // A few seconds with the page first.
    const t = setTimeout(async () => {
      const pass = await fetch("/api/billing/me", { cache: "no-store" })
        .then((r) => (r.ok ? (r.json() as Promise<MyPass>) : null))
        .catch(() => null);
      if (!live || !pass) return;
      const now = Date.now();
      // PAY-34: a free beta pass cannot be renewed, and it is in its last three days from the start.
      const note: RenewalNote = { ...read(), until: pass.active && pass.planId !== "pass_beta" ? pass.validUntil : null, asked: now };
      const day = reminderDue(note, now);
      // Not over another window (a sign-up, a payment); the next page asks again.
      if (!day || !note.until || document.querySelector("dialog[open]")) return void save(note);
      if (save({ ...note, shown: { until: note.until, day, again: null } })) setShown({ until: note.until, day, now });
    }, 3000);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [account, path, shown]);

  const later = () => {
    if (!shown) return;
    save({ ...(read() ?? { asked: Date.now() }), until: shown.until, shown: { until: shown.until, day: shown.day, again: Date.now() + LATER_MS } });
    setShown(null);
  };
  const close = () => setShown(null);
  const words = shown && reminderWords(shown.day, shown.until, shown.now);

  return (
    <div aria-live="polite" className="print:hidden">
      {words && !quietOn(path) && (
        <section
          aria-labelledby={id}
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
          }}
          className="nb-grid fixed inset-x-3 bottom-24 z-40 rounded-3xl bg-white p-5 text-zinc-900 shadow-xl ring-1 ring-zinc-900/10 transition duration-300 motion-reduce:transition-none sm:left-auto sm:w-[23rem] md:right-6 dark:bg-zinc-900 dark:text-white dark:ring-white/10 starting:translate-y-3 starting:opacity-0"
        >
          <h2 id={id} className="text-lg font-semibold tracking-tight">
            {words.title}
          </h2>
          <p className="mt-1.5 text-card leading-6 text-zinc-700 dark:text-zinc-300">{words.text}</p>
          <Link href="/pricing" onClick={close} className={`${primaryButton} mt-4 w-full`}>
            Renew my pass
          </Link>
          <div className="-mx-2 mt-1.5 flex flex-wrap justify-between">
            <button type="button" onClick={close} className={`${quietButton} px-2!`}>
              I&apos;ll do it in some time
            </button>
            <button type="button" onClick={later} className={`${quietButton} px-2!`}>
              Remind me later
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
