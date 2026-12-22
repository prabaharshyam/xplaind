// PAY-26 (2026-12-22, owner: "we need to keep notifying the user that the subscription needs to be renewed from the last
// 3rd day... very minimal, very kind"): when a running pass is in its last three days, and what the reminder says.
// Pure and safe in client code: every function takes the time. Days and hours are the learner's own (GL-1), because the
// reminder says "today" and "tomorrow".

/** The third-last (3), second-last (2) and last (1) day of a pass. */
export type LastDay = 3 | 2 | 1;

const HOUR = 3_600_000;
/** A pass that ends in the small hours has the day before as its last day, since that is the last day of learning. */
const SMALL_HOURS = 6 * HOUR;
/** What "Remind me later" means. */
export const LATER_MS = 3 * HOUR;

const localDay = (ms: number) => {
  const d = new Date(ms);
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / (24 * HOUR);
};

/** Which of its last three days a pass is on; null before them, and once it has ended. */
export function lastDay(validUntil: string | null | undefined, nowMs: number): LastDay | null {
  const end = validUntil ? new Date(validUntil).getTime() : NaN;
  if (!(end > nowMs)) return null;
  const left = Math.max(0, localDay(end - SMALL_HOURS) - localDay(nowMs)) + 1;
  return left <= 3 ? (left as LastDay) : null;
}

/** "today, 10:15 pm", "tomorrow, 10:15 pm" or "Friday 25 December, 10:15 pm". */
export function endsAt(validUntil: string, nowMs: number, locale?: string): string {
  const end = new Date(validUntil);
  const days = localDay(end.getTime()) - localDay(nowMs);
  const day = days <= 0 ? "today" : days === 1 ? "tomorrow" : end.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });
  return `${day}, ${end.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" })}`;
}

/** The words, one set per day. They say when the pass ends and that nothing is lost, and ask for nothing. */
export function reminderWords(day: LastDay, validUntil: string, nowMs: number, locale?: string): { title: string; text: string } {
  const ends = endsAt(validUntil, nowMs, locale);
  if (day === 3) return { title: "Three more days of Pro", text: `Your pass runs until ${ends}. It never renews by itself. If you would like more time, a new pass adds its days after these.` };
  if (day === 2) return { title: "Hope the lessons are going well", text: `Your pass runs until ${ends}. Renew whenever it suits you: the new days start after these, so you lose none.` };
  return { title: "Thank you for learning with us", text: `Your pass runs until ${ends}. Renew to keep your Pro lessons open, or come back any time. Your progress stays saved.` };
}

/** What this device keeps: the pass's end as last heard, the day it asked, and the last reminder shown. */
export type RenewalNote = { until: string | null; asked: number; shown?: { until: string; day: LastDay; again: number | null } };

/** Whether to show the reminder now: once on each of the last three days, and again after "Remind me later". */
export function reminderDue(note: RenewalNote, nowMs: number): LastDay | null {
  const day = lastDay(note.until, nowMs);
  if (!day) return null;
  const s = note.shown;
  if (!s || s.until !== note.until || s.day !== day) return day;
  return s.again !== null && nowMs >= s.again ? day : null;
}

/** Whether to ask the server: once a day, and always just before showing, so a pass renewed a minute ago shows nothing. */
export const shouldAsk = (note: RenewalNote | null, nowMs: number): boolean => !note || localDay(note.asked) !== localDay(nowMs) || reminderDue(note, nowMs) !== null;
