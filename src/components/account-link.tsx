"use client";

import { Roll } from "@/components/motion/roll";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { setSignedIn } from "@/lib/browser/account-sync";
import { publicSupabase } from "@/lib/signups";
import { browserClient } from "@/lib/supabase/browser";
import { SEEN_COOKIE, seenCookie, sessionExpiry, toMs } from "@/lib/account/session-timeout";

const readSeen = () => toMs(document.cookie.split("; ").find((c) => c.startsWith(`${SEEN_COOKIE}=`))?.slice(SEEN_COOKIE.length + 1));

/** "off" until accounts are switched on for this deployment. */
export type AccountState = "off" | "unknown" | "in" | "out";

/** Whether the learner is signed in. Also tells the sync layer whether to send changes. */
export function useAccountState(): AccountState {
  // The Supabase settings are built into the page, so server and browser agree on "off".
  const [state, setState] = useState<AccountState>(() => (publicSupabase() ? "unknown" : "off"));
  useEffect(() => {
    const client = browserClient();
    if (!client) return;
    const apply = (inNow: boolean) => {
      setSignedIn(inNow);
      setState(inNow ? "in" : "out");
    };
    void client.auth.getSession().then(async ({ data }) => {
      const session = data.session;
      if (session) {
        // AC-13: sign out after 7 days away, or 30 days after signing in; otherwise record this visit.
        const now = Date.now();
        if (sessionExpiry({ now, signedInAt: toMs(session.user.last_sign_in_at), lastSeen: readSeen() })) {
          await client.auth.signOut();
          apply(false);
          return;
        }
        document.cookie = seenCookie(now, location.protocol === "https:");
      }
      apply(!!session);
    });
    const { data } = client.auth.onAuthStateChange((_event, session) => apply(!!session));
    return () => data.subscription.unsubscribe();
  }, []);
  return state;
}

/**
 * AC-2: sign-in now lands on the page the learner came from (or home), not the dashboard, so the
 * device's progress is copied into the account once per browser session wherever they land.
 */
export function ClaimOnSignIn() {
  const state = useAccountState();
  useEffect(() => {
    if (state !== "in") return;
    try {
      if (sessionStorage.getItem("xp_claimed")) return;
      sessionStorage.setItem("xp_claimed", "1");
    } catch {
      return;
    }
    void import("@/lib/browser/claim").then(({ claimDevice }) => claimDevice()).catch(() => {});
    void import("@/lib/browser/prep-store").then(({ mergePrep }) => mergePrep()).catch(() => {}); // PREP-3
  }, [state]);
  return null;
}

/** Footer link: "Sign in" for signed-out visitors. The footer always links "Your dashboard" itself, so it is not repeated here. */
export function AccountLink({ className }: { className?: string }) {
  const state = useAccountState();
  if (state !== "out") return null;
  return (
    <Link href="/signin?mode=signin" className={className}>
      Sign in
    </Link>
  );
}

/**
 * AC-6: the header's main button. Signed in it opens your progress; everyone else gets one
 * plain next step ("Sign up", or start learning when accounts are off). "Continue learning" was taken out of the
 * header on 2026-11-06: it confused first-time visitors.
 */
export function AccountButton({ className, outOnly = false }: { className: string; outOnly?: boolean }) {
  const state = useAccountState();
  // AQ-3: the compact phone copy in the top bar is only "Sign up", for visitors who still need an account.
  if (outOnly && (state === "in" || state === "off")) return null;
  if (state === "in") {
    return (
      // APP-1 (owner: a signed-in learner still lands on the website at /, with a way into the app).
      <Link href="/dashboard" className={className}>
        <Roll text="Go to my app" />
      </Link>
    );
  }
  if (state === "out") {
    return (
      <Link href="/signin?mode=signup" className={className}>
        <Roll text="Sign up" />
      </Link>
    );
  }
  // While the account check runs, show the same "Sign up" signed-out visitors get, so the label does not flicker.
  if (state === "unknown") {
    return (
      <Link href="/signin?mode=signup" className={className}>
        <Roll text="Sign up" />
      </Link>
    );
  }
  return (
    <Link href="/paths" className={className}>
      <Roll text="Start learning" />
    </Link>
  );
}

