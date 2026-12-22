"use server";
// PAY-23: the full text of a Pro lesson, sent only to a learner whose pass is running. The page itself is static and
// holds just the open preview, so the locked part is never in its HTML, its data, a crawler's copy or the CDN.
import type { ReactNode } from "react";
import { getStop, getTranslation } from "@/lib/content";
import { proAccess } from "@/lib/billing/pro-access";
import { isBasicsLevel } from "@/lib/lesson-access";
import { LessonBody } from "./lesson-body";
import type { PageLang } from "./lesson-data";

export type FullLesson = { status: "open"; lesson: ReactNode } | { status: "locked" | "signin" | "error" };

export async function fullLesson(id: string, lang: PageLang): Promise<FullLesson> {
  // Anyone can call this address with anything, so the id and language are checked, and only a Pro lesson is served.
  const stop = typeof id === "string" ? getStop(id) : undefined;
  if (!stop || isBasicsLevel(stop.level)) return { status: "error" };
  if (lang !== "en" && (typeof lang !== "string" || !getTranslation(stop.id, lang))) return { status: "error" };
  const access = await proAccess();
  if (access !== "open") return { status: access };
  return { status: "open", lesson: <LessonBody id={stop.id} lang={lang} /> };
}
