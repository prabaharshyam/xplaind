// CM-90: the weekly send, called by Vercel Cron on Monday mornings in India. Protected by
// CRON_SECRET. For each active commitment with an email due, it reads progress, writes the
// email and sends it through Resend, then records the week so nothing is sent twice.
// SP-8: the same Monday run sends Proof Sprint emails (no new cron job: Vercel Hobby allows two), only to
// sprint learners who opted in to the Monday or the daily prep emails and have not unsubscribed.
import { json, problem } from "@/lib/account/http";
import { dueWeek, weeklyEmail } from "@/lib/commit/plan";
import { getPath, getProject, pathLessons } from "@/lib/content";
import { daysBetween, todayInIST } from "@/lib/dates";
import { sendEmail } from "@/lib/email";
import { siteUrl } from "@/lib/site";
import { BUILD_DAYS, DEFEND_DAYS } from "@/lib/sprint/dates";
import { sprintEmail, sprintRecipient } from "@/lib/sprint/email";
import { adminClient } from "@/lib/supabase/server";

export const maxDuration = 300;

type Row = { user_id: string; path_id: string; email: string; started_on: string; last_sent_week: number; unsubscribed_at: string | null; unsubscribe_token: string };

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return problem(401, "Not allowed.");
  if (!process.env.RESEND_API_KEY) return problem(503, "RESEND_API_KEY is not set.");
  const admin = adminClient();
  if (!admin) return problem(503, "Accounts are not configured.");

  const today = todayInIST();
  const { data, error } = await admin
    .from("commitments")
    .select("user_id, path_id, email, started_on, last_sent_week, unsubscribed_at, unsubscribe_token")
    .is("unsubscribed_at", null)
    .lt("last_sent_week", 13);
  if (error) return problem(500, "Could not read commitments.");

  let sent = 0;
  let failed = 0;
  for (const c of (data ?? []) as Row[]) {
    const week = dueWeek(c, today);
    const path = getPath(c.path_id);
    if (!week || !path) continue;
    const lessons = pathLessons(path.id);
    const { data: progress } = await admin.from("stop_progress").select("stop_id, status, updated_at").eq("user_id", c.user_id).eq("status", "done");
    const doneIds = new Set((progress ?? []).map((p: { stop_id: string }) => p.stop_id));
    const doneThisWeek = (progress ?? []).filter((p: { updated_at: string }) => daysBetween(todayInIST(new Date(p.updated_at)), today) < 7).length;
    const next = lessons.filter((l) => !doneIds.has(l.id)).slice(0, 3).map((l) => ({ id: l.id, title: l.title }));
    const unsubscribeUrl = `${siteUrl()}/api/commit/unsubscribe?token=${c.unsubscribe_token}`;
    const email = weeklyEmail({
      week,
      pathName: path.name,
      done: lessons.filter((l) => doneIds.has(l.id)).length,
      total: lessons.length,
      doneThisWeek,
      next,
      siteUrl: siteUrl(),
      unsubscribeUrl,
    });
    if (await sendEmail(c.email, email.subject, email.text, email.html, unsubscribeUrl)) {
      await admin.from("commitments").update({ last_sent_week: week, last_sent_at: new Date().toISOString() }).eq("user_id", c.user_id);
      sent++;
    } else failed++;
  }

  // SP-8: one email per opted-in sprint learner whose sprint is running (one email each Monday, for the
  // week they are in) or in its first defend week; at most once a day, so a second run on the same Monday sends nothing.
  const shift = (d: string, n: number) => new Date(Date.parse(d) + n * 86_400_000).toISOString().slice(0, 10);
  const { data: entries } = await admin
    .from("sprint_entries")
    .select("user_id, sprint_start, project_id, shipped_at, email, email_consent_at, unsubscribed_at, unsubscribe_token, last_emailed_on")
    .gte("sprint_start", shift(today, -(BUILD_DAYS + DEFEND_DAYS)))
    .lte("sprint_start", today)
    .not("email_consent_at", "is", null)
    .is("unsubscribed_at", null);
  let sprintSent = 0;
  let sprintFailed = 0;
  type SprintRow = { user_id: string; sprint_start: string; project_id: string; shipped_at: string | null; email: string | null; email_consent_at: string | null; unsubscribed_at: string | null; unsubscribe_token: string; last_emailed_on: string | null };
  for (const e of (entries ?? []) as SprintRow[]) {
    if (e.last_emailed_on === today) continue;
    const to = sprintRecipient(e, siteUrl());
    if (!to) continue;
    const email = sprintEmail({ sprintStart: e.sprint_start, today, projectTitle: getProject(e.project_id)?.title ?? "your project", shipped: Boolean(e.shipped_at), siteUrl: siteUrl(), unsubscribeUrl: to.unsubscribeUrl });
    if (!email) continue;
    if (await sendEmail(to.email, email.subject, email.text, email.html, to.unsubscribeUrl)) {
      await admin.from("sprint_entries").update({ last_emailed_on: today }).eq("user_id", e.user_id).eq("sprint_start", e.sprint_start);
      sprintSent++;
    } else sprintFailed++;
  }
  return json({ sent, failed, sprintSent, sprintFailed });
}
