// PAY-20: the visitor's offer start time, kept in a cookie the server signs, so the browser cannot move it.
// Node only. The secret is OFFER_SECRET, or else a key derived from the Supabase service key, so no new
// setting is needed; without either the offer stays off and every pass is sold at its full price.
import { createHmac, timingSafeEqual } from "node:crypto";
import { OFFER } from "./offer";

export const OFFER_COOKIE = "xp_offer";

function secret(env: NodeJS.ProcessEnv = process.env): string | null {
  const own = env.OFFER_SECRET?.trim();
  if (own) return own;
  const service = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return service ? createHmac("sha256", service).update("xplaind-offer-cookie").digest("hex") : null;
}

/** The offer is possible on this host: there is a key to sign start times with. */
export const offerSignable = (env: NodeJS.ProcessEnv = process.env): boolean => secret(env) !== null;

const mac = (key: string, payload: string) => createHmac("sha256", key).update(payload).digest("base64url").slice(0, 32);

/** "holiday27.1766340000000.<mac>". Null without a key. */
export function signStart(startMs: number, env: NodeJS.ProcessEnv = process.env): string | null {
  const key = secret(env);
  if (!key) return null;
  const payload = `${OFFER.id}.${Math.floor(startMs)}`;
  return `${payload}.${mac(key, payload)}`;
}

/** The start time in a genuine cookie for this offer, or null for anything missing, changed or from another offer. */
export function readStart(value: string | undefined | null, env: NodeJS.ProcessEnv = process.env): number | null {
  const key = secret(env);
  if (!key || !value) return null;
  const m = /^([a-z0-9]+)\.(\d{10,16})\.([A-Za-z0-9_-]{32})$/.exec(value);
  if (!m || m[1] !== OFFER.id) return null;
  const want = Buffer.from(mac(key, `${m[1]}.${m[2]}`));
  const got = Buffer.from(m[3]);
  return want.length === got.length && timingSafeEqual(want, got) ? Number(m[2]) : null;
}
