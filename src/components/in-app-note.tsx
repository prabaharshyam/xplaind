"use client";

import { useState, useSyncExternalStore } from "react";
import { androidBrowserLink, inAppBrowser } from "@/lib/browser/in-app";

const noop = () => () => {};
const WHAT = {
  signin: "Google sign-in may not work here, so use your email.",
  pay: "UPI apps may not open from here.",
  mic: "The microphone may not work here.",
} as const;
const action = "mt-2 inline-flex min-h-11 items-center font-semibold underline underline-offset-4";

/** Whether the page is inside another app's browser. False on the server and until the page is ready. */
export const useInApp = (): boolean => useSyncExternalStore(noop, () => inAppBrowser(navigator.userAgent) !== null, () => false);

/**
 * AC-14: shown only inside another app's browser (Instagram, Facebook, LinkedIn), at the three steps that can fail there.
 * On Android one tap opens the same page in the visitor's own browser; an iPhone has no such link, so it says where the
 * app's menu is and copies the address. `path` is the page to open, when it is not the one on screen.
 */
export function InAppNote({ forWhat, path, className = "" }: { forWhat: keyof typeof WHAT; path?: string; className?: string }) {
  const ua = useSyncExternalStore(noop, () => navigator.userAgent, () => "");
  const [copied, setCopied] = useState(false);
  const found = inAppBrowser(ua);
  if (!found) return null;
  const target = path ?? window.location.pathname + window.location.search;
  const copy = () =>
    void navigator.clipboard
      ?.writeText(window.location.origin + target)
      .then(() => setCopied(true))
      .catch(() => undefined);
  return (
    <div role="note" className={`rounded-2xl bg-brass-100 px-4 py-3 text-sm leading-6 text-brand-950 ${className}`}>
      <p>
        You are inside {found.app === "this app" ? "another app" : `the ${found.app} app`}. {WHAT[forWhat]}
      </p>
      {found.android ? (
        <a href={androidBrowserLink(window.location.host, target)} className={action}>
          Open in my browser
        </a>
      ) : (
        <>
          <p>Open the app&apos;s menu (•••) and choose “Open in browser”.</p>
          <button type="button" onClick={copy} className={action}>
            {copied ? "Link copied" : "Copy the link"}
          </button>
        </>
      )}
    </div>
  );
}
