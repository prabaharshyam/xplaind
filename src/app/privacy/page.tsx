import { AdChoiceButton } from "@/components/ad-consent";
import { adTagsOn } from "@/lib/ads";
import { analyticsKey } from "@/lib/browser/analytics";
import type { Metadata } from "next";
import Link from "next/link";
import { PixelSwitch } from "@/components/pixel-notice";
import { PageHero } from "@/components/page-hero";
import { BUSINESS } from "@/lib/business";
import { paymentProvider, providerName } from "@/lib/billing/config";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Privacy policy",
  description: "What Xplaind stores, why, who processes it, how long it is kept and how to delete it. No ads on the site, and Meta's cookies only if you come from one of our ads.",
  path: "/privacy",
});

const UPDATED = "31 December 2026";

const contact: string = BUSINESS.email;

const H2 = "mt-12 text-2xl font-semibold tracking-tight";
const P = "mt-3 leading-7 text-zinc-800 dark:text-zinc-200";
const A = "font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300";

const STORED: [string, string, string][] = [
  [
    "Your progress without an account",
    "Lessons you mark, test results, flashcards, the text of files you open in Study from my notes & books (kept as study sets so you can come back to them), your weekly plan, your interview prep plan and settings. A job post you paste into your interview prep plan, the kind of company, and any questions written for it also stay here; they are never saved to an account.",
    "Only in your browser. It never reaches our servers. Clear your browser's site data to remove it.",
  ],
  [
    "Your account (18 and over only)",
    "Email address, the role you chose, weekly hours, level, lesson progress, how a lesson felt when you tell us, test attempts, practice ratings, your interview prep plan (the interview date, role, experience and minutes a day you chose), and, if you opt in to the Monday emails under “Stay on track”, that choice with your email so we can send one email a week for 13 weeks (stop any time with the link in each email). If you opt in to the daily interview prep email, that choice with your email, so we can send one email each morning until your interview (stop any time with the link in each email). If you sign in with Google or GitHub, we receive your email and name from them.",
    "Until you delete your account in Settings, which removes all of it at once.",
  ],
  [
    "Sign-in timeout (accounts only)",
    "A small cookie on this site with the time of your last visit. It is never sent anywhere else and is not used for tracking.",
    "So we can sign you out after 7 days away, or 30 days after you signed in, whichever comes first. It lasts 30 days.",
  ],
  [
    "A roadmap PDF request",
    "Name, email, experience and, only if you give it, a phone number, with the consent you ticked.",
    "To send that roadmap's updates and tips. Kept until you ask us to delete it. Under-18s get the PDF without giving any details.",
  ],
  [
    "AI helper use",
    "For accounts: how many AI requests you made each day and their size, to keep within daily limits. For visitors without an account: the same counts under a short code made from your network address that changes every day; the address itself is not stored.",
    "Counts are kept to enforce limits and our monthly spending cap. What you type into the AI tutor, resume review or book helper is not saved by us. Pictures from your notes are not saved either.",
  ],
  [
    "Pro pass payments (18 and over only)",
    `The pass you bought, its price, the date, our order number, ${providerName()}'s payment reference, and when your pass ends. Your mobile number goes to ${providerName()} for the payment and is not stored by us. We never see or store card, UPI or bank details.`,
    "Kept for 8 years for tax and accounting, as the law requires. If you delete your account, the record stays but is no longer linked to you.",
  ],
  [
    "AI interview reports (accounts only)",
    "The report of each AI voice interview you finish: the role, the date, your scores, the feedback, and short quotes of your own answers that the report uses as evidence. Not the full transcript, your voice or a job description you pasted.",
    "So you can reopen a report, see your progress and practise an answer again. Kept until you delete the report (My interviews, Delete this report) or your account.",
  ],
  [
    "Interview readiness and projects (accounts only)",
    "The score of each mock interview review, each AI voice interview and each AI repository check (never your code), the role or project, how many questions you answered, the date, and the link you gave to each guided project you submit. Apart from the AI interview reports above: not your answers, the interview transcript, your voice, a job description you pasted, your write-up or the README.",
    "To show your readiness trend and decide certificates. Deleted with your account; remove a project link from its project page.",
  ],
  [
    "Public profile and certificates (accounts only, your choice)",
    "If you turn on a public profile: the handle, name and headline you choose, the projects you submit with their links and the score of any repository check you passed, and the score card of each mock interview you share. If you claim a certificate: the name on it, the role and the date. Anyone with the link can see these pages; search engines are asked not to list them.",
    "Until you turn the profile off or delete your account. A certificate stays verifiable until you delete your account.",
  ],
  [
    "Proof Sprint (accounts only)",
    "If you join a Proof Sprint: the sprint date, your field and the project you chose, the one line you write each week about what you shipped, and, when you ship, your demo and code links, your write-up and the 2 or 3 numbers you measured. A public proof page shows the project, your write-up, numbers and links, your public-profile name if that profile is on, and the score and verdict of a defence interview, never its feedback or quotes. The page exists only while you switch it on; anyone with its link can see it, and search engines are asked not to list it. If you opted in to the Monday or daily prep emails, the sprint emails go to that address and stop with the same link.",
    "To run your sprint and show your proof page. Turn the page off any time on your sprint page; everything is deleted with your account.",
  ],
  [
    "A batch enquiry (colleges and companies)",
    "The organisation, its kind, your name, work email, phone only if you give it, the number of learners, your note and the consent you ticked.",
    "To reply with a quote. Kept until you ask us to delete it.",
  ],
  [
    "Visits from our Facebook and Instagram ads",
    "Only if you open Xplaind from one of our paid ads there: the pages you visit, and whether you sign up, start a checkout or buy a pass (which pass, the amount and, for a purchase, our order number, so it is counted once). These go to Meta with its own cookie number, your network address and browser details. We never send your name, email, phone number or anything you type.",
    "To learn which ads work, and to show you our ads again on Facebook and Instagram for up to 30 days after the last visit we sent to Meta. Sending stops 7 days after you last opened one of our ads. Meta's cookies on this site last up to 90 days, or until you turn them off below.",
  ],
  [
    "Course link clicks",
    "Which course was opened, from which lesson. No user id and no network address.",
    "To learn which picks help. Kept as plain counts.",
  ],
];

