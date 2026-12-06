// AP-1: AI feedback on typed answers to a lesson's "Try it" questions. One call per check, counted as an answer
// grading (the "grade" allowance). Only lessons whose exercise has a rubric offer it.
import { json, problem } from "@/lib/account/http";
import { cleanPractice, PracticeRequest, practicePrompt } from "@/lib/ai/features";
import { body } from "@/lib/ai/route";
import { runAi } from "@/lib/ai/run";
import { gradedExercise } from "@/lib/ai/catalog";

export const maxDuration = 60;

export async function POST(request: Request) {
  const req = await body(request, PracticeRequest);
  if (req instanceof Response) return req;
  const lesson = gradedExercise(req.lessonId);
  if (!lesson) return problem(400, "This lesson has no AI feedback.");
  if (req.answers.length > lesson.questions.length || !req.answers.some((a) => a.trim())) return problem(400, "Write at least one answer first.");
  const { asked, ...prompt } = practicePrompt(lesson, req.answers);
  const out = await runAi({ kind: "grade", ...prompt, maxTokens: 4_000, effort: "low" });
  if (out instanceof Response) return out;
  return json(cleanPractice(out.data, lesson.questions, asked));
}
