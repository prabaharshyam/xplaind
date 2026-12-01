"use client";

// DR-1: the learner's drills, from this device and (signed in) the account, merged.
import { useEffect, useState, useSyncExternalStore } from "react";
import type { DrillDay } from "@/lib/interview/drill";
import { DRILL_KEY, mergeDrills, parseDrills } from "./drill-store";
import { read, serverSnapshot, subscribe } from "./storage";

export function useDrills(): { drills: DrillDay[]; ready: boolean } {
  // The device's drills follow storage changes; the account's arrive once.
  const raw = useSyncExternalStore(subscribe, () => read(DRILL_KEY), serverSnapshot);
  const [account, setAccount] = useState<DrillDay[] | null>(null);
  useEffect(() => {
    let live = true;
    fetch("/api/drills")
      .then((r) => (r.ok ? r.json() : { drills: [] }))
      .then((d: { drills: DrillDay[] }) => live && setAccount(d.drills ?? []))
      .catch(() => live && setAccount([]));
    return () => {
      live = false;
    };
  }, []);
  return { drills: mergeDrills(parseDrills(raw), account ?? []), ready: account !== null };
}
