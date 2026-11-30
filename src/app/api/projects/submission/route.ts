// CT-2: the link to a guided project the learner built, kept in their account so a role certificate can
// count it. Written through the learner's own client, so row-level security keeps each learner to their own.
import { z } from "zod";
import { json, problem, rateLimit, readJson, requireSession } from "@/lib/account/http";
import { getProject } from "@/lib/content";
import { isProjectUrl } from "@/lib/roadmap/progress";

const Body = z.strictObject({ projectId: z.string().max(80), url: z.string().max(500).nullable() });

export async function POST(request: Request) {
  const session = await requireSession();
  if (session instanceof Response) return session;
  const limited = await rateLimit(session.admin, `project-link:${session.user.id}`, 600, 60);
  if (limited) return limited;
  const parsed = Body.safeParse(await readJson(request).catch(() => null));
  if (!parsed.success || !getProject(parsed.data.projectId)) return problem(400, "Unknown project.");
  const { projectId, url } = parsed.data;
  const table = session.client.from("project_submissions");
  if (url === null) {
    const { error } = await table.delete().eq("user_id", session.user.id).eq("project_id", projectId);
    return error ? problem(500, "We could not remove the link. Please try again.") : json({ saved: false });
  }
  if (!isProjectUrl(url) || !url.trim().startsWith("https://")) return problem(400, "Paste a full https:// link.");
  const { error } = await table.upsert({ user_id: session.user.id, project_id: projectId, url: url.trim(), submitted_at: new Date().toISOString() });
  return error ? problem(500, "We could not save the link. Please try again.") : json({ saved: true });
}
