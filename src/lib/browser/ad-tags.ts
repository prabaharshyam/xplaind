// ADS-5 (2026-12-30): the Google Ads tag. Off until its id is set in the host's settings, and even then nothing loads until
// the visitor presses Allow (components/ad-consent.tsx): no script, no cookie, no request before that. Page views, sign-ups
// and sales go out; never a name, an email, an answer or anything typed. Meta's Pixel is separate (AN-4, meta-pixel.ts).
import { adPageUrl, adTagIds } from "@/lib/ads";

export const ADS_CHOICE_KEY = "xp-ads-choice";
/** Opens the choice again, from the footer and the privacy page. */
export const ADS_CHOICE_EVENT = "xp:ads-choice";
export type AdsChoice = "yes" | "no" | null;

export function adsChoice(): AdsChoice {
  try {
    const v = localStorage.getItem(ADS_CHOICE_KEY);
    return v === "yes" || v === "no" ? v : null;
  } catch {
    return "no"; // No storage to remember a yes in, so never a tag.
  }
}

/** The cookies the tag sets on our own address. Taking a yes back removes them. */
const AD_COOKIES = /^(_gcl_\w+)$/;
function clearAdCookies(): void {
  const parent = location.hostname.split(".").slice(-2).join(".");
  for (const name of document.cookie.split("; ").map((c) => c.split("=")[0])) {
    if (!AD_COOKIES.test(name)) continue;
    for (const domain of ["", `; domain=${location.hostname}`, `; domain=.${parent}`]) document.cookie = `${name}=; path=/; max-age=0${domain}`;
  }
}

export function setAdsChoice(choice: "yes" | "no"): void {
  try {
    localStorage.setItem(ADS_CHOICE_KEY, choice);
  } catch {}
  if (choice === "yes") {
    adPageView();
    return;
  }
  clearAdCookies();
  // A tag that is already running cannot be unloaded, so the page starts again without it.
  if (started) location.reload();
}

type AdWindow = Window & { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

const load = (src: string) => {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
};

let started = false;
/** Loads the tag once, only with an id and a yes. Calls made before the script arrives wait in its own queue. */
function start(): boolean {
  if (started) return true;
  const { google } = adTagIds();
  if (!google || adsChoice() !== "yes") return false;
  started = true;
  const w = window as AdWindow;
  w.dataLayer = w.dataLayer ?? [];
  // Google's tag reads the arguments object itself, not an array.
  w.gtag = function () {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag("consent", "default", { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted", analytics_storage: "denied" });
  w.gtag("js", new Date());
  load(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(google)}`);
  return true;
}

let lastPath: string | null = null;
/** One page view for each address, on arrival and on every page change. */
export function adPageView(): void {
  if (!start() || lastPath === location.pathname) return;
  lastPath = location.pathname;
  (window as AdWindow).gtag?.("config", adTagIds().google, { page_location: adPageUrl(location.href) });
}

/** A sign-up or a sale, told to Google. `id` is the order number, so a sale counts once. */
export function adEvent(event: string, props: Record<string, string | number | boolean> = {}, id?: string): void {
  if (typeof window === "undefined" || !start()) return;
  const { google, purchaseLabel, signupLabel } = adTagIds();
  const label = event === "purchase" ? purchaseLabel : event === "signup" ? signupLabel : null;
  if (!label) return;
  const money = typeof props.value === "number" && typeof props.currency === "string" ? { value: props.value, currency: props.currency } : {};
  (window as AdWindow).gtag?.("event", "conversion", { send_to: `${google}/${label}`, ...money, ...(id ? { transaction_id: id } : {}) });
}
