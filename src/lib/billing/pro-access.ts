// PAY-23: may this learner open Pro lessons? Asked on the server for every Pro lesson, from the learner's own row
// (row-level security), so a pass works however it was got (bought, a code, a friend's reward, a batch) and on every
// device, and stops the moment it ends. Node only.
import { userClient } from "@/lib/supabase/server";
import { proOpen } from "./config";
import { passIsActive } from "./plans";

/** "error" is a check that could not be made: say so and offer another try, never tell a paying learner to buy. */
export type ProAccess = "open" | "signin" | "locked" | "error";

export async function proAccess(nowMs = Date.now()): Promise<ProAccess> {
  // With no way to buy a pass, nothing is locked.
  if (!proOpen()) return "open";
  try {
    const client = await userClient();
    if (!client) return "error";
    const { data: auth, error: authError } = await client.auth.getUser();
    if (!auth?.user) return authError && (authError.name === "AuthRetryableFetchError" || (authError.status ?? 0) >= 500) ? "error" : "signin";
    const { data, error } = await client.from("entitlements").select("valid_until").eq("user_id", auth.user.id).maybeSingle();
    if (error) return "error";
    return passIsActive(data?.valid_until, nowMs) ? "open" : "locked";
  } catch {
    return "error";
  }
}
