// Sign-in links, Google and GitHub land here. Exchange the code for a session, create the
// profile with the 18+ timestamp (AC-1), then go on, by default to the dashboard, where
// the device's result and progress are claimed (AC-2).
import { type NextRequest, NextResponse } from "next/server";
import { arrival, safeNext } from "@/lib/account/http";
import { finishSignIn } from "@/lib/account/finish";
import { adminClient, userClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const next = safeNext(params.get("next"));
  const fail = (error: string, more: Record<string, string> = {}) =>
    NextResponse.redirect(new URL(`/signin?${new URLSearchParams({ error, next, ...more })}`, request.url), 303);
  const client = await userClient();
  const admin = adminClient();
  if (!client || !admin) return fail("off");

  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  // AC-14: an email link opened in another browser (signed up inside Instagram, link opened from Gmail) has no verifier
  // cookie, so its code cannot start a session here. Supabase only issues the code once the address is confirmed.
  const sameBrowser = request.cookies.getAll().some((c) => c.name.includes("code-verifier"));
  const { error } = code
    ? await client.auth.exchangeCodeForSession(code)
    : tokenHash
      ? await client.auth.verifyOtp({ type: "email", token_hash: tokenHash })
      : { error: new Error("no code") };
  if (error && code && !sameBrowser) return fail("browser", { mode: "signin" });
  if (error) return fail(params.get("error") ? "provider" : "link");

  const result = await finishSignIn(client, admin);
  if (result === "adult") return fail("adult");
  return NextResponse.redirect(new URL(arrival(next, result), request.url), 303);
}
