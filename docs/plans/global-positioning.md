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

## Batch 2: domain (GL-3), after the owner buys xplaind.app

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

## Batch 4 onward: lessons and interview questions (mixed)

220 lessons and about 574 interview questions mention India (cities, companies, rupee prices, lakh salaries). For each, keep the Indian example and add a global one where it helps; show prices in USD with INR alongside, each with its check date. About 20 lessons per batch, fact-checked, with translations updated to match. Content-only branches skip preview builds (CO-3), so these batches cost no Vercel previews; production builds once per merge.
