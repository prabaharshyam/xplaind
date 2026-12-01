// DR-1: the signed-in learner's daily drills, read and added through their own client (row-level security).
// The day is set here, in India time, so a drill counts for the day it was done.
import { z } from "zod";
import { json, problem, rateLimit, readJson, requireSession } from "@/lib/account/http";
import { recordActivity } from "@/lib/account/repo";
import { todayInIST } from "@/lib/dates";

const Body = z.strictObject({ questionId: z.string().regex(/^[a-z0-9-]{1,120}$/), score: z.number().int().min(0).max(100) });

export async function GET() {
  const session = await requireSession();
  if (session instanceof Response) return session;
  const { data } = await session.client.from("daily_drills").select("day, question_id, score").order("day", { ascending: false }).limit(200);
  return json({ drills: (data ?? []).map((d) => ({ day: d.day as string, questionId: d.question_id as string, score: d.score as number })) });
}

export async function POST(request: Request) {
  const session = await requireSession();
  if (session instanceof Response) return session;
  const limited = await rateLimit(session.admin, `drill:${session.user.id}`, 3600, 30);
  if (limited) return limited;
  const parsed = Body.safeParse(await readJson(request).catch(() => null));
  if (!parsed.success) return problem(400, "Unknown drill.");
  const day = todayInIST();
  const { data: had } = await session.client.from("daily_drills").select("score").eq("day", day).maybeSingle();
  // One drill a day: a later try that scores higher replaces it.
  if (had && (had.score as number) >= parsed.data.score) return json({ saved: false });
  const { error } = await session.client.from("daily_drills").upsert({ user_id: session.user.id, day, question_id: parsed.data.questionId, score: parsed.data.score });
  if (error) return problem(500, "We could not save the drill.");
  await recordActivity(session.admin, session.user.id, [day]).catch(() => undefined); // a drill counts as an active day
  return json({ saved: true });
}
