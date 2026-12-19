import type { Metadata } from "next";
import { Suspense } from "react";
import { accountsEnabled } from "@/lib/supabase/config";
import { SignInForm } from "./signin-form";
import { AccountOpensList, SignupPanel } from "./signup-panel";

export const metadata: Metadata = {
  title: "Sign up or sign in",
  description: "Create your Xplaind account with Google, GitHub or email to download roadmaps, take mock interviews and save your progress.",
  robots: { index: false },
};

/** AQ-11: the form, with a panel beside it from 1024 px that shows what the free account opens. */
export default function SignInPage() {
  if (!accountsEnabled())
    return (
      <main className="mx-auto max-w-md px-4 py-10">
        <h1 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">Sign up or sign in</h1>
        <p className="mt-4 leading-7">
          Sign-ups are paused for a short while. Everything on the site is open without an account in the meantime: your
          test result, progress and practice are saved on this device.
        </p>
      </main>
    );
  return (
    <main className="mx-auto max-w-md px-4 py-10 lg:grid lg:max-w-page lg:grid-cols-[minmax(0,28rem)_minmax(0,1fr)] lg:items-start lg:gap-16 lg:px-6 lg:py-12">
      <div className="min-w-0">
        <Suspense>
          <SignInForm />
        </Suspense>
        <AccountOpensList />
      </div>
      <SignupPanel />
    </main>
  );
}
