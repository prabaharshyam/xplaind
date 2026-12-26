// AC-14: links tapped inside Instagram, Facebook, LinkedIn and similar apps open in the app's own small browser, where
// Google sign-in, UPI apps and the microphone may not work. Pure, for tests.
const APPS: [RegExp, string][] = [
  [/Instagram/i, "Instagram"],
  [/Barcelona/, "Threads"],
  [/FBAN|FBAV|FB_IAB/, "Facebook"],
  [/LinkedInApp/i, "LinkedIn"],
  [/musical_ly|BytedanceWebview|TikTok/i, "TikTok"],
  [/Snapchat/i, "Snapchat"],
  [/Twitter for/i, "X"],
];

/** The app whose browser this is, or null in a normal browser. `; wv)` marks any other Android in-app browser. */
export function inAppBrowser(ua: string): { app: string; android: boolean } | null {
  const android = /Android/i.test(ua);
  const app = APPS.find(([re]) => re.test(ua))?.[1] ?? (/; wv\)/.test(ua) ? "this app" : null);
  return app ? { app, android } : null;
}

/** An address that Android opens in the visitor's own browser. */
export const androidBrowserLink = (host: string, path: string): string => `intent://${host}${path}#Intent;scheme=https;action=android.intent.action.VIEW;end`;