const PROCESSORS: [string, string][] = [
  ["Vercel", "Hosts the website."],
  ["Supabase", "Stores accounts and the data above, and sends sign-in emails."],
  ["Google and GitHub", "Only if you choose to sign in with them."],
  [
    paymentProvider() === "razorpay" ? "Razorpay" : "Cashfree Payments",
    "Takes payments for Pro passes, only if you buy one. It receives the amount, your email and mobile number, and handles your UPI, card or bank details itself.",
  ],
  ["Anthropic", "Writes AI answers. It receives only the text of that request, such as your question, your code and its error, your resume text, or a job post you ask it to write interview questions from, when you press the button. If you are a Pro learner and choose to have the picture pages of your notes read, those pages, drawn as small images, are sent to it too, and only those pages. In the AI voice interviewer (Pro, and one free interview per account), it receives the text of what you said (the transcript), never your voice, and, if you paste one, the job description and the company name you typed, to plan the questions. In a design review it also receives the summary of your design that you paste. We do not store the job description or the summary."],
  ["Sarvam AI", "Runs the AI voice interviewer's voice (Pro, and one free interview per account). It turns your spoken answers into text, receiving short recordings of them while you answer, and it speaks the interviewer's lines, which can quote what you said. Xplaind does not keep the recordings (Sarvam handles them under its own terms); we store only your score."],
  ["YouTube", "Plays videos inside lessons from its privacy-enhanced (no-cookie) player, and only after you press play."],
  ...(analyticsKey()
    ? ([["PostHog", "Counts page visits and a few steps, such as starting the placement test, signing up or buying a pass, without cookies and without anything that identifies you or your device."]] as [string, string][])
    : []),
  ["Meta (Facebook and Instagram)", "With its Pixel, measures our ads there and shows them again to people who came from one of those ads, and no one else. Meta can link the visit to your Facebook or Instagram account and use it under its own privacy policy."],
  // ADS-5: only while its id is set.
  ...(adTagsOn()
    ? ([["Google Ads", "Only if you press Allow: measures our ads and shows them again to people who visited. It receives the pages you open here, whether you signed up or bought a pass, what you paid and the order number, its own cookies, your network address and the kind of browser. We never send it your name, email, answers or anything you type."]] as [string, string][])
    : []),
  ["jsDelivr", "Delivers the Python engine for the code playground the first time you press Run. Your code runs in your browser and is not sent anywhere."],
];

