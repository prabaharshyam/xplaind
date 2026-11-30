// VI-24: one saved AI interview report: read it again, or delete it (VS-2). The learner's own client, so
// row-level security keeps every learner to their own reports.
import { json, problem, requireSession } from "@/lib/account/http";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return problem(404, "No such report.");
  const session = await requireSession();
  if (session instanceof Response) return session;
  const { data } = await session.client.from("interview_reports").select("id, created_at, path_id, trial, score, report, shared").eq("id", id).maybeSingle();
  return data ? json({ saved: data }) : problem(404, "No such report.");
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID.test(id)) return problem(404, "No such report.");
  const session = await requireSession();
  if (session instanceof Response) return session;
  const { error, count } = await session.client.from("interview_reports").delete({ count: "exact" }).eq("id", id);
  if (error) return problem(500, "We could not delete that report. Please try again.");
  return count ? json({ deleted: true }) : problem(404, "No such report.");
}
