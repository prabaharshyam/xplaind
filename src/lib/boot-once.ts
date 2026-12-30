/**
 * AQ-5: the full-screen loading screen shows once per browser session. The first page of a visit
 * sets a flag in sessionStorage; every later page (a reload in the same tab too) skips the screen.
 * Storage can throw (Safari private mode, blocked cookies), and then the screen simply shows as before.
 */
export const BOOT_KEY = "xp-booted";

type Store = Pick<Storage, "getItem" | "setItem">;
const session = (): Store => window.sessionStorage;

/** True when this browser session has already seen the loading screen. */
export function hasBooted(store: () => Store = session): boolean {
  try {
    return store().getItem(BOOT_KEY) === "1";
  } catch {
    return false;
  }
}

/** Remember that the loading screen has been seen in this session. */
export function markBooted(store: () => Store = session): void {
  try {
    store().setItem(BOOT_KEY, "1");
  } catch {
    // No storage: the screen shows on the next page too, which is the old behaviour.
  }
}

/**
 * Runs inline right after the screen's markup, before the first paint, so a visitor who has
 * already seen it never sees it again. The same check as `hasBooted`, as a string.
 * ADS-4: a visitor who tapped an ad (a campaign tag or a click id in the address) goes straight to the page.
 */
export const BOOT_SCRIPT = `try{if(/[?&](utm_\\w+|gclid|gbraid|wbraid|fbclid)=/.test(location.search)||sessionStorage.getItem(${JSON.stringify(BOOT_KEY)})==="1"){var s=document.getElementById("xp-splash");if(s){s.style.transition="none";s.dataset.state="idle"}}}catch(e){}`;