/**
 * AC-6: a "Sign in" link that a signed-out visitor can always find, even when the main button says
 * "Continue learning". Hidden while accounts are off or the account check is still running.
 */
export function SignInLink({ className, label = "Sign in" }: { className: string; label?: string }) {
  const state = useAccountState();
  if (state !== "out") return null;
  return (
    <Link href="/signin?mode=signin" className={className}>
      {label}
    </Link>
  );
}


/** The signed-in learner's email, once the browser has read the session. */
function useAccountEmail(state: AccountState): string | null {
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => {
    if (state !== "in") return;
    void browserClient()
      ?.auth.getSession()
      .then(({ data }) => setEmail(data.session?.user.email ?? null));
  }, [state]);
  return state === "in" ? email : null;
}

/** AC-7: signs the learner out on the server (the cookie is cleared there), then lands on the home page. */
export function SignOutButton({ className, label = "Sign out" }: { className: string; label?: string }) {
  return (
    <form
      action="/auth/signout"
      method="post"
      className="contents"
      onSubmit={() => {
        try {
          sessionStorage.removeItem("xp_claimed");
        } catch {}
      }}
    >
      <button type="submit" className={className}>
        {label}
      </button>
    </form>
  );
}

/**
 * AC-7: the signed-in learner's account menu in the top bar on larger screens: who is signed in,
 * their progress and settings, and Sign out. Shown only while signed in.
 */
export function AccountMenu() {
  const state = useAccountState();
  const email = useAccountEmail(state);
  const menu = useRef<HTMLDetailsElement>(null);
  // Close on a click outside, a choice inside, or Escape (focus goes back to the button).
  useEffect(() => {
    const el = menu.current;
    if (!el) return;
    const onClick = (e: MouseEvent) => {
      if (!el.open) return;
      const t = e.target as Element;
      if (!el.contains(t) || t.closest("a")) el.open = false;
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && el.open) {
        el.open = false;
        el.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [state]);
  if (state !== "in") return null;
  const initial = (email?.[0] ?? "?").toUpperCase();
  const item = "flex min-h-11 w-full items-center rounded-2xl px-3 text-left text-sm font-medium text-zinc-900 hover:bg-brand-50 dark:text-zinc-100 dark:hover:bg-white/5";
  return (
    <details ref={menu} className="account-menu group relative hidden sm:block">
      <summary
        aria-label="Your account"
        className="grid size-10 cursor-pointer list-none place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-900 ring-1 ring-brand-200 hover:bg-brand-200 dark:bg-brand-950 dark:hover:bg-brand-900 dark:text-brand-100 dark:ring-brand-800 [&::-webkit-details-marker]:hidden"
      >
        <span aria-hidden="true">{initial}</span>
      </summary>
      <div className="xp-glass-strong absolute top-full right-0 z-50 mt-4 w-64 rounded-3xl p-2">
        {email && (
          <p className="truncate px-3 pt-2 pb-1 text-sm text-zinc-600 dark:text-zinc-400">
            Signed in as <span className="font-medium text-zinc-900 dark:text-zinc-100">{email}</span>
          </p>
        )}
        <Link href="/dashboard" className={item}>
          My progress
        </Link>
        <Link href="/settings" className={item}>
          Settings
        </Link>
        <div className="my-1 border-t border-zinc-200 dark:border-zinc-800" />
        <SignOutButton className={`${item} text-rose-700 dark:text-rose-300`} />
      </div>
    </details>
  );
}

/** AC-7: Settings and Sign out in the phone menu and footer, shown only while signed in. */
export function SignedInLinks({ linkClass, buttonClass }: { linkClass: string; buttonClass: string }) {
  const state = useAccountState();
  if (state !== "in") return null;
  return (
    <>
      <Link href="/settings" className={linkClass}>
        Settings
      </Link>
      <SignOutButton className={buttonClass} />
    </>
  );
}
