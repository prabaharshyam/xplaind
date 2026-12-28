// LF-1: how a lesson felt. Written through the learner's own client, so row-level security keeps each learner to their own.
import { z } from "zod";
import { json, problem, rateLimit, readJson, requireSession } from "@/lib/account/http";
import { getStop } from "@/lib/content";
import { FEELING_IDS } from "@/lib/lesson-feedback";

const Body = z.strictObject({ stopId: z.string().max(120), lang: z.enum(["en", "ta", "hi", "tanglish", "hinglish"]), feeling: z.enum(FEELING_IDS).nullable() });

export async function POST(request: Request) {
  const session = await requireSession();
  if (session instanceof Response) return session;
  const limited = await rateLimit(session.admin, `lesson-feedback:${session.user.id}`, 600, 60);
  if (limited) return limited;
  const parsed = Body.safeParse(await readJson(request).catch(() => null));
  if (!parsed.success || !getStop(parsed.data.stopId)) return problem(400, "Unknown lesson.");
  const { stopId, lang, feeling } = parsed.data;
  const table = session.client.from("lesson_feedback");
  const { error } =
    feeling === null
      ? await table.delete().eq("user_id", session.user.id).eq("stop_id", stopId)
      : await table.upsert({ user_id: session.user.id, stop_id: stopId, lang, feeling, updated_at: new Date().toISOString() });
  return error ? problem(500, "We could not save that. Please try again.") : json({ saved: feeling !== null });
}
