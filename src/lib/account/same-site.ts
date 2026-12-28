// SC-8: another website must not be able to submit our sign-in forms, which would sign a visitor in to an account that
// is not theirs. Browsers say where a request came from in Sec-Fetch-Site; one that does not send it is let through. Pure.

export const fromAnotherSite = (headers: Pick<Headers, "get">): boolean => headers.get("sec-fetch-site") === "cross-site";

/** /auth/google is left out: Google itself posts there (AC-1b), and its route checks the rest. */
export function isCrossSiteAuthPost(method: string, path: string, headers: Pick<Headers, "get">): boolean {
  return method === "POST" && path.startsWith("/auth/") && path !== "/auth/google" && fromAnotherSite(headers);
}
