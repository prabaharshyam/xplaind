// ADS-5: what the ad tags are set up with and what they may say. Pure, so the browser, the server and the tests share it.

const clean = (v: string | undefined, shape: RegExp) => (v && shape.test(v.trim()) ? v.trim() : null);

/** The ids from the host's settings. A value in the wrong shape counts as not set, so a typing slip never loads a stranger's tag. */
export function adTagIds() {
  return {
    meta: clean(process.env.NEXT_PUBLIC_META_PIXEL_ID, /^\d{8,20}$/),
    google: clean(process.env.NEXT_PUBLIC_GOOGLE_ADS_ID, /^AW-\d{6,15}$/),
    purchaseLabel: clean(process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL, /^[\w-]{6,40}$/),
    signupLabel: clean(process.env.NEXT_PUBLIC_GOOGLE_ADS_SIGNUP_LABEL, /^[\w-]{6,40}$/),
  };
}

/** Ad tracking is set up on this deployment: the choice shows, and the privacy page describes it. */
export const adTagsOn = (): boolean => {
  const { meta, google } = adTagIds();
  return Boolean(meta || google);
};

/** The companies whose tag is on, for the choice and the privacy page. */
export const adNetworks = (): string => {
  const { meta, google } = adTagIds();
  return [meta && "Meta (Facebook and Instagram)", google && "Google"].filter(Boolean).join(" and ");
};

/** Our step names, and what Meta calls each. */
const EVENTS: Record<string, { name: string; standard: boolean }> = {
  pricing_view: { name: "ViewContent", standard: true },
  signup: { name: "CompleteRegistration", standard: true },
  interview_report: { name: "InterviewReport", standard: false },
  checkout_start: { name: "InitiateCheckout", standard: true },
  purchase: { name: "Purchase", standard: true },
};
export const metaEvent = (event: string) => EVENTS[event] ?? null;

/** What an ad click adds to an address. Google needs its click id to credit the ad; nothing else after the question mark leaves. */
const AD_PARAMS = /^(utm_\w+|gclid|gbraid|wbraid|fbclid)$/;
export function adPageUrl(href: string): string {
  const url = new URL(href);
  const kept = new URLSearchParams([...url.searchParams].filter(([k]) => AD_PARAMS.test(k))).toString();
  return `${url.origin}${url.pathname}${kept ? `?${kept}` : ""}`;
}
