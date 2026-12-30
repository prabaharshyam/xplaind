"use client";

import { useEffect, useRef, useState } from "react";
import { SIGNUP_EVENT, type SignUpReason } from "@/lib/browser/account-sync";
import { track } from "@/lib/browser/analytics";
import { SignInForm } from "./signin-form";

/**
 * SU-2: one sign-up prompt for the whole site. Anything that needs an account fires
 * the xp:signup event; this opens over the page with every way to sign up, and brings
 * the learner back to the same page afterwards.
 */
export function SignUpDialog() {
  const ref = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState<SignUpReason | null>(null);
  // AC-12: "Sign in" buttons open the same dialog on the sign-in tab.
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [next, setNext] = useState("/");

  useEffect(() => {
    const open = (e: Event) => {
      const detail = (e as CustomEvent<{ reason: SignUpReason; mode?: "signup" | "signin" }>).detail;
      setReason(detail.reason);
      setMode(detail.mode === "signin" ? "signin" : "signup");
      setNext(`${location.pathname}${location.search}`);
      if (!ref.current?.open) ref.current?.showModal();
      if (detail.mode !== "signin") track("signup_prompt", { reason: detail.reason }); // ADS-3
    };
    window.addEventListener(SIGNUP_EVENT, open);
    return () => window.removeEventListener(SIGNUP_EVENT, open);
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="signup-title"
      onClose={(e) => e.target === e.currentTarget && setReason(null)}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="xp-glass-direct rounded-3xl m-auto w-[min(28rem,calc(100vw-2rem))] p-0 text-zinc-900 backdrop:bg-zinc-950/50 backdrop:backdrop-blur-sm dark:text-zinc-100"
    >
      {reason && (
        <div className="max-h-[90vh] overflow-y-auto p-5 sm:p-6">
          <div className="mb-3 flex items-start justify-between gap-3">
            <h2 id="signup-title" className="text-xl font-semibold tracking-tight">
              Sign in or sign up
            </h2>
            <button
              type="button"
              onClick={() => ref.current?.close()}
              className="-mt-1 -mr-1 grid size-10 place-items-center rounded-full text-2xl leading-none hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <span aria-hidden="true">×</span>
              <span className="sr-only">Close</span>
            </button>
          </div>
          <SignInForm key={`${reason}-${mode}`} next={next} reason={reason} initialMode={mode} />
        </div>
      )}
    </dialog>
  );
}
