import { JsonLd } from "@/components/json-ld";
import { NbSection } from "@/components/notebook";
import { goButtonLg } from "@/components/ui";

export type GuideItem = { title: string; text: string };

/**
 * CR-1: under a tool, for someone deciding whether to try it: why it helps, how it works and the questions people ask
 * first. Server-rendered, so search engines and AI answers can read what a tool does even when the tool itself needs
 * JavaScript. Hidden for signed-in learners (.site-only), who came to use the tool.
 */
export function ToolGuide({
  id,
  eyebrow,
  title,
  lead,
  steps,
  benefitsTitle,
  benefits,
  faqTitle,
  faqs,
  cta,
}: {
  id: string;
  eyebrow: string;
  title: string;
  lead: string;
  steps: GuideItem[];
  benefitsTitle: string;
  benefits: GuideItem[];
  faqTitle: string;
  faqs: { q: string; a: string }[];
  /** Back up to the tool itself. */
  cta: { href: string; label: string };
}) {
  const h2 = "mt-3 max-w-3xl text-3xl font-semibold tracking-[-0.03em] text-balance md:text-h1 md:leading-[1.08]";
  const body = "text-base leading-7 text-zinc-700 dark:text-zinc-300";
  return (
    <div className="site-only">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
      <NbSection id={id} labelledBy={`${id}-h`} eyebrow={eyebrow} compact>
        <h2 id={`${id}-h`} className={h2}>
          {title}
        </h2>
        <p className={`mt-4 max-w-2xl md:text-lg md:leading-8 ${body}`}>{lead}</p>
        <ol className="mt-8 grid gap-6 border-t border-zinc-950 pt-6 md:grid-cols-3 md:gap-10 dark:border-white">
          {steps.map((s, i) => (
            <li key={s.title}>
              <span aria-hidden="true" className="font-mono text-sm text-brand-800 dark:text-brand-300">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-1 text-lg font-semibold text-zinc-950 dark:text-white">{s.title}</h3>
              <p className={`mt-1 ${body}`}>{s.text}</p>
            </li>
          ))}
        </ol>
      </NbSection>
      <NbSection labelledBy={`${id}-why-h`} compact>
        <h2 id={`${id}-why-h`} className={h2}>
          {benefitsTitle}
        </h2>
        <ul className="mt-8 grid border-t border-zinc-200 md:grid-cols-2 md:gap-x-12 dark:border-zinc-800">
          {benefits.map((b) => (
            <li key={b.title} className="border-b border-zinc-200 py-5 dark:border-zinc-800">
              <h3 className="text-lg font-semibold text-zinc-950 dark:text-white">{b.title}</h3>
              <p className={`mt-1 ${body}`}>{b.text}</p>
            </li>
          ))}
        </ul>
      </NbSection>
      <NbSection labelledBy={`${id}-faq-h`} eyebrow="questions" compact>
        <h2 id={`${id}-faq-h`} className={h2}>
          {faqTitle}
        </h2>
        <div className="mt-8 max-w-4xl border-t border-zinc-950 dark:border-white">
          {faqs.map((f) => (
            <details key={f.q} className="group border-b border-zinc-200 py-2 dark:border-zinc-800">
              <summary className="flex min-h-11 cursor-pointer list-none items-center gap-4 font-semibold transition-colors hover:text-brand-800 md:text-lg dark:hover:text-brand-300 [&::-webkit-details-marker]:hidden">
                <span className="flex-1">{f.q}</span>
                <span aria-hidden="true" className="text-xl text-zinc-500 transition-transform duration-200 group-open:rotate-45 dark:text-zinc-400">
                  +
                </span>
              </summary>
              <p className={`mt-1 mb-3 max-w-3xl ${body}`}>{f.a}</p>
            </details>
          ))}
        </div>
        <a href={cta.href} className={`${goButtonLg} mt-8`}>
          {cta.label}
        </a>
      </NbSection>
    </div>
  );
}
