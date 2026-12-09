import type { Metadata } from "next";
import { Suspense } from "react";
import { SignUpDialog } from "@/components/account/signup-dialog";
import { UpgradePrompt } from "@/components/billing/upgrade-prompt";
import { MotionEffects, PageEnter } from "@/components/motion/motion-effects";
import { SiteMotion } from "@/components/motion/site-motion";
import { SiteFooter } from "@/components/site-footer";
import { NavProgress } from "@/components/nav-progress";
import { PageLoader } from "@/components/page-loader";
import { SkipLink } from "@/components/skip-link";
import { PageLoaderControl } from "@/components/page-loader-control";
import { ChaiMode } from "@/components/chai-mode";
import { SiteHeader } from "@/components/site-header";
import { PhoneTabBar } from "@/components/phone-tab-bar";
import { AppFrameSync, AppRail } from "@/components/app-frame";
import { Toaster } from "@/components/toast";
import { APP_SCRIPT } from "@/lib/app-frame";
import { allowIndexing } from "@/lib/indexing";
import { siteUrl } from "@/lib/site";
import { GeistMono } from "geist/font/mono";
import localFont from "next/font/local";
import "./globals.css";
import { THEME_SCRIPT } from "@/lib/browser/theme";

// BR-12 (2026-12-09, owner: the old fonts looked "like an AI slop"; picked option A from a font preview):
// Unbounded for headings, Onest for text, self-hosted from the packages so builds need no network. Tamil and
// Hindi text use Anek Tamil and Anek Devanagari (Ek Type, India), which match their weight; they load only
// when a page has those scripts. Geist Mono stays for code.
const display = localFont({
  src: "../../node_modules/@fontsource-variable/unbounded/files/unbounded-latin-wght-normal.woff2",
  variable: "--font-unbounded",
  weight: "200 900",
  display: "swap",
});
// BR-12: Unbounded's "j" has no hook and reads as "i" ("job" looked like "iob"), and it has no alternate.
// Headings take only the letter j from Onest's heavy weight instead (unicode-range), ahead of Unbounded.
const jfix = localFont({
  src: "../../node_modules/@fontsource-variable/onest/files/onest-latin-wght-normal.woff2",
  variable: "--font-jfix",
  weight: "100 900",
  display: "swap",
  declarations: [{ prop: "unicode-range", value: "U+006A" }],
});
const sans = localFont({
  src: "../../node_modules/@fontsource-variable/onest/files/onest-latin-wght-normal.woff2",
  variable: "--font-onest",
  weight: "100 900",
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
    "Xplaind is an AI learning platform built in India, for learners everywhere: step-by-step AI career roadmaps, lessons in simple English, hand-picked courses, projects and interview practice.",
  applicationName: "Xplaind",
  openGraph: { siteName: "Xplaind", locale: "en_IN", type: "website" },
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
      className={`${sans.variable} ${jfix.variable} ${GeistMono.variable} ${display.variable} ${tamil.variable} ${devanagari.variable} ${hand.variable} h-full antialiased`}
      // BR-6: the theme script sets data-theme before React loads. UX-24: light until it does, even without JavaScript.
      data-theme="light"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* APP-1: the app frame for a learner signed in on this device, chosen before paint. */}
        <script dangerouslySetInnerHTML={{ __html: APP_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <SkipLink />
        {/* UX-7: on screen from the first paint; PageLoaderControl hides and brings it back. */}
        <PageLoader />
        <SiteHeader />
        <div id="page" className="flex-1">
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
          <SiteMotion />
        </Suspense>
      </body>
    </html>
  );
}
