// AN-4 (2026-12-30, owner request): Meta's Pixel, only for people who arrive from one of our paid Facebook or Instagram
// ads. In India a small notice says so and has "Turn off"; in Europe and the UK nothing loads without a yes; everyone else,
// and anyone who finds the site on their own, never loads it. Meta gets page visits, sign-ups, checkout starts and
// purchases, to measure our ads and to show them again (since 2026-12-31). Since 2027-01-02 a checkout or a purchase says which
// pass and how much, and a purchase carries our order number so it counts once. Never a name, email, phone number or anything typed.

export const META_PIXEL_ID = "1949189966448719"; // Public by design: every visitor's browser sees it.
const KEY = "xp-meta-pixel";
const DAYS = 7; // As long as Meta credits a sale to an ad click.
const WORDS = 2; // The notice's wording. Raise it when Meta's cookies get a new purpose: everyone who agreed is told, or asked, once more.
const HOSTS = ["xplaind.app", "www.xplaind.app"];

export type PixelMode = "notice" | "ask" | "none";

/** One of our paid ads on Facebook or Instagram. fbclid alone is not enough: Facebook adds it to ordinary posts too. */
export function fromMetaAd(search: string): boolean {
  const q = new URLSearchParams(search);
  const is = (key: string, values: string[]) => values.includes((q.get(key) ?? "").toLowerCase());
  return is("utm_medium", ["paid", "cpc", "paid_social"]) && is("utm_source", ["facebook", "instagram", "meta", "fb", "ig"]);
}

const ASK = /^(Europe\/|Arctic\/|Atlantic\/(Azores|Canary|Faroe|Madeira|Reykjavik)$|Asia\/(Nicosia|Famagusta)$|Africa\/Ceuta$)/;

/** The rule for a visitor, from the device's own time zone, so no address lookup is needed. An unknown zone gets no Pixel. */
export function pixelMode(timeZone: string): PixelMode {
  if (timeZone === "Asia/Kolkata" || timeZone === "Asia/Calcutta") return "notice";
  return ASK.test(timeZone) ? "ask" : "none";
}

/** Meta's script sends the whole address, so a page is only counted when its address holds nothing personal or typed.
 *  The dashboard must stay allowed: many new accounts land there, and that is where a sign-up is counted. */
export function safeAddress(path: string, search: string): boolean {
  if (/^\/(auth|signin|settings|owner|result|card|certificate|proof|r|u|pricing\/return|interview\/share)(\/|$)/.test(path)) return false;
  return [...new URLSearchParams(search).keys()].every((k) => k.startsWith("utm_") || k === "fbclid" || k === "buy");
}

/** What Meta's reports call each pass. */
const PASS_NAMES: Record<string, string> = { pass_week: "Pro 7 days", pass_month: "Pro 30 days", pass_6month: "Pro 6 months", pass_year: "Pro 12 months" };

/** Our event names to Meta's, with only what is named here. Anything else is never sent. */
export function metaEvent(event: string, props?: Record<string, unknown>): [string, Record<string, unknown>] | null {
  if (event === "signup") return ["CompleteRegistration", { content_name: "free" }];
  const sale = { value: props?.value, currency: props?.currency, content_name: PASS_NAMES[String(props?.plan)] };
  if (event === "checkout_start") return ["InitiateCheckout", sale];
  if (event === "purchase") return ["Purchase", sale];
  return null;
}

type Saved = { on: boolean; seen?: boolean; until?: number; words?: number; sale?: string };

function read(): Saved | null {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "null") as Saved | null;
  } catch {
    return null;
  }
}

function save(value: Saved): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...value, words: WORDS }));
  } catch {
    // Storage is blocked: nothing is remembered, so the Pixel stays off.
  }
}

const later = () => Date.now() + DAYS * 86_400_000;

/** Whether AN-4's notice is this visitor's: they came from a Meta ad now or before. They are not asked about Google too (ADS-5). */
export function metaVisitor(): boolean {
  return fromMetaAd(window.location.search) || read() !== null || document.querySelector(".xp-pixel-notice") !== null;
}

export function pixelOn(): boolean {
  if (typeof window === "undefined") return false;
  const s = read();
  return !!s?.on && s.words === WORDS && (s.until ?? 0) > Date.now();
}

/** Run once per page load. Returns what to show: the notice, the question, or nothing. */
export function arrive(): PixelMode {
  const saved = read();
  if (saved && !saved.on) return "none"; // Said no: never asked again.
  if ((navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl) return "none";
  const ad = fromMetaAd(window.location.search);
  const old = saved !== null && saved.words !== WORDS; // Agreed to earlier words, so not to these.
  if (!ad && !old) return pixelOn() && !saved?.seen ? "notice" : "none";
  const until = ad ? later() : (saved?.until ?? 0);
  if (until <= Date.now()) return "none";
  const mode = pixelMode(Intl.DateTimeFormat().resolvedOptions().timeZone);
  if (saved?.seen && !old) save({ ...saved, until }); // Agreed before: a new ad click starts the 7 days again.
  else if (mode === "notice") save({ on: true, until });
  return saved?.seen && !old ? "none" : mode;
}

type Fbq = ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue: unknown[]; push: unknown; loaded: boolean; version: string; disablePushState: boolean };
type PixelWindow = Window & { fbq?: Fbq; _fbq?: Fbq };

function fbq(...args: unknown[]): void {
  const w = window as PixelWindow;
  if (!w.fbq) {
    const f = ((...a: unknown[]) => (f.callMethod ? f.callMethod(...a) : f.queue.push(a))) as Fbq;
    Object.assign(f, { push: f, loaded: true, version: "2.0", queue: [], disablePushState: true }); // We count pages ourselves (safeAddress).
    w.fbq = w._fbq = f;
    f("set", "autoConfig", false, META_PIXEL_ID); // No automatic button or form reading.
    f("init", META_PIXEL_ID);
    // Only the live site reports to Meta: a preview or a test fills the queue and sends nothing.
    if (HOSTS.includes(window.location.hostname)) {
      const s = document.createElement("script");
      s.async = true;
      s.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.append(s);
    }
  }
  w.fbq(...args);
}

let lastPage = "";

export function pixelPage(): void {
  const { pathname, search } = window.location;
  if (pathname === lastPage || !pixelOn() || !safeAddress(pathname, search)) return;
  lastPage = pathname;
  fbq("track", "PageView");
}

/** `orderId` goes with a purchase only: the same order is never sent twice from this browser, and Meta drops a repeat by its eventID. */
export function pixelEvent(event: string, props?: Record<string, unknown>, orderId?: string): void {
  const e = metaEvent(event, props);
  if (!e || !pixelOn() || !safeAddress(window.location.pathname, window.location.search)) return;
  if (event !== "purchase" || !orderId) return fbq("track", ...e);
  const saved = read()!; // pixelOn() has just read it.
  if (saved.sale === orderId) return;
  save({ ...saved, sale: orderId });
  fbq("track", ...e, { eventID: orderId });
}

export function allowPixel(): void {
  save({ on: true, seen: true, until: later() });
  pixelPage();
}

/** Off for good on this device: nothing more is sent, and Meta's cookies on our site are removed. */
export function refusePixel(): void {
  save({ on: false });
  if ((window as PixelWindow).fbq) fbq("consent", "revoke");
  for (const name of ["_fbp", "_fbc"])
    for (const domain of ["", "; domain=.xplaind.app"]) document.cookie = `${name}=; path=/; max-age=0${domain}`;
}
