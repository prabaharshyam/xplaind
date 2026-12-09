// EX-1: a role's final exam. GET: where the learner stands (and the questions of a running attempt).
// POST: start an attempt. PUT: submit answers. The server picks the questions, keeps the clock and
// marks the answers; the browser never sees the right answers.
import { createHash, randomInt } from "node:crypto";
import { z } from "zod";
import { json, problem, readJson, requireSession, type Session } from "@/lib/account/http";
import { getContent, getPath } from "@/lib/content";
import { lessonsByPath } from "@/lib/content/paths";
import { isHumanName } from "@/lib/content/review";
import { EXAM_MINUTES, endsAt, examState, inTime, passMark, pickQuestions, score } from "@/lib/final-exam";

type Row = { id: string; question_ids: string[]; started_at: string; submitted_at: string | null; score: number | null; passed: boolean | null };

/** The role's lessons and the signed-off check questions behind each. */
function pool(pathId: string) {
  const lessons = lessonsByPath()[pathId] ?? [];
  const reviewed = getContent()
    .checks.map((c) => c.data)
    .filter((q) => isHumanName(q.reviewed_by));
  const byLesson = new Map<string, typeof reviewed>();
  for (const q of reviewed) byLesson.set(q.stop_id, [...(byLesson.get(q.stop_id) ?? []), q]);
  const questions = new Map(lessons.flatMap((l) => byLesson.get(l.id) ?? []).map((q) => [q.id, { ...q, lessonId: q.stop_id }]));
  return { lessons, byLesson: lessons.map((l) => (byLesson.get(l.id) ?? []).map((q) => q.id)), questions };
}

async function standing(session: Session, pathId: string) {
  const { lessons } = pool(pathId);
  const ids = lessons.map((l) => l.id);
  const [{ data: stops }, { data: rows }] = await Promise.all([
    session.admin.from("stop_progress").select("stop_id").eq("user_id", session.user.id).eq("status", "done").in("stop_id", ids),
    session.admin.from("final_exam_attempts").select("id, question_ids, started_at, submitted_at, score, passed").eq("user_id", session.user.id).eq("path_id", pathId).order("started_at", { ascending: false }).limit(50),
  ]);
  const attempts = (rows ?? []) as Row[];
  const lessonsDone = new Set((stops ?? []).map((s) => s.stop_id)).size;
  const state = examState(
    ids.length > 0 && lessonsDone === ids.length,
    attempts.map((a) => ({ startedAt: new Date(a.started_at), submittedAt: a.submitted_at ? new Date(a.submitted_at) : null, passed: a.passed })),
    new Date(),
  );
  return { lessonsDone, lessonsTotal: ids.length, attempts, state };
}

/** A running attempt as the browser sees it: no right answers. */
function view(pathId: string, a: Row) {
  const { questions } = pool(pathId);
  return {
    attemptId: a.id,
    endsAt: endsAt(new Date(a.started_at)).toISOString(),
    questions: a.question_ids.flatMap((id) => {
      const q = questions.get(id);
      if (!q) return [];
      // The options in an order fixed per attempt, so the right answer's place gives nothing away.
      const order = (o: { id: string }) => createHash("sha256").update(`${a.id}:${q.id}:${o.id}`).digest("hex");
      return [{ id: q.id, stem: q.stem, options: [...q.options].sort((x, y) => order(x).localeCompare(order(y))).map((o) => ({ id: o.id, text: o.text })) }];
    }),
  };
}

export async function GET(request: Request) {
  const session = await requireSession();
  if (session instanceof Response) return session;
  const pathId = new URL(request.url).searchParams.get("path") ?? "";
  if (!getPath(pathId)) return problem(404, "No such role.");
  const s = await standing(session, pathId);
  const best = s.attempts.filter((a) => a.passed).sort((x, y) => (y.score ?? 0) - (x.score ?? 0))[0];
  const size = Math.min(60, pool(pathId).questions.size);
  return json({
    lessonsDone: s.lessonsDone,
    lessonsTotal: s.lessonsTotal,
    questions: size,
    minutes: EXAM_MINUTES,
    passMark: passMark(size),
    state: s.state,
    best: best ? { score: best.score, total: best.question_ids.length } : null,
    attempt: s.state.status === "in_progress" ? view(pathId, s.attempts[0]) : null,
  });
}

const Start = z.strictObject({ pathId: z.string().max(60) });

export async function POST(request: Request) {
  const session = await requireSession();
  if (session instanceof Response) return session;
  const parsed = Start.safeParse(await readJson(request, 1_000).catch(() => null));
  if (!parsed.success || !getPath(parsed.data.pathId)) return problem(400, "Choose a role.");
  const { pathId } = parsed.data;
  const s = await standing(session, pathId);
  if (s.state.status === "in_progress") return json(view(pathId, s.attempts[0]));
  if (s.state.status !== "ready") return problem(409, s.state.status === "locked" ? "Finish every lesson on the roadmap first." : s.state.status === "passed" ? "You have already passed this exam." : "You can try again 24 hours after your last try.");
  const picked = pickQuestions(pool(pathId).byLesson, () => randomInt(0, 2 ** 32) / 2 ** 32);
  if (!picked.length) return problem(503, "This exam is not ready yet.");
  const { data, error } = await session.admin
    .from("final_exam_attempts")
    .insert({ user_id: session.user.id, path_id: pathId, question_ids: picked })
    .select("id, question_ids, started_at, submitted_at, score, passed")
    .single();
  if (error || !data) return problem(500, "Could not start the exam. Please try again.");
  return json(view(pathId, data as Row));
}

const Submit = z.strictObject({ attemptId: z.uuid(), answers: z.record(z.string().max(80), z.string().max(8)) });

export async function PUT(request: Request) {
  const session = await requireSession();
  if (session instanceof Response) return session;
  const parsed = Submit.safeParse(await readJson(request, 20_000).catch(() => null));
  if (!parsed.success) return problem(400, "Could not read your answers.");
  const { data: a } = await session.admin.from("final_exam_attempts").select("id, path_id, question_ids, started_at, submitted_at").eq("id", parsed.data.attemptId).eq("user_id", session.user.id).maybeSingle();
  if (!a) return problem(404, "No such exam attempt.");
  if (a.submitted_at) return problem(409, "This exam was already submitted.");
  const { questions, lessons } = pool(a.path_id);
  const ids = a.question_ids as string[];
  const late = !inTime(new Date(a.started_at), new Date());
  const right = late ? 0 : score(ids, parsed.data.answers, new Map([...questions].map(([id, q]) => [id, q.correct])));
  const passed = right >= passMark(ids.length);
  const { data: saved } = await session.admin
    .from("final_exam_attempts")
    .update({ submitted_at: new Date().toISOString(), score: right, passed })
    .eq("id", a.id)
    .is("submitted_at", null)
    .select("id");
  if (!saved?.length) return problem(409, "This exam was already submitted.");
  // Lessons to revisit: where an answer was wrong or missing. Not which answer was right.
  const missed = new Set(ids.filter((id) => parsed.data.answers[id] !== questions.get(id)?.correct).map((id) => questions.get(id)?.lessonId));
  return json({
    score: right,
    total: ids.length,
    passMark: passMark(ids.length),
    passed,
    late,
    revisit: lessons.filter((l) => missed.has(l.id)).map((l) => ({ id: l.id, title: l.title })),
  });
}
