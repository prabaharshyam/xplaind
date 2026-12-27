"use client";

import { useSearchParams } from "next/navigation";
import { SignInForm as Form } from "@/components/account/signin-form";
import type { SignUpReason } from "@/lib/browser/account-sync";

const REASON_IDS = ["pdf", "interview", "progress", "practice", "tools", "library", "pass"] as const;
type PageReason = (typeof REASON_IDS)[number];

/** AQ-11: the line under the heading says why the visitor came. */
const SUBLINES: Record<PageReason, string> = {
  pdf: "Download any roadmap as a PDF.",
  interview: "Start your free AI mock interview.",
  progress: "Save your progress on every device.",
  practice: "Keep your practice scores.",
  tools: "Try the AI tools.",
  library: "Open the research papers and books.",
  pass: "Your pass goes on your account. You come straight back to pay.",
};

/** The sign-in page's heading and form, driven by the address: ?next, ?reason, ?error, ?sent and ?mode. */
export function SignInForm() {
  const params = useSearchParams();
  const raw = params.get("reason") ?? "";
  const reason = (REASON_IDS as readonly string[]).includes(raw) ? (raw as PageReason) : undefined;
  const mode = params.get("mode") === "signin" ? "signin" : "signup";
  const modeHref = (to: "signup" | "signin") => {
    const q = new URLSearchParams(params);
    q.set("mode", to);
    q.delete("error");
    return `/signin?${q}`;
  };
  return (
    <>
      <p aria-hidden="true" className="mb-4 flex items-center gap-3 font-mono text-xs text-brand-800 lowercase dark:text-brand-300">
        <span className="nb-rule" />
        {mode === "signup" ? "sign up" : "sign in"}
      </p>
      <h1 className="font-display text-3xl font-extrabold tracking-[-0.03em] md:text-4xl">{mode === "signup" ? "Create your free account" : "Welcome back"}</h1>
      <p className="mt-2 text-base leading-7 text-zinc-600 dark:text-zinc-400">{reason ? SUBLINES[reason] : "It takes a few seconds."}</p>
      <div className="mt-6">
        <Form
          key={mode}
          next={params.get("next") ?? "/"}
          reason={reason as SignUpReason | undefined}
          error={params.get("error")}
          sent={params.get("sent")}
          initialMode={mode}
          modeHref={modeHref}
        />
      </div>
    </>
  );
}
