import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  open: true,
  user: { id: "u1" } as { id: string } | null,
  authError: null as { name?: string; status?: number } | null,
  row: null as { valid_until: string } | null,
  dbError: null as object | null,
  asked: [] as string[],
}));

vi.mock("./config", () => ({ proOpen: () => state.open }));
vi.mock("@/lib/supabase/server", () => ({
  userClient: async () => ({
    auth: { getUser: async () => ({ data: { user: state.user }, error: state.authError }) },
    from: () => ({
      select: () => ({
        eq: (_col: string, id: string) => {
          state.asked.push(id);
          return { maybeSingle: async () => ({ data: state.row, error: state.dbError }) };
        },
      }),
    }),
  }),
}));

import { proAccess } from "./pro-access";

const NOW = Date.parse("2026-12-22T12:00:00Z");

describe("who can open Pro lessons (PAY-23)", () => {
  beforeEach(() => Object.assign(state, { open: true, user: { id: "u1" }, authError: null, row: null, dbError: null, asked: [] }));

  it("opens for a pass that is running, and closes once it has ended", async () => {
    state.row = { valid_until: "2026-12-22T12:00:01Z" };
    expect(await proAccess(NOW)).toBe("open");
    state.row = { valid_until: "2026-12-22T12:00:00Z" };
    expect(await proAccess(NOW)).toBe("locked");
    expect(state.asked).toEqual(["u1", "u1"]);
  });
  it("stays locked for a free account and asks a visitor to sign in", async () => {
    expect(await proAccess(NOW)).toBe("locked");
    state.user = null;
    state.authError = { status: 400 };
    expect(await proAccess(NOW)).toBe("signin");
  });
  it("never calls a failed check a missing pass", async () => {
    state.dbError = { message: "timeout" };
    expect(await proAccess(NOW)).toBe("error");
    state.user = null;
    state.authError = { status: 503 };
    expect(await proAccess(NOW)).toBe("error");
    state.authError = { name: "AuthRetryableFetchError", status: 0 };
    expect(await proAccess(NOW)).toBe("error");
  });
  it("locks nothing while passes cannot be bought", async () => {
    state.open = false;
    state.user = null;
    expect(await proAccess(NOW)).toBe("open");
  });
});
