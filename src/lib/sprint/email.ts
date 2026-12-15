// SP-8: the Proof Sprint email for one Monday, sent from the existing Monday cron. At most six per sprint:
// the Monday before it starts, each of the 4 build weeks, and the first Monday of the defend weeks.
// Pure: no database or UI imports.
import { sprintLabel, sprintPhase } from "./dates";

export type SprintEmailInput = {
  sprintStart: string;
  today: string;
  projectTitle: string;
  shipped: boolean;
  siteUrl: string;
  unsubscribeUrl: string;
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const WEEK_FOCUS = {
  1: "get the smallest version running end to end",
  2: "make it work on real inputs and fix what breaks",
  3: "measure it: pick 2 or 3 numbers and test them",
  4: "finish the demo, the write-up and your numbers",
} as const;

/** The email due on `today` for a learner in the sprint that starts on `sprintStart`, or null if none is due. */
export function sprintEmail(i: SprintEmailInput): { subject: string; text: string; html: string } | null {
  const phase = sprintPhase(i.sprintStart, i.today);
  const me = `${i.siteUrl}/sprint/me`;
  let label: string;
  let subject: string;
  let lead: string;
  let action: string;
  if (phase.kind === "before") {
    if (phase.daysToStart > 7) return null;
    label = "Proof Sprint";
    subject = "Your Proof Sprint starts Monday";
    lead = `Your Proof Sprint starts ${sprintLabel(i.sprintStart)}. Your project: ${i.projectTitle}. Open the project guide and its lesson list before then.`;
    action = "See your sprint";
  } else if (phase.kind === "build") {
    label = `Week ${phase.week} of 4`;
    subject = `Week ${phase.week}: ${WEEK_FOCUS[phase.week]}, then tell us what you shipped`;
    lead = `This week on ${i.projectTitle}: ${WEEK_FOCUS[phase.week]}. When you are done, write one line on your sprint page: what did you ship this week?`;
    action = "Check in";
  } else if (phase.kind === "defend") {
    if (phase.daysLeft <= 7) return null;
    label = "Ship and defend";
    subject = "Ship it and defend it";
    lead = i.shipped
      ? `You shipped ${i.projectTitle}. Now defend it: an AI mock interview asks about your own project, and the score can go on your proof page.`
      : `The build weeks are over. Ship ${i.projectTitle}: a demo or code link, a short write-up and 2 or 3 numbers you measured. Then defend it in an AI mock interview.`;
    action = i.shipped ? "Defend your project" : "Ship your project";
  } else return null;

  const text = [label, "", lead, "", `${action}: ${me}`, "", "Xplaind", "", `Stop these emails: ${i.unsubscribeUrl}`].join("\n");
  const html = `<!doctype html><html><body style="margin:0;background:#fafafa;font-family:Arial,Helvetica,sans-serif;color:#18181b">
<div style="max-width:560px;margin:0 auto;padding:24px">
<p style="font-size:13px;color:#52525b;margin:0 0 8px">${esc(label)}</p>
<p style="font-size:16px;line-height:24px;margin:0 0 16px">${esc(lead)}</p>
<p style="font-size:16px;line-height:24px;margin:0 0 24px"><a href="${esc(me)}" style="color:#0e4a50">${esc(action)}</a></p>
<p style="font-size:13px;color:#52525b;margin:0">Xplaind · <a href="${esc(i.unsubscribeUrl)}" style="color:#52525b">Stop these emails</a></p>
</div></body></html>`;
  return { subject, text, html };
}

type SprintConsent = { email: string | null; email_consent_at: string | null; unsubscribed_at: string | null; unsubscribe_token: string };

/** SP-8: where a sprint email may go, or null. Only with the learner's own opt-in when they joined. */
export function sprintRecipient(e: SprintConsent | null | undefined, siteUrl: string): { email: string; unsubscribeUrl: string } | null {
  if (!e?.email || !e.email_consent_at || e.unsubscribed_at) return null;
  return { email: e.email, unsubscribeUrl: `${siteUrl}/api/sprint/unsubscribe?token=${e.unsubscribe_token}` };
}
