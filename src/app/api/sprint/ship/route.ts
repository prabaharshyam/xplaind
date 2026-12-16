// SP-5: ship the project: links, a short write-up and 2 or 3 measured numbers.
import { json, problem, rateLimit, readJson, requireSession } from "@/lib/account/http";
import { bump } from "@/lib/funnel";
import { ShipInput } from "@/lib/sprint/proof";
import { latestSprint } from "@/lib/sprint/server";

export async function POST(request: Request) {
  const session = await requireSession();
  if (session instanceof Response) return session;
  const limited = await rateLimit(session.admin, `sprint:${session.user.id}`, 600, 60);
  if (limited) return limited;
  const parsed = ShipInput.safeParse(await readJson(request).catch(() => null));
  if (!parsed.success) return problem(400, parsed.error.issues[0]?.message ?? "Check the form and try again.");
  const mine = await latestSprint(session.client);
  if (!mine) return problem(404, "Join a sprint first.");
  const { demoUrl, repoUrl, writeup, numbers } = parsed.data;
  const first = !mine.entry.shipped_at;
  const { error } = await session.client
    .from("sprint_entries")
    .update({ demo_url: demoUrl ?? null, repo_url: repoUrl ?? null, writeup, numbers, shipped_at: mine.entry.shipped_at ?? new Date().toISOString() })
    .eq("sprint_start", mine.entry.sprint_start);
  if (error) return problem(500, "We could not save your project. Please try again.");
  if (first) await bump(session.admin, "sprint_ship");
  return json({ shipped: true, proofId: mine.entry.proof_id });
}
