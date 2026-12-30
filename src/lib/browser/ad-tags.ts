// ADS-5 (2026-12-30): the Meta Pixel and the Google Ads tag. Off until an id is set in the host's settings, and even then
// nothing loads until the visitor presses Allow (components/ad-consent.tsx): no script, no cookie, no request before that.
// Page views and the few steps in EVENTS go out; never a name, an email, an answer or anything typed.
import { adPageUrl, adTagIds, metaEvent } from "@/lib/ads";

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

/** The cookies the two tags set on our own address. Taking a yes back removes them. */
const AD_COOKIES = /^(_fbp|_fbc|_gcl_\w+)$/;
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

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue: unknown[][]; loaded: boolean; version: string; push: unknown; disablePushState: boolean };
type AdWindow = Window & { fbq?: Fbq; _fbq?: Fbq; dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };

const load = (src: string) => {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
};

let started = false;
/** Loads the tags once, only with ids and a yes. Calls made before a script arrives wait in the tag's own queue. */
function start(): boolean {
  if (started) return true;
  const { meta, google } = adTagIds();
  if ((!meta && !google) || adsChoice() !== "yes") return false;
  started = true;
  const w = window as AdWindow;
  if (meta && !w.fbq) {
    const fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue.push(args);
    } as Fbq;
    Object.assign(fbq, { queue: [], loaded: true, version: "2.0", push: fbq, disablePushState: true }); // Page changes are ours to count.
    w.fbq = w._fbq = fbq;
    fbq("set", "autoConfig", false, meta); // No automatic button, form or page-text events.
    fbq("init", meta);
    load("https://connect.facebook.net/en_US/fbevents.js");
  }
  if (google) {
    w.dataLayer = w.dataLayer ?? [];
    // Google's tag reads the arguments object itself, not an array.
    w.gtag = function () {
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer!.push(arguments);
    };
    w.gtag("consent", "default", { ad_storage: "granted", ad_user_data: "granted", ad_personalization: "granted", analytics_storage: "denied" });
    w.gtag("js", new Date());
    load(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(google)}`);
  }
  return true;
}

let lastPath: string | null = null;
/** One page view for each address, on arrival and on every page change. */
export function adPageView(): void {
  if (!start() || lastPath === location.pathname) return;
  lastPath = location.pathname;
  const w = window as AdWindow;
  const { google } = adTagIds();
  w.fbq?.("track", "PageView");
  if (google) w.gtag?.("config", google, { page_location: adPageUrl(location.href) });
}

/** One of our own steps, told to the ad networks. `id` is the order number: it lets Meta count a sale once when the server reports it too. */
export function adEvent(event: string, props: Record<string, string | number | boolean> = {}, id?: string): void {
  if (typeof window === "undefined" || !start()) return;
  const w = window as AdWindow;
  const { google, purchaseLabel, signupLabel } = adTagIds();
  const money = typeof props.value === "number" && typeof props.currency === "string" ? { value: props.value, currency: props.currency } : {};
  const meta = metaEvent(event);
  if (meta) w.fbq?.(meta.standard ? "track" : "trackCustom", meta.name, money, id ? { eventID: id } : undefined);
  const label = event === "purchase" ? purchaseLabel : event === "signup" ? signupLabel : null;
  if (google && label) w.gtag?.("event", "conversion", { send_to: `${google}/${label}`, ...money, ...(id ? { transaction_id: id } : {}) });
}
