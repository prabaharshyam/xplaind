import type { Metadata } from "next";
import { Suspense } from "react";
import { SignUpDialog } from "@/components/account/signup-dialog";
import { UpgradePrompt } from "@/components/billing/upgrade-prompt";
import { OfferPopup } from "@/components/billing/offer-popup";
import { proOpen } from "@/lib/billing/config";
import { RenewalNoteCard } from "@/components/billing/renewal-note";
import { MotionEffects, PageEnter } from "@/components/motion/motion-effects";
import { SiteMotion } from "@/components/motion/site-motion";
import { SiteFooter } from "@/components/site-footer";
import { NavProgress } from "@/components/nav-progress";
import { PixelNotice } from "@/components/pixel-notice";
import { PageLoader } from "@/components/page-loader";
import { SkipLink } from "@/components/skip-link";
import { PageLoaderControl } from "@/components/page-loader-control";
import { ChaiMode } from "@/components/chai-mode";
import { SiteHeader } from "@/components/site-header";
import { PhoneTabBar } from "@/components/phone-tab-bar";
import { AppFrameSync, AppRail } from "@/components/app-frame";
import { Toaster } from "@/components/toast";
import { APP_SCRIPT, FOCUS_SCRIPT } from "@/lib/app-frame";
import { PASS_SCRIPT } from "@/lib/browser/pro-pass";
import { CURRENCY_SCRIPT } from "@/lib/billing/currency-script";
import { usdPricesOn } from "@/lib/billing/plans";
import { allowIndexing } from "@/lib/indexing";
import { siteUrl } from "@/lib/site";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import localFont from "next/font/local";
import "./globals.css";
import { AdConsent } from "@/components/ad-consent";
import { adTagsOn } from "@/lib/ads";
import { JoinedPing } from "@/components/funnel-ping";
import { THEME_SCRIPT } from "@/lib/browser/theme";

// BR-14 (2026-12-13, owner: titles did not look bold and the site looked dull; "change the font to the one we have in
// cvtweak.in", then, after comparing, Geist Sans for text): headings in Cabinet Grotesk, the bold grotesque of the
// owner's CV Tweak site (Indian Type Foundry, from Fontshare, free for commercial use under the ITF Free Font License,
// fontshare.com/terms), self-hosted from src/fonts in weights 500, 700 and 800. Text in Geist Sans, the site's original
// body font (SIL Open Font License, from the geist package). They replace BR-13's Newsreader and Hanken Grotesk. Tamil
// and Hindi use Anek Tamil and Anek Devanagari, loaded only when a page has those scripts. Geist Mono stays for code.
const display = localFont({
  src: [
    { path: "../fonts/cabinet-grotesk-500.woff2", weight: "500" },
    { path: "../fonts/cabinet-grotesk-700.woff2", weight: "700" },
    { path: "../fonts/cabinet-grotesk-800.woff2", weight: "800" },
  ],
  variable: "--font-cabinet",
  display: "swap",
});
const tamil = localFont({
  src: "../../node_modules/@fontsource-variable/anek-tamil/files/anek-tamil-tamil-standard-normal.woff2",
  variable: "--font-anek-ta",
  weight: "100 800",
  display: "swap",
  preload: false,
  declarations: [{ prop: "font-stretch", value: "75% 125%" }, { prop: "unicode-range", value: "U+0B80-0BFF, U+200C-200D, U+25CC" }],
});
const devanagari = localFont({
  src: "../../node_modules/@fontsource-variable/anek-devanagari/files/anek-devanagari-devanagari-standard-normal.woff2",
  variable: "--font-anek-hi",
  weight: "100 800",
  display: "swap",
  preload: false,
  declarations: [{ prop: "font-stretch", value: "75% 125%" }, { prop: "unicode-range", value: "U+0900-097F, U+1CD0-1CFF, U+200C-200D, U+20A8, U+20B9, U+25CC, U+A830-A839, U+A8E0-A8FF" }],
});


