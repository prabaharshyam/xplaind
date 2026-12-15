// SP-4: the weekly "what did you ship?" line for the learner's latest sprint.
import { json, problem, rateLimit, readJson, requireSession } from "@/lib/account/http";
import { bump } from "@/lib/funnel";
import { sprintPhase } from "@/lib/sprint/dates";
import { CheckinInput } from "@/lib/sprint/proof";
import { latestSprint } from "@/lib/sprint/server";

export async function POST(request: Request) {
  const session = await requireSession();
  if (session instanceof Response) return session;
  const limited = await rateLimit(session.admin, `sprint:${session.user.id}`, 600, 60);
  if (limited) return limited;
  const parsed = CheckinInput.safeParse(await readJson(request).catch(() => null));
  if (!parsed.success) return problem(400, parsed.error.issues[0]?.message ?? "Say in a few words what you did.");
  const mine = await latestSprint(session.client);
  if (!mine) return problem(404, "Join a sprint first.");
  const phase = sprintPhase(mine.entry.sprint_start);
  if (phase.kind === "before") return problem(409, "Your sprint has not started yet.");
  if (phase.kind === "build" && parsed.data.week > phase.week) return problem(409, "That week has not started yet.");
  const { error } = await session.client
    .from("sprint_checkins")
    .upsert({ user_id: session.user.id, sprint_start: mine.entry.sprint_start, week: parsed.data.week, shipped: parsed.data.shipped }, { onConflict: "user_id,sprint_start,week" });
  if (error) return problem(500, "We could not save your check-in. Please try again.");
  await bump(session.admin, "sprint_checkin");
  return json({ saved: true });
}
