// EX-4: the stars this device has won on drills and labs (see lib/practice/stars).
import { useSyncExternalStore } from "react";
import { parseStars, recordStars, STARS_KEY, type PracticeKind, type SavedStars } from "@/lib/practice/stars";
import { read, serverSnapshot, subscribe, write } from "./storage";

export const deviceStars = (): SavedStars => parseStars(read(STARS_KEY));

export function saveStars(kind: PracticeKind, id: string, stars: number): void {
  write(STARS_KEY, JSON.stringify(recordStars(deviceStars(), kind, id, stars)));
}

/** The device's stars, updating when they change; empty while prerendering. */
export function useStars(): SavedStars {
  const raw = useSyncExternalStore(subscribe, () => read(STARS_KEY), serverSnapshot);
  return parseStars(raw);
}
