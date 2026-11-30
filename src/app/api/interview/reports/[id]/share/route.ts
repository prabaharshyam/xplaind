// VI-32: turn a report's share link on or off. The learner's own client proves the report is theirs (row-level
// security); the server client then changes only the share flag, since learners cannot update reports.
import { z } from "zod";
import { json, problem, readJson, requireSession } from "@/lib/account/http";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const Body = z.strictObject({ shared: z.boolean() });

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return problem(404, "No such report.");
  const session = await requireSession();
  if (session instanceof Response) return session;
  const parsed = Body.safeParse(await readJson(request).catch(() => null));
  if (!parsed.success) return problem(400, "Say whether to share.");
  const { data: own } = await session.client.from("interview_reports").select("id").eq("id", id).maybeSingle();
  if (!own) return problem(404, "No such report.");
  const { error } = await session.admin.from("interview_reports").update({ shared: parsed.data.shared }).eq("id", id).eq("user_id", session.user.id);
  return error ? problem(500, "We could not change sharing. Please try again.") : json({ shared: parsed.data.shared });
}
