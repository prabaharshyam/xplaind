// After any sign-in (link, Google, GitHub or password): make sure the profile exists with
// its 18+ time (AC-1). A brand-new account with no 18+ tick is signed out again (PV-2).
import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { ADULT_COOKIE, adultConfirmedAt } from "./auth-forms";
import { ensureProfile, profileExists } from "./repo";

/** "new" is a first sign-in, which made the profile. `tickedAt` is the 18+ tick sent with this sign-in, when it arrives with the request itself. */
export async function finishSignIn(client: SupabaseClient, admin: SupabaseClient, tickedAt?: string): Promise<"ok" | "new" | "adult"> {
  const { data } = await client.auth.getUser();
  if (!data.user) return "adult";
  const store = await cookies();
  const adultAt = adultConfirmedAt(data.user.user_metadata, tickedAt ?? store.get(ADULT_COOKIE)?.value);
  store.delete({ name: ADULT_COOKIE, path: "/auth" });
  if (adultAt) {
    return (await ensureProfile(admin, data.user.id, adultAt)) ? "new" : "ok";
  }
  if (await profileExists(admin, data.user.id)) return "ok";
  await client.auth.signOut();
  return "adult";
}
