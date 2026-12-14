// MX-1 (2026-12-01, owner chose it): the owner's metrics page. Who may see it, and the shares it shows.
// Pure: no network, no database.

/** OWNER_EMAILS: a comma-separated list of the emails that may open the metrics page. */
export function isOwner(email: string | null | undefined, env: Record<string, string | undefined> = process.env): boolean {
  const list = (env.OWNER_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return !!email && list.includes(email.trim().toLowerCase());
}

/** "42%" of a share, or "–" when there is nothing to divide by. */
export const pct = (part: number, whole: number): string => (whole > 0 ? `${Math.round((part / whole) * 100)}%` : "–");

/** Rupees from paise, Indian grouping, no decimals. */
export const rupees = (paise: number): string => `₹${Math.round(paise / 100).toLocaleString("en-IN")}`;

export type Metrics = {
  today: string;
  learners: number;
  signups_7d: number;
  signups_30d: number;
  dau: number;
  wau: number;
  mau: number;
  weekly: { week_start: string; signups: number; active: number; drills: number; interviews: number }[];
  retention: { week_start: string; size: number; w1: number; w2: number; w4: number; mature_w1: boolean; mature_w2: boolean; mature_w4: boolean }[];
  activation_30d: { signups: number; first_lesson: number; first_interview: number; first_drill: number };
  paying_now: number;
  payers_total: number;
  revenue_paise_30d: number;
  revenue_paise_total: number;
  /** GL-2: US dollar revenue, in cents; absent before the GL-2 migration. */
  revenue_cents_30d?: number;
  revenue_cents_total?: number;
  paid_by_plan: Record<string, number>;
  ai_cost_usd_30d: number;
  ai_users_30d: number;
  drills_today: number;
  funnel_30d: Record<string, number>;
};

/** A retention cell: the share, or "not yet" while the cohort is too young to have that week. */
export const retentionCell = (n: number, size: number, mature: boolean): string => (!mature ? "not yet" : pct(n, size));

/** DAU ÷ MAU, the "stickiness" investors ask about. */
export const stickiness = (m: Pick<Metrics, "dau" | "mau">): string => pct(m.dau, m.mau);
