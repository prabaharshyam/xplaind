"use client";

import { useSearchParams } from "next/navigation";
import { SignInForm as Form } from "@/components/account/signin-form";
import type { SignUpReason } from "@/lib/browser/account-sync";

const REASON_IDS = ["pdf", "interview", "progress", "practice", "tools", "library"] as const;
type PageReason = (typeof REASON_IDS)[number];

/** AQ-11: the line under the heading says why the visitor came. */
const SUBLINES: Record<PageReason, string> = {
  pdf: "Download any roadmap as a PDF.",
  interview: "Start your free practice interview with Zarina.",
  progress: "Save your progress on every device.",
  practice: "Keep your practice scores.",
  tools: "Try the AI tools.",
  library: "Open the research papers and books.",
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
      <h1 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">{mode === "signup" ? "Create your free account" : "Welcome back"}</h1>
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
