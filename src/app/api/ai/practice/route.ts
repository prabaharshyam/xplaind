// EX-5: AI feedback on a drill, lab, paper or builder write-up. Pro has 10 a day and a free account two tries (plans.ts);
// runAi enforces sign-in, the limits and the monthly cap. Nothing is stored.
import { json, problem } from "@/lib/account/http";
import { body } from "@/lib/ai/route";
import { runAi } from "@/lib/ai/run";
import { routeDeadline } from "@/lib/ai/budget";
import { cleanReview, PracticeReviewRequest, practiceReviewPrompt, type ReviewPiece } from "@/lib/ai/practice-review";
import { getDrill, getGuidedPaper, getLab, getMission } from "@/lib/content";

export const maxDuration = 30;

export async function POST(request: Request) {
  const deadline = routeDeadline(maxDuration); // CO-6: the AI call gets only the time left
  const req = await body(request, PracticeReviewRequest);
  if (req instanceof Response) return req;
  const piece = pieceFor(req.kind, req.id);
  if (!piece) return problem(400, "Unknown exercise.");
  const out = await runAi({ deadline, kind: "practice", model: "fast", ...practiceReviewPrompt(piece, req.writeup), maxTokens: 800, effort: "low" });
  if (out instanceof Response) return out;
  return json({ review: cleanReview(out.data) });
}

/** The drill, lab, paper or mission the write-up is about, or null for an unknown id. */
function pieceFor(kind: ReviewPiece["kind"], id: string): ReviewPiece | null {
  if (kind === "drill") {
    const drill = getDrill(id);
    return drill ? { kind, drill } : null;
  }
  if (kind === "lab") {
    const lab = getLab(id);
    return lab ? { kind, lab } : null;
  }
  if (kind === "paper") {
    const paper = getGuidedPaper(id);
    return paper ? { kind, paper } : null;
  }
  const mission = getMission(id);
  return mission ? { kind, mission } : null;
}
