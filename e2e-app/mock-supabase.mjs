// APP-0: a stand-in for Supabase during the signed-in browser tests. The accounts-on test build points at
// http://localhost:54321, so both the browser and the Next server talk to this, never to a real project.
// It knows one learner, answers every table read with no rows, and accepts every write. PAY-23: the learner's Pro pass
// comes from the test token's own "pass" claim ("active", "ended" or "until:<time>"), so tests can be any learner at the same time.
import { createServer } from "node:http";

import { USER } from "./learner.mjs";

const port = Number(process.env.MOCK_SUPABASE_PORT || 54321);
const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-headers": "*",
  "access-control-allow-methods": "GET,POST,PATCH,PUT,DELETE,HEAD,OPTIONS",
  "access-control-expose-headers": "content-range",
};

/** The one entitlements row this token's learner has, if any. */
function passRow(req) {
  try {
    const claims = JSON.parse(Buffer.from((req.headers.authorization ?? "").split(".")[1], "base64url").toString());
    if (claims.pass === "broken") return "broken";
    const day = claims.pass === "active" ? 20 : claims.pass === "ended" ? -1 : 0;
    const until = String(claims.pass ?? "").startsWith("until:") ? claims.pass.slice(6) : day ? new Date(Date.now() + day * 86_400_000).toISOString() : null;
    return until ? [{ user_id: USER.id, plan_id: "pass_month", valid_until: until }] : [];
  } catch {
    return [];
  }
}

/** AN-4: accounts made with email and password that have no profile yet. The first write of one answers as new, as on the real site. */
let fresh = 0;
const session = () => {
  const now = Math.floor(Date.now() / 1000);
  const part = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const jwt = `${part({ alg: "HS256", typ: "JWT" })}.${part({ sub: USER.id, email: USER.email, role: "authenticated", aud: "authenticated", iat: now, exp: now + 3600 })}.test`;
  return { access_token: jwt, token_type: "bearer", expires_in: 3600, expires_at: now + 3600, refresh_token: "test-refresh", user: USER };
};

createServer((req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${port}`);
  const send = (status, body, headers = {}) => {
    res.writeHead(status, { "content-type": "application/json", ...cors, ...headers });
    res.end(body === undefined ? "" : JSON.stringify(body));
  };
  if (req.method === "OPTIONS") return send(204);
  const p = url.pathname;
  const signed = /^Bearer\s+\S+\.\S+\.\S+/.test(req.headers.authorization ?? "");
  if (p === "/auth/v1/user") return signed ? send(200, USER) : send(401, { code: 401, msg: "no session" });
  if (p.startsWith("/auth/v1/.well-known/jwks.json")) return send(200, { keys: [] });
  if (p === "/auth/v1/logout") return send(204);
  if (p === "/auth/v1/signup") {
    fresh += 1;
    return send(200, session());
  }
  if (p === "/auth/v1/token" && url.searchParams.get("grant_type") === "password") return send(200, session());
  if (p.startsWith("/auth/v1/")) return send(200, {});
  if (p.startsWith("/rest/v1/rpc/")) return send(200, null);
  if (p.startsWith("/rest/v1/")) {
    // PAY-27: a learner with a pass, running or ended, has bought before.
    if (req.method === "HEAD" && p === "/rest/v1/payments") return send(200, undefined, { "content-range": `*/${passRow(req).length ? 1 : 0}` });
    if (req.method === "HEAD") return send(200, undefined, { "content-range": "*/0" });
    // The server's own key asks whether the learner has a profile, before an order.
    if (req.method === "GET" && p === "/rest/v1/profiles" && req.headers.authorization === "Bearer test") return send(200, [{ id: USER.id }]);
    if (req.method === "GET" && p === "/rest/v1/entitlements") {
      const rows = passRow(req);
      return rows === "broken" ? send(500, { message: "down", code: "XX000", details: "", hint: null }) : send(200, rows);
    }
    if (req.method === "GET") {
      if ((req.headers.accept ?? "").includes("vnd.pgrst.object")) return send(406, { code: "PGRST116", message: "no rows", details: "", hint: null });
      return send(200, [], { "content-range": "*/0" });
    }
    if (req.method === "POST" && p === "/rest/v1/profiles" && fresh > 0) {
      fresh -= 1;
      return send(201, [{ id: USER.id }]);
    }
    return send(201, []);
  }
  if (p === "/health") return send(200, { ok: true });
  return send(404, {});
}).listen(port, () => console.log(`mock supabase on ${port}`));
