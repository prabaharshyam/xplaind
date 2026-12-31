// ADS-5: what the Google Ads tag is set up with and what it may say. Pure, so the browser, the server and the tests share it.
// Meta's Pixel is AN-4's, in src/lib/browser/meta-pixel.ts.

const clean = (v: string | undefined, shape: RegExp) => (v && shape.test(v.trim()) ? v.trim() : null);

/** The ids from the host's settings. A value in the wrong shape counts as not set, so a typing slip never loads a stranger's tag. */
export function adTagIds() {
  return {
    google: clean(process.env.NEXT_PUBLIC_GOOGLE_ADS_ID, /^AW-\d{6,15}$/),
    purchaseLabel: clean(process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL, /^[\w-]{6,40}$/),
    signupLabel: clean(process.env.NEXT_PUBLIC_GOOGLE_ADS_SIGNUP_LABEL, /^[\w-]{6,40}$/),
  };
}

/** Google's tag is set up on this deployment: the choice shows, and the privacy page describes it. */
export const adTagsOn = (): boolean => adTagIds().google !== null;

/** What an ad click adds to an address. Google needs its click id to credit the ad; nothing else after the question mark leaves. */
const AD_PARAMS = /^(utm_\w+|gclid|gbraid|wbraid|fbclid)$/;
export function adPageUrl(href: string): string {
  const url = new URL(href);
  const kept = new URLSearchParams([...url.searchParams].filter(([k]) => AD_PARAMS.test(k))).toString();
  return `${url.origin}${url.pathname}${kept ? `?${kept}` : ""}`;
}
