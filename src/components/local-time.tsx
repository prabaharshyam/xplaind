"use client";

import { useSyncExternalStore } from "react";

const noSubscription = () => () => {};

/** "12:00 am" style local time for a fixed UTC time of day. Pure, for tests. */
export function localTimeOf(utc: string, locale?: string, timeZone?: string): string {
  const [h, m] = utc.split(":").map(Number);
  const d = new Date(Date.UTC(2026, 0, 15, h, m));
  return new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone }).format(d);
}

/**
 * GL-1 (2026-12-14, owner: "change to local time"): a fixed daily time (the AI allowance reset, the prep email) shown in
 * the learner's own time zone. Stored and scheduled in India time; this only displays it. Before the browser knows the
 * zone (prerender), it shows the UTC time.
 */
export function LocalTime({ utc }: { utc: string }) {
  const text = useSyncExternalStore(
    noSubscription,
    () => localTimeOf(utc),
    () => `${utc} UTC`,
  );
  return <time dateTime={`${utc}Z`}>{text}</time>;
}
