import { afterEach, describe, expect, it, vi } from "vitest";
import { PASS_SCRIPT, passHint } from "./pro-pass";

const SESSION = "sb-abcdef-auth-token=base64-x";
const cases: [string, Record<string, string>, string, ReturnType<typeof passHint>][] = [
  ["a visitor", {}, "", null],
  ["a visitor part-way through signing in", {}, "a=1; sb-abcdef-auth-token-code-verifier=x", null],
  ["just signed in, nothing kept on this device yet", {}, `a=1; ${SESSION}`, "ask"],
  ["a session kept in pieces", {}, "sb-abcdef-auth-token.0=x; sb-abcdef-auth-token.1=y", "ask"],
  ["signed in here last time", { "xplaind.app.v1": "1" }, "", "ask"],
  ["last seen with a pass", { "xp-pro": "1" }, SESSION, "pro"],
  ["last seen without one", { "xp-pro": "0", "xplaind.app.v1": "1" }, SESSION, "free"],
];

describe("PAY-30: what a Pro lesson shows before the check", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each(cases)("%s: the hint, and the same choice before paint", (_who, stored, cookie, hint) => {
    const localStorage = { getItem: (k: string) => stored[k] ?? null };
    const html = { dataset: {} as Record<string, string> };
    const document = { cookie, documentElement: html };
    vi.stubGlobal("window", { localStorage });
    vi.stubGlobal("document", document);
    expect(passHint()).toBe(hint);
    new Function("localStorage", "document", PASS_SCRIPT)(localStorage, document);
    expect(html.dataset.pass).toBe(hint === "pro" || hint === "ask" ? "check" : undefined);
  });
});
