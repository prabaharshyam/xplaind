// SP-2 to SP-5: reading and writing a learner's Proof Sprint through their own client, so row-level
// security keeps each learner to their own rows. Server only.
import type { SupabaseClient } from "@supabase/supabase-js";
import { joinableSprint } from "./dates";

export const ENTRY_COLUMNS = "sprint_start, project_id, field, joined_at, shipped_at, demo_url, repo_url, writeup, numbers, public, proof_id";

export type SprintEntry = {
  sprint_start: string;
  project_id: string;
  field: string;
  joined_at: string;
  shipped_at: string | null;
  demo_url: string | null;
  repo_url: string | null;
  writeup: string | null;
  numbers: unknown;
  public: boolean;
  proof_id: string;
};
export type SprintCheckin = { week: number; shipped: string; created_at: string };

/** The learner's latest sprint entry and its check-ins, or null if they have not joined one. */
export async function latestSprint(client: SupabaseClient): Promise<{ entry: SprintEntry; checkins: SprintCheckin[] } | null> {
  const { data: entry } = await client.from("sprint_entries").select(ENTRY_COLUMNS).order("sprint_start", { ascending: false }).limit(1).maybeSingle<SprintEntry>();
  if (!entry) return null;
  const { data: checkins } = await client.from("sprint_checkins").select("week, shipped, created_at").eq("sprint_start", entry.sprint_start).order("week");
  return { entry, checkins: (checkins ?? []) as SprintCheckin[] };
}

/** The entry for the sprint that is open to join today, if the learner has one. */
export function isCurrentJoin(entry: Pick<SprintEntry, "sprint_start"> | null, today?: string): boolean {
  return Boolean(entry && entry.sprint_start === joinableSprint(today));
}
