// VI-24: the signed-in learner's saved AI interview reports, newest first, as short summaries. Read through
// the learner's own client, so row-level security decides what they see.
import { json, requireSession } from "@/lib/account/http";
import { summarise, type SavedRow } from "@/lib/interview/reports";

export async function GET() {
  const session = await requireSession();
  if (session instanceof Response) return session;
  const { data, error } = await session.client.from("interview_reports").select("id, created_at, path_id, trial, score, report").order("created_at", { ascending: false }).limit(50);
  if (error) return json({ reports: [] });
  return json({ reports: (data as SavedRow[]).map(summarise) });
}
