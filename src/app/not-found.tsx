import type { Metadata } from "next";
import Link from "next/link";
import { primaryButton, secondaryButton } from "@/components/ui";
import { NbLabel } from "@/components/notebook";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/** FUN-1: a dry line for the heading. LR-2 (2026-11-20, launch check): a friendly page for a link that leads nowhere, instead of the framework's bare 404. */
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-start justify-center gap-5 px-4 py-16 md:px-6">
      <NbLabel>error 404</NbLabel>
      <h1 className="text-3xl font-semibold tracking-[-0.03em] md:text-4xl">This page hallucinated itself.</h1>
      <p className="text-lg leading-8 text-zinc-700 dark:text-zinc-300">
        We checked. It was never there, or the link is old. Here are the places most people are after:
      </p>
      <div className="flex flex-wrap gap-3">
        <Link href="/interview/simulator" className={primaryButton}>
          Try an AI mock interview
        </Link>
        <Link href="/paths" className={secondaryButton}>
          Choose your AI role
        </Link>
        <Link href="/" className={secondaryButton}>
          Home
        </Link>
      </div>
    </main>
  );
}
