// VI-32: a shared AI interview score card, read by the server for its public page and share image. Node only.
import type { VoiceReport } from "@/lib/ai/voice-interview";
import { getPaths } from "@/lib/content";
import { shareCard } from "@/lib/interview/share";
import { serviceClient } from "@/lib/supabase/server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The shared report, or null. Server only. */
export async function sharedReport(id: string) {
  const admin = serviceClient();
  if (!UUID.test(id) || !admin) return null;
  const { data } = await admin.from("interview_reports").select("path_id, created_at, report, shared").eq("id", id).maybeSingle();
  if (!data?.shared) return null;
  const role = getPaths().find((p) => p.id === data.path_id)?.name ?? "an AI role";
  const on = new Date(data.created_at as string).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
  return { role, on, card: shareCard(data.report as VoiceReport) };
}

