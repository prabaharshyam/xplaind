# Global positioning (GL-1 to GL-4)

Started 14 Dec 2026. Owner: "I want to change the positioning of Xplaind to International, and remove India positioning ... In India, people don't pay for apps and websites, especially for learning. So we need to change our positioning - it's for a global audience - update the content, copies."

## Owner decisions (14 Dec)

| Question | Decision |
| --- | --- |
| Payments | Keep Razorpay and add US dollars (not Paddle or Lemon Squeezy, which would handle overseas VAT as merchant of record) |
| Currency | India sees and pays rupees; everyone else sees and pays US dollars |
| Prices | ₹249 / ₹999 / ₹1,499 in India; $12 / $49 / $79 elsewhere (30 days, 6 months, 12 months). The 7-day pass stays withdrawn (PAY-19) |
| Indian languages | Keep the Tamil, Hindi, Hinglish and Tanglish lessons and keep promoting them |
| Lessons and questions | Mixed: keep Indian examples, add global ones; prices in USD with INR alongside |
| Domain | xplaind.app becomes the main address; xplaind.in redirects to it permanently |

## Batch 1: done (GL-1, GL-2)

- Site copy, titles, descriptions and structured data for a global audience; no "built in India" claims.
- The AI tutor, resume reviewer and interviewer no longer assume an Indian learner; the house style uses everyday examples and local ones only for learners in India.
- The 6-month pass is the "Job-hunt pass".
- Two currencies, off until `NEXT_PUBLIC_USD_PRICES=1`.

## Owner actions before US dollar prices go live

1. Razorpay dashboard: Settings, Payment methods, enable International payments (Razorpay reviews it; the fee on international cards is about 3% plus currency conversion).
2. With your CA: file a GST Letter of Undertaking (LUT) so export sales are zero-rated, and decide how to handle EU and UK VAT on digital sales to consumers (both apply from the first sale; a merchant of record such as Paddle would handle it for you).
3. Vercel: set `NEXT_PUBLIC_USD_PRICES=1` for Production and redeploy (it is read at build).

## Batch 2: domain (GL-5, was planned as GL-3), after the owner buys xplaind.app

Started 18 Dec: domain bought on Vercel, attached to the project, code moved. Remaining steps for the owner: docs/HANDOVER.md section 12, 0g.

1. Buy xplaind.app (about $15 to $20 a year; .app needs HTTPS, which Vercel provides).
2. Vercel: add xplaind.app and www.xplaind.app to the project; make xplaind.app the primary domain; set xplaind.in and www.xplaind.in to redirect there with 308.
3. Vercel: set `NEXT_PUBLIC_SITE_URL=https://xplaind.app` and redeploy, so the sitemap, canonical links and share cards use the new address.
4. Code: replace hard-coded "xplaind.in" in copy (receipts, emails, About, video end cards, the IndexNow key path), update Supabase Auth's site URL and redirect URLs, Google and GitHub sign-in callback URLs, Razorpay's webhook URL, and Resend's sending domain.
5. Google Search Console: add xplaind.app and use Change of Address from xplaind.in; submit the new sitemap; run IndexNow.

## Batch 3: global data (GL-4)

- /jobs: salary ranges for the US, UK and Europe next to India, each sourced and dated (RM-6 style), and a region switch. Needs research; no invented figures.
- Home "Why now": global AI job market figures from sourced reports, dated.
- Books: Amazon links for other countries (Amazon.com and .co.uk affiliate programmes) beside Amazon India.
- Blog guides with "in India" in the title: keep (they rank), add global versions.

## Batch 4 onward: lessons and interview questions (superseded: see "one global text for everyone" below)

220 lessons and about 574 interview questions mention India (cities, companies, rupee prices, lakh salaries). For each, keep the Indian example and add a global one where it helps; show prices in USD with INR alongside, each with its check date. About 20 lessons per batch, fact-checked, with translations updated to match. Content-only branches skip preview builds (CO-3), so these batches cost no Vercel previews; production builds once per merge.

## Update, 14 Dec: one global text for everyone (owner)

Owner: "Let's have only one site with global content." Asked whether India should keep seeing today's Indian text, the owner chose **the same global text for everyone**. So lessons, interview and placement questions, and the other content are rewritten once, for all visitors. (Superseded 18 Dec: the owner chose "Switch to global" for the translations too, GL-1c.) The Tamil, Hindi, Hinglish and Tanglish translations keep their Indian examples for now (their readers are Indian); they must keep the English structure (the same ## parts, figures, diagrams, flashcards and Try it questions), which the validator checks. Rendered explainer videos already use global examples, so their scripts are left alone.

Held for the owner (topic is India itself): the lessons "AI careers in India" (B1/ai-careers-india), "AI rules in India and abroad" (B1/ai-rules-india-abroad) and "AI in Indian languages" (I2/ai-in-indian-languages), and the two India blog guides.

Owner decision (14 Dec, "go with your suggestion"): "AI careers in India" becomes "AI careers around the world", with India as one of the job markets; "AI rules in India and abroad" becomes "AI rules around the world", keeping India as one country covered; "AI in Indian languages" stays as it is (it teaches something true about AI in languages other than English); the two India blog guides stay (they bring search traffic from India). Lesson file names, ids and web addresses do not change.

### Rewriting rules (every batch)

1. **Change only what is India-specific**, plus anything that depends on it (totals, table rows, figure numbers, quiz answers and explanations, code output, check questions). Do not touch the rest of the text.
2. **Money.** Illustrative amounts (made-up business figures) become US dollars at about ₹88 = $1, rounded to natural numbers, and every sum, ratio and percentage built on them is recomputed so the arithmetic is still right. Real prices that came from US dollars (model APIs, cloud, SaaS) go back to their original dollar figure, keeping the "as of" check date (RM-6); drop the rupee conversion line. A real price that exists only in rupees is shown as "$X (₹Y)", keeping its check date.
3. **Places and companies.** Indian cities become a neutral description ("a regional bank", "a hospital network") or, now and then, a city elsewhere; never make up facts about a real company. Indian firms named as examples become a description ("a large IT services firm"). Cloud regions: name the idea ("a region inside the country") or a non-India example.
4. **India-only things.** UPI becomes an instant or card payment; Aadhaar a national ID number; PAN a tax ID; GST "sales tax or VAT"; IPL finals or festive sales "big sports finals or holiday sales"; lakh and crore become thousands and millions. Indian law (DPDP Act, RBI, SEBI) stays only where the lesson teaches regulation, beside the EU AI Act and GDPR; elsewhere make it generic ("local data protection law").
5. **People's names.** Keep a mix from around the world; change about half of the Indian names so a cast is not all Indian.
6. **Structure stays.** Same ids, slugs, front-matter keys, ## parts, figures, diagrams, flashcards, Try it questions and code blocks; code must still run and print what the text says.
7. **No new facts.** No invented statistics, salaries or prices. Where an Indian statistic cannot be generalised truthfully, describe the point without the number.

Owner decision (14 Dec): labour costs in worked examples are rescaled to typical global levels instead of converted at the exchange rate (a straight conversion gave $3 to $7 an hour, which reads as implausible abroad). Reference levels, fully loaded: support and operations staff $30/hour ($5,000/month); analysts, loan officers and similar $40/hour; engineers $60/hour ($10,000/month); senior engineers and consultants $90/hour; managers $70/hour; doctors and lawyers $120/hour. Every dependent total, ROI and payback is recomputed. Real salary data labelled as India's stays as it is.
