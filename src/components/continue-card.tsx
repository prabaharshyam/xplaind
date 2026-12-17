"use client";

import { useEffect } from "react";
import { setLastStop } from "@/lib/browser/progress-store";

/** AC-6: notes the lesson being read, so the learner can carry on from it later. */
export function LessonVisit({ stopId }: { stopId: string }) {
  useEffect(() => setLastStop(stopId), [stopId]);
  return null;
}
