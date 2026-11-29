import { BUSINESS } from "@/lib/business";

// FT-4 (2026-11-29, owner: "copyright text and the email id alone in the footer; the rest in terms and conditions or
// other pages"). One line. The policies and company pages are on Contact and Terms (PolicyLinks), the menu sheet on
// phones lists Contact, Privacy, Terms and Refunds, and /explore lists every page. This replaces FT-2's full footer.
// The copyright names the business (BIZ-1: payment gateways expect it); the GST number and phone are on Contact.

/** The site footer: the copyright and the contact email, and nothing else. */
export function SiteFooter() {
  return (
    <footer className="site-footer relative mt-16 border-t border-zinc-200 bg-[var(--hero)] text-sm dark:border-white/10 dark:bg-[#071a1d]">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-5 text-zinc-700 sm:flex-row sm:items-center sm:justify-between md:px-6 dark:text-zinc-300">
        <p className="inline-flex min-h-11 items-center">
          © Xplaind, a brand of {BUSINESS.legalName}
        </p>
        <a href={`mailto:${BUSINESS.email}`} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700">
          {BUSINESS.email}
        </a>
      </div>
    </footer>
  );
}
