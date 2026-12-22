"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { primaryButton } from "@/components/ui";
import { lessonToOpen } from "@/lib/browser/pro-pass";

const noop = () => () => {};

/** PAY-23: after paying, back to the lesson that led here, or else to the learner's roadmap in the app. */
export function OpenLessons() {
  const lesson = useSyncExternalStore(noop, lessonToOpen, () => null);
  return (
    <Link href={lesson ?? "/dashboard"} className={primaryButton}>
      {lesson ? "Open your lesson" : "Go to my lessons"}
    </Link>
  );
}
