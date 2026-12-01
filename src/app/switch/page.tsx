import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/art/icons";
import { textLink } from "@/components/ui";
import { getSwitches } from "@/lib/content";

export const metadata: Metadata = {
  title: "Move into AI from your current IT job: a path for your role",
  description:
    "Working in infrastructure, testing, support or development? See which AI roles fit you, what you already know, what to learn, and how long it takes alongside your job. No coding background needed to start.",
  alternates: { canonical: "/switch" },
};

/** SW-1: choose the field you work in today. */
export default function SwitchPage() {
  const fields = getSwitches();
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 md:px-6 md:py-14">
      <p className="font-mono text-xs tracking-widest text-zinc-600 uppercase dark:text-zinc-400">Your path into AI</p>
      <h1 className="mt-3 text-3xl leading-tight font-semibold tracking-tight text-balance md:text-5xl">Already working in IT? Start your AI career from the job you have.</h1>
      <p className="mt-5 text-lg leading-8 text-zinc-800 dark:text-zinc-200">
        Choose the work you do today. You get the AI roles that fit you, the skills you already have, what to learn next, and how long it takes alongside your job, even if you have never written code.
      </p>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {fields.map((w) => (
          <li key={w.id}>
            <Link href={`/switch/${w.id}`} className="flex h-full flex-col gap-1 rounded-2xl bg-white p-5 ring-1 ring-zinc-200 hover:ring-brand-700 dark:bg-zinc-900 dark:ring-zinc-800 dark:hover:ring-brand-300">
              <span className="flex items-center justify-between gap-3 text-lg font-semibold">
                {w.field} <Icon name="send" size={16} />
              </span>
              <span className="text-sm leading-6 text-zinc-700 dark:text-zinc-300">{w.titles.slice(0, 4).join(", ")}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 leading-7">
        Work in another field? More are coming. Meanwhile,{" "}
        <Link href="/paths" className={textLink}>
          compare all AI roles
        </Link>{" "}
        or{" "}
        <Link href="/start" className={textLink}>
          take the level check
        </Link>
        .
      </p>
    </main>
  );
}
