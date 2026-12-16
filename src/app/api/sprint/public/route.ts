// SP-7: the learner switches their proof page on or off. Off by default; only a shipped project can go public.
import { json, problem, rateLimit, readJson, requireSession } from "@/lib/account/http";
import { isShipped, PublicInput } from "@/lib/sprint/proof";
import { latestSprint } from "@/lib/sprint/server";

export async function POST(request: Request) {
  const session = await requireSession();
  if (session instanceof Response) return session;
  const limited = await rateLimit(session.admin, `sprint:${session.user.id}`, 600, 60);
  if (limited) return limited;
  const parsed = PublicInput.safeParse(await readJson(request).catch(() => null));
  if (!parsed.success) return problem(400, "Unknown choice.");
  const mine = await latestSprint(session.client);
  if (!mine) return problem(404, "Join a sprint first.");
  if (parsed.data.public && !isShipped(mine.entry)) return problem(409, "Ship your project first.");
  const { error } = await session.client.from("sprint_entries").update({ public: parsed.data.public }).eq("sprint_start", mine.entry.sprint_start);
  if (error) return problem(500, "We could not change it. Please try again.");
  return json({ public: parsed.data.public, proofId: mine.entry.proof_id });
}