/** PV-3: every processor, the purpose and retention of each kind of data, and how to delete it. */
export default function PrivacyPage() {
  return (
    <main>
      <PageHero
        theme="security"
        shape="shield"
        icon="shield"
        eyebrow="Privacy"
        title="Privacy policy"
        lead="The short version: no ads on the site and nothing sold. If you come from one of our Facebook or Instagram ads, Meta's cookies measure our ads and help us show you more of them, and you can turn them off. Without an account, your progress never leaves your device."
      >
        <p className="text-sm text-zinc-700 dark:text-zinc-300">Last updated {UPDATED}.</p>
      </PageHero>

      <div className="mx-auto max-w-3xl px-4 pt-4 pb-16 md:px-6">
        <h2 className={H2}>Who we are</h2>
        <p className={P}>
          Xplaind (xplaind.app) is a brand of {BUSINESS.legalName} (GSTIN {BUSINESS.gstin}), which is responsible for your data. Contact us at{" "}
          <a href={`mailto:${BUSINESS.email}`} className={A}>
            {BUSINESS.email}
          </a>{" "}
          or {BUSINESS.phone}.
        </p>

        <h2 className={H2}>What we store, why and for how long</h2>
        <ul className="mt-5 flex flex-col gap-4">
          {STORED.map(([what, data, why]) => (
            <li key={what} className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
              <h3 className="text-lg font-semibold">{what}</h3>
              <p className="mt-2 leading-7 text-zinc-800 dark:text-zinc-200">
                <span className="font-medium">What: </span>
                {data}
              </p>
              <p className="mt-1 leading-7 text-zinc-700 dark:text-zinc-300">
                <span className="font-medium">Why and how long: </span>
                {why}
              </p>
            </li>
          ))}
        </ul>
        <p className={P}>We never ask for a photo, a government ID or your precise location, and we never sell or rent your data.</p>

        <h2 className={H2}>Who processes it</h2>
        <dl className="mt-5 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          {PROCESSORS.map(([name, why]) => (
            <div key={name} className="grid gap-1 p-4 sm:grid-cols-[10rem_1fr] sm:gap-4">
              <dt className="font-semibold">{name}</dt>
              <dd className="leading-7 text-zinc-700 dark:text-zinc-300">{why}</dd>
            </div>
          ))}
        </dl>

        <h2 id="cookies" className={`${H2} scroll-mt-24`}>Cookies and analytics</h2>
        <p className={P}>
          We show no ads on Xplaind. We do advertise on Facebook and Instagram, and if you open the site from one of those ads we use
          Meta&apos;s Pixel, which sets cookies, to see which ads work and to show you our ads again. In India it is on when you arrive and a
          small notice lets you turn it off. In Europe and the UK it stays off unless you say yes. Everywhere else, and for anyone who finds Xplaind another way, it is
          never loaded. If your browser sends the Global Privacy Control signal, it stays off. If you turn Meta&apos;s cookies off, we stop
          sending your visits at once. Meta may still show you our ads for up to 30 days, from visits already sent. You can also limit this
          in your Facebook or Instagram ad settings.
        </p>
        <PixelSwitch />
        {adTagsOn() && (
          <p className={P}>
            We also advertise with Google. It may set cookies here only if you press Allow when we ask. They tell us which ad brought someone who signed up or bought a pass, and let us show Xplaind again to
            people who visited. Before you choose, and if you choose No thanks, nothing of Google&apos;s loads. Change your mind any time with <AdChoiceButton className={A} />: No thanks removes its cookies from this
            site. If you are under 18, please choose No thanks.
          </p>
        )}
        <p className={P}>
          {analyticsKey()
            ? "We use PostHog in its cookie-free mode to count visits: which pages are read, which site sent you there, your country and the kind of device. It stores nothing in your browser, gets no name, account or device identifier, and keeps only the page address, without anything after the question mark except the name of the campaign that brought you here. "
            : "We use no analytics scripts. "}
          If you make an account, a sign-in cookie keeps you signed in. Your
          progress and settings without an account live in your browser&apos;s own storage, which only this site can read. If you open a
          friend&apos;s invite link, a cookie remembers their code for 30 days so your first pass gets the friend discount.
        </p>
        <p className={P}>
          To see whether the site works, we count a few steps each day: sign-ups, first lessons finished, AI trial turns used, visits to the
          pricing page, checkouts started, purchases and invite-link visits. Each is one number per day, with nothing about who did it: no
          name, no account, no device or network address.
        </p>

        <h2 className={H2}>Under 18</h2>
        <p className={P}>
          Accounts are for people aged 18 and over. Anyone younger can use everything that does not need an account, and nothing about them is
          stored on our servers. Our ads are for people aged 18 and over. If you are under 18 and came from one of them, please turn
          Meta&apos;s cookies off above.
        </p>

        <h2 className={H2}>Your choices</h2>
        <ul className="mt-3 list-disc space-y-2 pl-6 leading-7 text-zinc-800 dark:text-zinc-200">
          <li>
            Delete your account and everything saved with it from{" "}
            <Link href="/settings" className={A}>
              Settings
            </Link>
            .
          </li>
          <li>
            Ask for a copy of your data, a correction, an end to our emails, or deletion of a roadmap PDF request
            {contact ? (
              <>
                {" "}
                by writing to{" "}
                <a href={`mailto:${contact}`} className={A}>
                  {contact}
                </a>
              </>
            ) : (
              " by replying to any email we sent you"
            )}
            .
          </li>
        </ul>

        <h2 className={H2}>Changes</h2>
        <p className={P}>If this policy changes, the date at the top of this page changes with it.</p>
        <p className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
          See also our{" "}
          <Link href="/terms" className={A}>
            terms of use
          </Link>{" "}
          and{" "}
          <Link href="/disclosure" className={A}>
            affiliate disclosure
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
