import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/skeleton";
import { secondaryButton, textLink } from "@/components/ui";
import { sprintLabel } from "@/lib/sprint/dates";
import { publicProof } from "@/lib/sprint/public-proof";
import { siteUrl } from "@/lib/site";
import { ShareOnLinkedIn } from "./share-button";

// SP-7: a learner's shipped Proof Sprint project. Shown only while the learner has it switched on;
// anyone with the link can open it, and search engines are asked not to list it (owner, 15 Dec 2026).
export const metadata: Metadata = {
  title: "Proof Sprint project",
  description: "A project built and shipped in a 30-day Xplaind Proof Sprint: the problem, how it was built, the numbers measured and the links.",
  robots: { index: false, follow: false },
};

const UGC = "noopener noreferrer nofollow ugc";

async function Proof({ params }: { params: PageProps<"/proof/[id]">["params"] }) {
  const data = await publicProof((await params).id);
  if (!data) notFound();
  const { proof, projectTitle, name, interview } = data;
  return (
    <>
      <p className="font-mono text-sm tracking-widest text-zinc-500 uppercase dark:text-zinc-400">Proof Sprint · Xplaind</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance md:text-4xl">{projectTitle}</h1>
      <p className="mt-2 text-zinc-700 dark:text-zinc-300">
        {name ? <>Built by {name} in a 30-day Proof Sprint</> : "Built in a 30-day Proof Sprint"}
        {/* SP-1: sprints start whenever the learner joins, so the page names the day it shipped. */} · shipped {sprintLabel(proof.shippedOn).replace(/^\w+ /, "")}
      </p>

      <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3" aria-label="Measured results">
        {proof.numbers.map((n, i) => (
          <li key={`${i}-${n.label}`} className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-3xl font-semibold tabular-nums break-words">{n.value}</p>
            <p className="mt-1 text-sm leading-6 text-zinc-700 dark:text-zinc-300">{n.label}</p>
          </li>
        ))}
      </ul>

      <section aria-labelledby="writeup-h" className="mt-10">
        <h2 id="writeup-h" className="text-lg font-semibold">
          The problem and how it was built
        </h2>
        <p className="mt-3 leading-7 break-words whitespace-pre-line text-zinc-800 dark:text-zinc-200">{proof.writeup}</p>
      </section>

      {(proof.demoUrl || proof.repoUrl) && (
        <div className="mt-8 flex flex-wrap gap-3">
          {proof.demoUrl && (
            <a href={proof.demoUrl} target="_blank" rel={UGC} className={secondaryButton}>
              Open the demo
            </a>
          )}
          {proof.repoUrl && (
            <a href={proof.repoUrl} target="_blank" rel={UGC} className={secondaryButton}>
              Read the code
            </a>
          )}
        </div>
      )}

      {interview && (
        <section aria-labelledby="defence-h" className="mt-10 rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
          <h2 id="defence-h" className="text-lg font-semibold">
            Defended in an AI mock interview
          </h2>
          <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-2">
            <p>
              <span className="text-5xl font-semibold tabular-nums">{interview.score}</span>
              <span className="text-lg text-zinc-600 dark:text-zinc-400"> / 100</span>
            </p>
            {interview.verdict && <p className="rounded-full bg-brand-50 px-4 py-1.5 font-medium text-brand-900 dark:bg-brand-950 dark:text-brand-100">{interview.verdict}</p>}
          </div>
          <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">An AI interviewer asked about this project out loud and scored the answers. It is practice, not a hiring decision.</p>
        </section>
      )}

      <div className="mt-10">
        <ShareOnLinkedIn url={`${siteUrl()}/proof/${proof.id}`} />
      </div>
      <p className="mt-8 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        What is a Proof Sprint?{" "}
        <Link href="/sprint" className={textLink}>
          Build and ship one AI project in 30 days
        </Link>
        . Links on this page go to sites the learner chose; Xplaind does not check them.
      </p>
    </>
  );
}

export default function ProofPage({ params }: PageProps<"/proof/[id]">) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <Suspense fallback={<Skeleton label="Loading the project…" />}>
        <Proof params={params} />
      </Suspense>
    </main>
  );
}
