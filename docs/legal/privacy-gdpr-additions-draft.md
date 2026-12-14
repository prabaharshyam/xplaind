# DRAFT: privacy policy additions for learners in the EU and UK (GL-1)

Status: **draft for the owner's lawyer. Not legal advice. Not published.** Written 14 Dec 2026 after the move to a global audience. The live policy (src/app/privacy/page.tsx) already says what is stored, why, how long and how to delete it, has no tracking cookies and admits 18+ only. The EU and UK GDPR also require the items below. Text in [square brackets] must be checked or filled in by the owner or lawyer before anything goes live.

## 1. Who is responsible (controller)

> Xplaind is run by [ZEREH Ventures, legal form], [registered address], India. We decide how your personal data is used, so we are its "controller". Contact for anything about your data: hello@xplaind.in [or a dedicated privacy address].

## 2. Our legal basis for each use (GDPR Article 6)

The live policy's table of uses gets one more column, "Legal basis":

| Use | Legal basis (proposed) |
| --- | --- |
| Your account, progress, plans, interview reports, readiness, certificates | Performance of our contract with you (Art. 6(1)(b)) |
| Sign-in timeout cookie | Strictly necessary for the service; contract and legitimate interest in security (6(1)(b), (f)) |
| Roadmap PDF emails, updates and tips | Your consent, which you can withdraw at any time (6(1)(a)) |
| AI usage counts and limits, network-address code for visitors | Legitimate interest in preventing abuse and controlling cost (6(1)(f)) |
| Pro pass payment records | Contract (6(1)(b)) and our legal duty to keep tax records (6(1)(c)) |
| Batch enquiries | Steps you asked for before a contract (6(1)(b)) |
| Cookieless page counts and course-click counts | Legitimate interest in improving the site; no identifiers (6(1)(f)) |
| Public profile and certificates | Your choice (consent, 6(1)(a)) |

## 3. Data sent outside the EU or UK (Chapter V)

> Some of the services we use process data outside the EU and UK, including in India and the United States. Where a country has no EU or UK "adequacy" decision, the transfer relies on the European Commission's Standard Contractual Clauses (and the UK Addendum) in our agreements with those services [or the provider's certification under the EU-US Data Privacy Framework].

List each processor with its location and safeguard [owner to confirm each from the provider's data processing agreement]:

| Service | What it does | Where data is processed | Safeguard |
| --- | --- | --- | --- |
| Supabase | Accounts and stored data | [project region] | [DPA + SCCs] |
| Vercel | Hosting | [regions: sin1 and edge] | [DPA + SCCs / DPF] |
| Anthropic | AI answers | [US] | [DPA + SCCs / DPF] |
| Sarvam AI | AI interviewer voice | India | [DPA + SCCs] |
| Razorpay | Payments | India | [DPA + SCCs] |
| Resend | Email | [US] | [DPA + SCCs / DPF] |
| Google, GitHub | Optional sign-in | [US] | [DPF] |
| YouTube (no-cookie) | Videos, after you press play | [US] | [Google's terms] |

## 4. Your rights

> You can ask us to: see the data we hold about you and get a copy (Settings, Export my data gives it as a file); correct it; delete it (Settings, Delete account removes it at once); restrict or object to how we use it; and move it to another service. Where we rely on your consent, you can withdraw it at any time; this does not affect what we did before. Write to [privacy contact]; we answer within one month. If you are not happy with our answer, you can complain to your data protection authority: in the EU, the authority in your country; in the UK, the Information Commissioner's Office (ico.org.uk).

## 5. Automated decisions

> The AI interviewer and review tools score your practice answers to help you improve. These scores have no legal or similarly significant effect on you (they do not decide a job, a loan or anything else), so they are not "automated decisions" under GDPR Article 22. [Lawyer to confirm.]

## 6. Representative in the EU and UK (Articles 27, UK GDPR 27)

Because Xplaind now markets to and sells to people in the EU and UK and has no office there, GDPR Article 27 likely requires a named **representative in the EU** and one **in the UK**, unless processing is "occasional" and low-risk. [Lawyer to decide. Representative services cost roughly a few hundred euros a year; this is the main cost item here.]

> Our representative in the EU: [name, address, email]. In the UK: [name, address, email].

## 7. Children

No change needed: accounts are 18+ only and under-18s store nothing on our servers (PV-2), which is stricter than GDPR (16, or 13 to 16 by country) and US COPPA (13).

## 8. Not needed now (for the lawyer's check)

- **US state privacy laws (e.g. California CCPA/CPRA):** apply above revenue or data-volume thresholds (for CCPA, about US$26.6 million revenue, or data on 100,000 or more California residents a year). Xplaind is below these today; review yearly.
- **Cookie consent banner:** not needed while the site uses only the strictly necessary sign-in cookie and cookieless analytics. Adding any tracking or marketing cookie would require one.

## Owner actions

1. Fill in the bracketed items from each provider's data processing agreement.
2. Have a lawyer review sections 2, 3, 5 and 6.
3. Then ask Claude to publish the approved text on /privacy (one code change, one production build).
