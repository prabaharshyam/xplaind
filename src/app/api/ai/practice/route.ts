// EX-5: AI feedback on a drill or lab write-up. Pro has 10 a day and a free account two tries (plans.ts);
// runAi enforces sign-in, the limits and the monthly cap. Nothing is stored.
import { json, problem } from "@/lib/account/http";
import { body } from "@/lib/ai/route";
import { runAi } from "@/lib/ai/run";
import { routeDeadline } from "@/lib/ai/budget";
import { cleanReview, PracticeReviewRequest, practiceReviewPrompt } from "@/lib/ai/practice-review";
import { getDrill, getLab } from "@/lib/content";

export const maxDuration = 30;

export async function POST(request: Request) {
  const deadline = routeDeadline(maxDuration); // CO-6: the AI call gets only the time left
  const req = await body(request, PracticeReviewRequest);
  if (req instanceof Response) return req;
  const drill = req.kind === "drill" ? getDrill(req.id) : undefined;
  const lab = req.kind === "lab" ? getLab(req.id) : undefined;
  const piece = drill ? { kind: "drill" as const, drill } : lab ? { kind: "lab" as const, lab } : null;
  if (!piece) return problem(400, "Unknown exercise.");
  const out = await runAi({ deadline, kind: "practice", model: "fast", ...practiceReviewPrompt(piece, req.writeup), maxTokens: 800, effort: "low" });
  if (out instanceof Response) return out;
  return json({ review: cleanReview(out.data) });
}
