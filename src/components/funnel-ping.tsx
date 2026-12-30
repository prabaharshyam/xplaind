"use client";

import { useEffect } from "react";
import { adEvent } from "@/lib/browser/ad-tags";
import { track } from "@/lib/browser/analytics";

/** AN-1: tells the server a funnel step happened (no identifier sent). Fire-and-forget. */
export function sendFunnel(event: "first_lesson" | "pricing_view" | "trial_upgrade_click" | "interview_started" | "interview_mic_blocked" | "interview_answered" | "sprint_view" | "proof_share"): void {
  void fetch("/api/funnel", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ event }), keepalive: true }).catch(() => undefined);
}

/** Counts one view of the page it sits on, once per page load. */
export function FunnelPing({ event }: { event: "pricing_view" | "sprint_view" }) {
  useEffect(() => {
    sendFunnel(event);
    adEvent(event); // ADS-5
  }, [event]);
  return null;
}

/** AN-3: counts a new account once, from the ?joined=1 its first sign-in lands with, and tidies the address. */
export function JoinedPing() {
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("joined")) return;
    url.searchParams.delete("joined");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    track("signup");
  }, []);
  return null;
}
