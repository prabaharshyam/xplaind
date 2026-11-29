import Link from "next/link";
import { getCommunity } from "@/lib/content/community";

// FT-4 (2026-11-29, owner: "copyright text and the email alone in the footer; the rest in terms or other pages"): the
// footer is one line now, so the policies and the pages that used to sit in it live here, on Contact and Terms.
// The menu sheet on phones also lists Contact, Privacy, Terms and Refunds (APP-1), and /explore lists every page.
const LINKS: { href: string; label: string; note: string }[] = [
  { href: "/privacy", label: "Privacy policy", note: "What we keep, and what we never do" },
  { href: "/terms", label: "Terms of use", note: "The rules, in simple English" },
  { href: "/refunds", label: "Refunds and cancellations", note: "Full refund within 7 days" },
  { href: "/disclosure", label: "Affiliate disclosure", note: "How book links work" },
  { href: "/how-we-rank", label: "How we rank", note: "No paid rankings" },
  { href: "/about", label: "About Xplaind", note: "Who builds it, and why" },
  { href: "/contact", label: "Contact", note: "Email, phone and business details" },
  { href: "/explore", label: "All pages", note: "Every part of the site" },
];

/** The policies and company pages, as a short list of links with one line each. */
export function PolicyLinks({ headingId = "policy-links-h" }: { headingId?: string }) {
  const whatsapp = getCommunity().whatsapp_url;
  return (
    <section aria-labelledby={headingId} className="mt-12">
      <h2 id={headingId} className="text-xl font-semibold">
        Policies and more
      </h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {LINKS.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="flex min-h-14 flex-col justify-center rounded-2xl border border-zinc-200 bg-white px-4 py-2 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600">
              <span className="font-medium text-brand-800 dark:text-brand-300">{l.label}</span>
              <span className="text-sm text-zinc-600 dark:text-zinc-400">{l.note}</span>
            </Link>
          </li>
        ))}
        {/* CM-2: straight to the WhatsApp group; there is no separate Community page. */}
        <li>
          <a href={whatsapp || "/community"} target="_blank" rel="noopener noreferrer" className="flex min-h-14 flex-col justify-center rounded-2xl border border-zinc-200 bg-white px-4 py-2 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-600">
            <span className="font-medium text-brand-800 dark:text-brand-300">
              Join the community<span className="sr-only"> on WhatsApp (opens in a new tab)</span>
            </span>
            <span className="text-sm text-zinc-600 dark:text-zinc-400">Ask questions, find study partners</span>
          </a>
        </li>
      </ul>
    </section>
  );
}
