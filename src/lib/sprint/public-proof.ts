// SP-7: a public proof page, read by the server for the page and its share image. Only an entry the
// learner made public and shipped is returned (toProof), with their public-profile name if that profile
// is on, and the score and verdict of their defence interview: never its quotes or feedback. Node only.
import type { VoiceReport } from "@/lib/ai/voice-interview";
import { getProject } from "@/lib/content";
import { shareCard } from "@/lib/interview/share";
import { serviceClient } from "@/lib/supabase/server";
import { type ProofEntry, toProof } from "./proof";

const ID = /^[0-9a-f]{12}$/;

export async function publicProof(id: string) {
  const admin = serviceClient();
  if (!ID.test(id) || !admin) return null;
  const { data } = await admin
    .from("sprint_entries")
    .select("user_id, proof_id, project_id, sprint_start, shipped_at, demo_url, repo_url, writeup, numbers, public")
    .eq("proof_id", id)
    .maybeSingle<ProofEntry & { user_id: string }>();
  const proof = toProof(data);
  if (!data || !proof) return null;
  const [profile, interview] = await Promise.all([
    admin.from("public_profiles").select("display_name, enabled").eq("user_id", data.user_id).maybeSingle(),
    admin.from("interview_reports").select("report").eq("user_id", data.user_id).eq("project_id", proof.projectId).order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  const card = interview.data ? shareCard(interview.data.report as VoiceReport) : null;
  return {
    proof,
    projectTitle: getProject(proof.projectId)?.title ?? proof.projectId,
    name: profile.data?.enabled ? (profile.data.display_name as string) : null,
    interview: card ? { score: card.score, verdict: card.verdict } : null,
  };
}