// FUN-2: a handwriting face for the odd margin note (never body text). Loaded only where it is used.
const hand = localFont({
  src: "../../node_modules/@fontsource-variable/caveat/files/caveat-latin-wght-normal.woff2",
  variable: "--font-hand",
  weight: "400 700",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  // SE-3: absolute links, the site's name and share previews for every page.
  metadataBase: new URL(siteUrl()),
  title: { default: "Xplaind: learn AI step by step, for the AI job you want", template: "%s | Xplaind" },
  description:
    "Xplaind is an AI learning platform for learners everywhere: step-by-step AI career roadmaps, lessons in simple English, hand-picked courses, projects and interview practice.",
  applicationName: "Xplaind",
  openGraph: { siteName: "Xplaind", locale: "en_US", type: "website" },
  twitter: { card: "summary_large_image" },
  category: "education",
  // SE-8: Search Console and Bing Webmaster Tools ownership tags, set in Vercel once the owner has the codes.
  ...(process.env.GOOGLE_SITE_VERIFICATION || process.env.BING_SITE_VERIFICATION
    ? {
        verification: {
          ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
          ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
        },
      }
    : {}),
  // Not listed in search results until launch (see src/lib/indexing.ts).
  ...(allowIndexing() ? {} : { robots: { index: false, follow: false } }),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} ${display.variable} ${tamil.variable} ${devanagari.variable} ${hand.variable} h-full antialiased`}
      // BR-6: the theme script sets data-theme before React loads. UX-24: light until it does, even without JavaScript.
      data-theme="light"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* APP-1: the app frame for a learner signed in on this device, chosen before paint. */}
        <script dangerouslySetInnerHTML={{ __html: APP_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: FOCUS_SCRIPT }} />
        {/* PAY-31: whether a Pro lesson opens on the pass card or on the placeholder, chosen before paint. */}
        <script dangerouslySetInnerHTML={{ __html: PASS_SCRIPT }} />
        {/* GL-2: rupees or dollars, guessed before paint; only once US dollar prices are on. */}
        {usdPricesOn() && <script dangerouslySetInnerHTML={{ __html: CURRENCY_SCRIPT }} />}
      </head>
      <body className="min-h-full flex flex-col">
        <SkipLink />
        {/* PAY-26: the kind reminder in a pass's last three days. Early in the page, so the keyboard reaches it first. */}
        <Suspense fallback={null}>
          <RenewalNoteCard />
        </Suspense>
        {/* UX-7, AQ-5: on screen from the first paint of a session; PageLoaderControl hides it. */}
        <PageLoader />
        <SiteHeader />
        <JoinedPing />
        {/* UX-36: at least a screen tall, so the footer never shows while a page streams in and then jumps away. */}
        <div id="page" className="min-h-svh flex-1">
          {children}
        </div>
        <SiteFooter />
        <Suspense fallback={null}>
          <PhoneTabBar />
          <AppRail />
          <AppFrameSync />
        </Suspense>
        <SignUpDialog />
        <Toaster />
        <UpgradePrompt />
        {/* PAY-20, PAY-32: the standing offer, once, for a first-time visitor, while passes are on sale. It reads the path, so its own boundary. */}
        <Suspense fallback={null}>
          {proOpen() && <OfferPopup />}
        </Suspense>
        {/* ADS-5: only once a Google Ads id is set in the host's settings; nothing loads before the visitor allows it. */}
        {adTagsOn() && (
          <Suspense fallback={null}>
            <AdConsent />
          </Suspense>
        )}
        <MotionEffects />
        {/* These read the URL, so pages with dynamic URLs render them in the browser. */}
        {/* UX-2: its own boundary, because it reads the query string. */}
        <Suspense fallback={null}>
          <NavProgress />
          <PageLoaderControl />
          <ChaiMode />
        </Suspense>
        <Suspense fallback={null}>
          <PageEnter />
          {/* AN-4: Meta's Pixel and its small notice, only for visitors from our Meta ads. */}
          <PixelNotice />
          <SiteMotion />
        </Suspense>
      </body>
    </html>
  );
}
