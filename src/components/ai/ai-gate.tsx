"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/art/icons";
import { AuthChoice } from "@/components/account/auth-choice";
import { AiAllowance } from "@/components/billing/ai-allowance";
import { useAccountState } from "@/components/account-link";
import type { AiKind } from "@/lib/ai/limits";

/** "signin": AI is on but this visitor has no account (AG-1, 2026-11-10: no AI without an account). */
export type AiAccess = "off" | "on" | "signin";

/**
 * Whether this visitor can use AI. AG-1 (owner decision, 2026-11-10): once accounts are on, AI needs a
 * signed-in account; the server refuses guests too. While accounts are off (sign-ups on hold), AI stays
 * open as before (SU-5). "unknown" (the session is still loading) counts as on, so signed-in learners
 * see no flash of the sign-in card; the server still refuses a guest who acts before it loads.
 */
export function useAiAccess(enabled: boolean): AiAccess {
  const account = useAccountState();
  if (!enabled) return "off";
  return account === "out" ? "signin" : "on";
}

/** Shows children when AI is on, with today's allowance for `kind` (PAY-4); otherwise explains that it is not switched on yet. */
export function AiGate({
  access,
  kind,
  label = "AI turns",
  pitch,
  children,
}: {
  access: AiAccess;
  next?: string;
  kind?: AiKind;
  label?: string;
  /** CR-1: what this tool gives a new visitor, in place of the general line about all the AI tools. */
  pitch?: { title: string; text: string };
  children: ReactNode;
}) {
  if (access === "on")
    return (
      <>
        {kind && <AiAllowance kind={kind} label={label} />}
        {children}
      </>
    );
  if (access === "signin")
    return (
      <div className="rounded-2xl bg-brand-50 p-5 dark:bg-brand-950/60">
        <p className="flex items-center gap-2 font-semibold">
          <Icon name="lock" size={18} /> {pitch?.title ?? "Sign in or sign up to use the AI tools"}
        </p>
        <p className="mt-1 leading-7 text-zinc-700 dark:text-zinc-300">
          {pitch?.text ??
            "The AI tutor, interview feedback, resume review and the other AI tools are part of Pro. A free account includes 5 AI tutor questions a day, three resume reviews and one 2-question AI mock interview."}
        </p>
        <AuthChoice reason="ai" className="mt-3" />
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          Accounts are for learners aged 18 and over.
        </p>
      </div>
    );
  return (
    // UX-32: a quiet paused state, the same look as the app's paused callout.
    <div className="flex items-start gap-3 rounded-2xl bg-zinc-100 px-5 py-4 dark:bg-zinc-800">
      <Icon name="timer" size={18} className="mt-0.5 shrink-0 text-zinc-600 dark:text-zinc-300" />
      <div className="min-w-0">
        <p className="font-semibold">AI features are paused right now</p>
        <p className="mt-1 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
          Everything else on Xplaind works: the{" "}
          <Link href="/paths" className="underline underline-offset-2">
            roadmaps
          </Link>
          , lessons and interview practice.
        </p>
      </div>
    </div>
  );
}
