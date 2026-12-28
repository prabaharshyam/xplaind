"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useAccountState } from "@/components/account-link";
import { Icon } from "@/components/art/icons";
import type { SignUpReason } from "@/lib/browser/account-sync";
import { AuthChoice } from "./auth-choice";

/**
 * CG-1 (owner decision, 2026-11-13; PAY-23 moved the intermediate to expert lessons to Pro on 2026-12-22): the basics
 * lessons and every video, course and project guide stay free, and
 * anyone (and search engines) sees a preview. The rest needs a free account. Signed out, or while
 * the session is still loading (what search engines get in the HTML), the gate card takes the
 * place of the rest. With accounts off (sign-ups on hold), nothing is hidden.
 */
export function useContentLocked(): boolean {
  const state = useAccountState();
  return state === "out" || state === "unknown";
}

export function ContentGate({
  reason,
  title,
  text,
  children,
  fallback,
}: {
  reason: SignUpReason;
  title: string;
  text: string;
  children: ReactNode;
  /** What to show instead when locked; the gate card by default. Pass null to show nothing. */
  fallback?: ReactNode;
}) {
  const locked = useContentLocked();
  if (!locked) return <>{children}</>;
  if (fallback !== undefined) return <>{fallback}</>;
  return <GateCard reason={reason} title={title} text={text} />;
}

export function GateCard({ reason, title, text }: { reason: SignUpReason; title: string; text: string }) {
  return (
    // UX-33 (batch 5): the shared empty-state look, centred, with the lock as a tile.
    <section aria-label={title} className="nb-grid mt-6 flex flex-col items-center rounded-2xl bg-white px-5 py-10 text-center ring-1 ring-zinc-900/10 md:px-8 dark:bg-zinc-900 dark:ring-white/10">
      <span aria-hidden="true" className="grid size-12 place-items-center rounded-2xl bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
        <Icon name="lock" size={22} />
      </span>
      {/* HD-7: the gate is a page of the notebook: grid paper and a mono note above its title. */}
      <p aria-hidden="true" className="mt-4 font-mono text-xs text-brand-800 lowercase dark:text-brand-300">free account · no card</p>
      <h2 className="mt-1 text-lg font-semibold">{title}</h2>
      <p className="mt-1 max-w-md text-card leading-6 text-zinc-600 dark:text-zinc-400">{text} It is free, takes a few seconds and needs no card.</p>
      <p className="mt-1 text-card">
        <Link href="/samples" className="inline-flex min-h-11 items-center font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
          Read three full lessons without an account
        </Link>
      </p>
      <AuthChoice reason={reason} className="mt-5 w-full max-w-sm justify-center" />
      <p className="mt-5 max-w-md text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        Accounts are for learners aged 18 and over. Under 18?{" "}
        {reason === "interview" ? (
          "The short answer stays open on every question."
        ) : (
          <>
            The quick answer and why it matters stay open on every lesson:{" "}
            <Link href="/library/topics" className="font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
              browse lessons by topic
            </Link>
            .
          </>
        )}
      </p>
    </section>
  );
}
