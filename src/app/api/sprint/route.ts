// SP-2: start a Proof Sprint today with one project from the learner's field, or read where they stand.
// SP-1 (2026-12-16): the sprint starts the day the learner joins. In its first week they may change the
// project; after that, one sprint at a time until it is over.
import { json, problem, rateLimit, readJson, requireSession } from "@/lib/account/http";
import { getProject, getSwitch } from "@/lib/content";
import { bump } from "@/lib/funnel";
import { todayInIST } from "@/lib/dates";
import { CHANGE_DAYS, isActive, sprintPhase } from "@/lib/sprint/dates";
import { JoinInput, SPRINT_EMAIL_CONSENT } from "@/lib/sprint/proof";
import { latestSprint } from "@/lib/sprint/server";

export async function GET() {
  const session = await requireSession();
  if (session instanceof Response) return session;
  const sprint = await latestSprint(session.client);
  const lessons = sprint ? (getProject(sprint.entry.project_id)?.lessons ?? []) : [];
  const { data: done } = lessons.length ? await session.client.from("stop_progress").select("stop_id").eq("status", "done").in("stop_id", lessons) : { data: [] };
  return json({ today: todayInIST(), sprint, done: (done ?? []).map((d: { stop_id: string }) => d.stop_id) });
}

export async function POST(request: Request) {
  const session = await requireSession();
  if (session instanceof Response) return session;
  const limited = await rateLimit(session.admin, `sprint:${session.user.id}`, 600, 60);
  if (limited) return limited;
  const parsed = JoinInput.safeParse(await readJson(request).catch(() => null));
  if (!parsed.success) return problem(400, "Choose your field and a project.");
  const { field, projectId, emails } = parsed.data;
  const sw = getSwitch(field);
  if (!sw || !sw.sprint_projects.includes(projectId) || !getProject(projectId)) return problem(400, "Choose one of the projects for your field.");
  const mine = await latestSprint(session.client);
  let start = todayInIST();
  if (mine && isActive(mine.entry.sprint_start)) {
    const phase = sprintPhase(mine.entry.sprint_start);
    if (phase.kind !== "build" || phase.day > CHANGE_DAYS) return problem(409, "You are already in a sprint. Finish it first.");
    start = mine.entry.sprint_start; // still in the first week: change the project, keep the start date
  }
  // A plain insert for a new sprint, an update for a changed project: learners may not write the key
  // columns of an existing row, so an upsert ("insert or update") is refused by the database.
  const table = session.client.from("sprint_entries");
  const { error } =
    mine && mine.entry.sprint_start === start
      ? await table.update({ project_id: projectId, field }).eq("sprint_start", start)
      : await table.insert({ user_id: session.user.id, sprint_start: start, project_id: projectId, field });
  if (error) return problem(500, "We could not save your place. Please try again.");
  // SP-8: the email opt-in is stored by the server, with the account's own address and the words agreed to.
  if (emails && session.user.email)
    await session.admin
      .from("sprint_entries")
      .update({ email: session.user.email, email_consent_text: SPRINT_EMAIL_CONSENT, email_consent_at: new Date().toISOString(), unsubscribed_at: null })
      .eq("user_id", session.user.id)
      .eq("sprint_start", start);
  await bump(session.admin, "sprint_join");
  return json({ joined: start });
}
