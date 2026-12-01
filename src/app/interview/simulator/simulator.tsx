"use client";

import Link from "next/link";
import { needAccount } from "@/lib/browser/account-sync";
import { useHydrated } from "@/lib/browser/hooks";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { abortRecognition, joinText, useDictation, useSpeechSupported } from "@/components/interview/speech";
import { useAiAccess } from "@/components/ai/ai-gate";
import { AnswerReviewBlock, InterviewReviewPanel, useInterviewReview } from "@/components/ai/ai-interview-review";
import { card, muted, primaryButton, secondaryButton, textLink } from "@/components/ui";
import { TRIAL_QUESTIONS, VOICE_QUESTION_COUNTS, questionLine } from "@/lib/ai/voice-interview";
import { VoiceInterviewer, primeCall, type CallQuestion } from "./voice-interviewer";
import { Exchange, Reveal, Stages, room } from "./room";
import { MAX_JD_CHARS, MIN_JD_CHARS, type InterviewSetup } from "@/lib/ai/interview-plan";
import { EXPERIENCE, ROUNDS, STYLES, experienceOf, pickForSetup, type ExperienceId, type Pickable, type RoundId, type StyleId } from "@/lib/interview/setup";
import { COMPANY_TYPES, type CompanyId } from "@/lib/prep/job";
import { recordInterview } from "@/lib/browser/activity-store";
import { recordDrill } from "@/lib/browser/drill-store";
import { todayInIST } from "@/lib/dates";
import { interviewTopicLabel } from "@/lib/interview-topics";
import { levelText } from "@/lib/levels";
import {
  type AnswerResult,
  BAND_LABEL,
  type Band,
  PACE,
  type SimQuestion,
  analyseAnswer,
  sessionReport,
} from "@/lib/interview/analyse";

const noop = () => () => {};
const useSearch = () => useSyncExternalStore(noop, () => window.location.search, () => "");

// ---- helpers --------------------------------------------------------------

const THINKING_SECONDS = 30;
const COUNTS = [3, 5, 10] as const;

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, "0")}`;
const minutes = (s: number) => (s % 60 === 0 ? `${s / 60} min` : `${Math.floor(s / 60)}.5 min`);

type Stage = { kind: "setup" } | { kind: "question"; index: number } | { kind: "report" } | { kind: "voice" };
type Answer = { text: string; seconds: number };

// ---- component ------------------------------------------------------------

/**
 * A timed mock interview. The learner answers each question out loud (Space turns
 * the microphone on and off) or by typing; at the end they get a report on the key
 * points covered and on delivery. Everything stays in this browser tab.
 */
export function Simulator({ questions, paths, aiOn = false }: { questions: Pickable[]; paths: { id: string; name: string }[]; aiOn?: boolean }) {
  // VI-27: each question's lesson, for "Learn what you missed" in the report.
  const lessons = useMemo(() => Object.fromEntries(questions.map((q) => [q.id, { id: q.stop.id, title: q.stop.title }])), [questions]);
  const search = useSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const fixedQuestion = questions.find((q) => q.id === params.get("question")) ?? null;
  // DR-1: opened from the daily drill, so a finished answer counts as today's drill.
  const drill = !!fixedQuestion && params.get("drill") === "1";
  const urlPath = paths.some((p) => p.id === params.get("path")) ? params.get("path") : null;
  const speechSupported = useSpeechSupported();

  const [pathChoice, setPathChoice] = useState<string | null>(null);
  const pathId = pathChoice ?? urlPath ?? "";
  const [count, setCount] = useState<number>(5);
  const [voice, setVoice] = useState(true);
  const [stage, setStage] = useState<Stage>({ kind: "setup" });
  const [session, setSession] = useState<SimQuestion[]>([]);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [voiceCount, setVoiceCount] = useState<number>(3);
  // VI-11: what the interview is for, asked before it starts.
  // VI-28: or the learner's resume, so she asks about their own projects.
  const [source, setSource] = useState<"role" | "jd" | "resume">("role");
  // VI-29, VI-30: the round, the kind of company and a tougher interviewer.
  const [round, setRound] = useState<RoundId>("technical");
  const [companyType, setCompanyType] = useState<CompanyId | "">("");
  const [tough, setTough] = useState(false);
  // PREP-1: the interview prep plan links here with the learner's experience already chosen.
  const urlExp = experienceOf(params.get("exp"))?.id ?? "";
  const [expChoice, setExperience] = useState<ExperienceId | "" | null>(null);
  const experience = expChoice ?? urlExp;
  const [style, setStyle] = useState<StyleId>("mixed");
  const [company, setCompany] = useState("");
  const [jd, setJd] = useState("");
  const [planning, setPlanning] = useState(false);
  const hydrated = useHydrated();
  const [planError, setPlanError] = useState<{ message: string; upgrade?: string } | null>(null);
  const [call, setCall] = useState<{ questions: CallQuestion[]; setup?: InterviewSetup; plan?: string | null; pathId: string | null; trial?: boolean } | null>(null);
  // VI-13: checked again after each AI interview, so a used free interview shows as used.
  const [checked, setChecked] = useState(0);
  const pro = useProStatus(checked);
  /** VI-13: a free account's one free AI interview (or, signed out, the one an account brings). */
  const freeTry = pro === "trial" || pro === "signin";
  const callCount = freeTry ? TRIAL_QUESTIONS : voiceCount;
  const [howStage, setHowStage] = useState(0);
  // VI-12: the questions the AI interviewer will ask, picked as the setup changes and shown in the preview.
  // Fixed on the first render (the page is prerendered); a new draw after each start, or on "Other questions".
  const [seed, setSeed] = useState(1);
  const reshuffle = () => setSeed((s) => (s * 1103515245 + 12345) % 2 ** 31);
  const preview = useMemo(
    () => pickForSetup(questions, { pathId: pathId || null, experience: experience || null, style, count: Math.max(...COUNTS), seed, round }) as SimQuestion[],
    [questions, pathId, experience, style, seed, round],
  );

  const setupFields = (): InterviewSetup | undefined => {
    const fields: InterviewSetup = {
      ...(pathId ? { pathId } : {}),
      ...(experience ? { experience } : {}),
      ...(company.trim() ? { company: company.trim() } : {}),
      ...(round !== "technical" && source === "role" ? { round } : {}),
      ...(companyType ? { companyType } : {}),
      ...(tough ? { tough: true } : {}),
    };
    return Object.keys(fields).length ? fields : undefined;
  };
  /** VI-1 and VI-11: the AI interviewer (Pro), for a role or for a pasted job description. */
  const startVoice = async () => {
    if (!needAccount("interview")) return; // SU-1, and PV-2: accounts are for adults only
    setPlanError(null);
    primeCall(); // VI-31: this tap is the agreement and the start, so unlock sound and the microphone now
    if (source === "role" || fixedQuestion) {
      setCall({ questions: fixedQuestion ? [fixedQuestion] : preview.slice(0, callCount), setup: setupFields(), pathId: pathId || null, trial: pro === "trial" });
      reshuffle();
      setStage({ kind: "voice" });
      window.scrollTo({ top: 0 });
      return;
    }
    setPlanning(true);
    try {
      const res = await fetch("/api/ai/voice/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [source === "resume" ? "resume" : "jd"]: jd, count: voiceCount, ...(experience ? { experience } : {}), ...(company.trim() ? { company: company.trim() } : {}) }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; upgrade?: string; plan?: string | null; pathId?: string | null; questions?: CallQuestion[] };
      if (!res.ok || !data.questions?.length) return setPlanError({ message: data.error ?? "We could not plan your interview. Try again in a minute.", upgrade: data.upgrade });
      // VI-29, VI-30: the company type and tough mode go with every call, plan or not.
      const extraSetup = { ...(companyType ? { companyType } : {}), ...(tough ? { tough: true } : {}) };
      setCall({ questions: data.questions, plan: data.plan ?? null, pathId: data.pathId ?? null, ...(Object.keys(extraSetup).length ? { setup: extraSetup } : {}) });
      setStage({ kind: "voice" });
      window.scrollTo({ top: 0 });
    } catch {
      setPlanError({ message: "We could not reach the interviewer. Check your connection and try again." });
    } finally {
      setPlanning(false);
    }
  };

  const start = (useVoice: boolean) => {
    if (!needAccount("interview")) return; // SU-1: the mock interview needs a free account
    setVoice(useVoice && speechSupported);
    setSession(fixedQuestion ? [fixedQuestion] : preview.slice(0, count));
    reshuffle();
    setAnswers([]);
    setStage({ kind: "question", index: 0 });
  };

  const submit = (answer: Answer) => {
    if (stage.kind !== "question") return;
    const next = [...answers, answer];
    setAnswers(next);
    setStage(stage.index + 1 < session.length ? { kind: "question", index: stage.index + 1 } : { kind: "report" });
    window.scrollTo({ top: 0 });
  };

  if (stage.kind === "question") {
    const q = session[stage.index];
    return (
      <Stage>
        <QuestionScreen
          key={q.id}
          q={q}
          position={stage.index + 1}
          total={session.length}
          voice={voice}
          onVoiceFailed={() => setVoice(false)}
          onSubmit={submit}
        />
      </Stage>
    );
  }

  if (stage.kind === "voice") {
    return call ? (
      <Stage>
        <VoiceInterviewer
          questions={call.questions}
          pathId={call.pathId}
          setup={call.setup}
          plan={call.plan}
          trial={call.trial}
          lessons={lessons}
          onReport={drill && fixedQuestion ? (r) => r.answered > 0 && recordDrill({ day: todayInIST(), questionId: fixedQuestion.id, score: r.score }) : undefined}
          onExit={() => {
            setStage({ kind: "setup" });
            setChecked((n) => n + 1);
          }}
        />
      </Stage>
    ) : null;
  }

  if (stage.kind === "report") {
    return (
      <Stage>
      <Report
        questions={session}
        answers={answers}
        onRetry={() => setStage({ kind: "setup" })}
        aiOn={aiOn}
        pathId={pathId || null}
        drill={drill}
      />
      {drill && <DrillDone />}
      </Stage>
    );
  }

  const jdMode = source !== "role" && !fixedQuestion;
  const fromResume = source === "resume";
  const jdShort = jd.trim().length < MIN_JD_CHARS;
  const roleName = paths.find((p) => p.id === pathId)?.name ?? "";
  // VI-12: the live line. As the setup changes, the interviewer's real opening line and first question
  // change with it; these are the questions she will ask when the learner starts.
  const planned = fixedQuestion ? [fixedQuestion] : preview.slice(0, callCount);
  const opening = jdMode
    ? null
    : planned[0]
      ? questionLine(0, planned.length, planned[0].question, { role: roleName, company: company.trim(), experience: experience || null, focus: [] })
      : null;
  const minutesFor = (n: number) => (n === 3 ? "about 15 minutes" : "about 25 minutes");
  const proNo = pro === "no";

  // VI-13: planning from a job post is Pro, also for someone with the free interview still to use.
  // A tap before hydration did nothing (seen as flaky browser tests): the start buttons stay disabled until React is ready.
  const aiAction = proNo || (freeTry && jdMode) ? (
    <Link href="/pricing" className={room.action}>
      {proNo ? "Get Pro to start" : "Get Pro to plan from a job post"}
    </Link>
  ) : freeTry ? (
    <button type="button" onClick={() => void startVoice()} disabled={!hydrated} className={room.action}>
      Start my free AI interview
    </button>
  ) : (
    <button type="button" onClick={() => void startVoice()} disabled={!hydrated || planning || (jdMode && jdShort)} className={room.action}>
      {planning ? "Planning your interview…" : jdMode ? "Plan and start the AI interview" : "Start the AI interviewer"}
    </button>
  );

  return (
    <div className={`${room.ground} overflow-x-clip`}>
      {/* ---- the first screen: what this is, shown by a real follow-up ---- */}
      <section aria-labelledby="sim-title" className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-10 px-4 pt-12 pb-16 sm:px-8 md:pt-20 md:pb-28 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div>
          <h1 id="sim-title" className="text-[clamp(2.6rem,5.5vw,4.25rem)] leading-[1] font-medium tracking-[-0.04em]">
            <span className="xp-line">
              <span>Rehearse your</span>
            </span>
            <span className="xp-line">
              <span>AI interview</span>
            </span>
            <span className="xp-line">
              <span>before the</span>
            </span>
            <span className="xp-line">
              <span>real one</span>
            </span>
          </h1>
          <div className="xp-after-lines">
            <p className="mt-8 max-w-[34rem] text-lg leading-8 md:text-xl md:leading-9">
              Pick your role or paste the job post. Answer out loud. Zarina, our AI interviewer, follows up on what you actually say, then gives you a hiring verdict, a
              score for each skill and a 4-week plan for what to fix.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a href="#setup" className={room.action}>
                {freeTry ? "Try a 2-question interview" : "Set up my interview"}
              </a>
              <a
                href="#how"
                onClick={() => setHowStage(3)}
                className={`${room.link} inline-flex min-h-12 items-center`}
              >
                See a sample report
              </a>
            </div>
            {/* PS-4: say what the account gives, so the free try is not a surprise. */}
            {freeTry && <p className="mt-4 text-base leading-7">Your account comes with one 2-question interview, full report included.</p>}
          </div>
        </div>
        {/* VI-23 (2026-11-27, owner): no demo conversation on phones, so the setup starts a screen higher. */}
        <Reveal className="flex justify-center max-md:hidden lg:justify-end">
          <Exchange />
        </Reveal>
      </section>

      {/* ---- the setup: a sentence the learner fills in, and the line she will open with ---- */}
      <section id="setup" aria-labelledby="setup-heading" className="scroll-mt-20 bg-white dark:bg-zinc-900">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-10 px-4 py-16 sm:px-8 md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:py-24">
          <div className="flex min-w-0 flex-col gap-6">
            <h2 id="setup-heading" className="text-[clamp(1.875rem,3vw,2.25rem)] leading-[1.05] font-medium tracking-[-0.03em]">
              What are you preparing for?
            </h2>
            {fixedQuestion ? (
              <p className="text-xl leading-8">
                <span className={room.soft}>One question:</span> {fixedQuestion.question}
              </p>
            ) : (
              <>
                <fieldset className="min-w-0">
                  <legend className="sr-only">Set up the interview from</legend>
                  <div className="grid w-full grid-cols-1 rounded-[1.5rem] bg-zinc-100 p-1 sm:inline-grid sm:grid-cols-3 dark:bg-zinc-800 sm:w-auto sm:rounded-full">
                    {(
                      [
                        ["role", "Choose a role"],
                        ["jd", "Paste a job description"],
                        ["resume", "Use my resume"],
                      ] as const
                    ).map(([id, label]) => (
                      <label
                        key={id}
                        className="flex min-h-11 cursor-pointer items-center justify-center rounded-[1.25rem] px-3 py-1 text-center text-base leading-5 font-medium text-zinc-700 sm:rounded-full transition-colors has-[:checked]:bg-white has-[:checked]:text-zinc-900 has-[:checked]:shadow-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-700 dark:text-zinc-300 dark:has-[:checked]:bg-zinc-950 dark:has-[:checked]:text-zinc-100 sm:px-5"
                      >
                        <input type="radio" name="source" checked={source === id} onChange={() => setSource(id)} className="sr-only" />
                        {label}
                      </label>
                    ))}
                  </div>
                </fieldset>

                {source !== "role" && (
                  <label className="flex min-w-0 flex-col gap-2">
                    <span className="text-base font-medium">{fromResume ? "Your resume" : "Job description"}</span>
                    <textarea
                      value={jd}
                      onChange={(e) => setJd(e.target.value.slice(0, MAX_JD_CHARS))}
                      rows={7}
                      aria-describedby="jd-help"
                      placeholder={fromResume ? "Paste your resume as text: your projects, roles and skills." : "Paste the job post: the role, what you would do and the skills it asks for."}
                      className={`${room.field} min-h-44 py-3 leading-7`}
                    />
                    <span id="jd-help" className={`text-sm leading-6 ${room.soft}`}>
                      {jd.length} of {MAX_JD_CHARS} characters.{" "}
                      {fromResume
                        ? "Zarina asks about your own projects, as a real interviewer does. Sent to our AI to plan the interview, and not stored. Leave out your name, phone number, email and address."
                        : "Sent to our AI to plan the interview, and not stored. Leave out your name, phone number and email."}
                    </span>
                  </label>
                )}

                <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
                  {source === "role" && (
                    <label className="flex min-w-0 flex-col gap-2">
                      <span className="text-base font-medium">Role</span>
                      <select value={pathId} onChange={(e) => setPathChoice(e.target.value)} className={room.field}>
                        <option value="">Any AI role</option>
                        {paths.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label className="flex min-w-0 flex-col gap-2">
                    <span className="text-base font-medium">Experience needed</span>
                    <select value={experience} onChange={(e) => setExperience(e.target.value as ExperienceId | "")} className={room.field}>
                      <option value="">{source === "jd" ? "As the job description says" : fromResume ? "As my resume shows" : "Any level"}</option>
                      {EXPERIENCE.map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  {source === "role" && (
                    <label className="flex min-w-0 flex-col gap-2">
                      <span className="text-base font-medium">Round</span>
                      <select value={round} onChange={(e) => setRound(e.target.value as RoundId)} className={room.field}>
                        {ROUNDS.map((x) => (
                          <option key={x.id} value={x.id}>
                            {x.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  {source === "role" && round === "technical" && (
                    <label className="flex min-w-0 flex-col gap-2">
                      <span className="text-base font-medium">Kind of questions</span>
                      <select value={style} onChange={(e) => setStyle(e.target.value as StyleId)} className={room.field}>
                        {STYLES.map((x) => (
                          <option key={x.id} value={x.id}>
                            {x.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                  <label className="flex min-w-0 flex-col gap-2">
                    <span className="text-base font-medium">Company (optional)</span>
                    <input
                      value={company}
                      onChange={(e) => setCompany(e.target.value.slice(0, 60))}
                      autoComplete="organization"
                      placeholder="For example, Infosys"
                      className={room.field}
                    />
                  </label>
                  <label className="flex min-w-0 flex-col gap-2">
                    <span className="text-base font-medium">Kind of company</span>
                    <select value={companyType} onChange={(e) => setCompanyType(e.target.value as CompanyId | "")} className={room.field}>
                      <option value="">Any</option>
                      {COMPANY_TYPES.map((x) => (
                        <option key={x.id} value={x.id}>
                          {x.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                {/* VI-30: a tougher interviewer, for the last days before the real one. */}
                <label className="flex min-h-11 cursor-pointer items-start gap-3 text-base leading-6">
                  <input type="checkbox" checked={tough} onChange={(e) => setTough(e.target.checked)} className="mt-1 size-5 shrink-0 accent-brand-700" />
                  <span>
                    <span className="font-medium">Tough interviewer</span>{" "}
                    <span className={room.soft}>Two follow-ups on every question, pressed harder. For the last days before your interview.</span>
                  </span>
                </label>
              </>
            )}
          </div>

          {/* The interviewer, ready: her opening line, the length, and the one action. */}
          <div className="flex min-w-0 flex-col gap-6 rounded-[2rem] bg-[var(--background)] p-6 ring-1 ring-zinc-200 md:p-8 dark:bg-zinc-950 dark:ring-zinc-800">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-300 text-lg font-semibold text-brand-950">
                Z
              </span>
              <span>
                <span className="block text-lg font-semibold">Zarina</span>
                <span className={`block text-sm ${room.soft}`}>{freeTry ? "AI interviewer · your first interview is free" : "AI interviewer · Pro"}</span>
              </span>
            </div>
            {!fixedQuestion && freeTry && !jdMode && (
              <p className="text-base leading-6">
                <span className="font-medium">{TRIAL_QUESTIONS} questions, about 10 minutes,</span> <span className={room.soft}>with follow-ups and the full report. One free interview per account, no card needed.</span>
              </p>
            )}
            {!fixedQuestion && !freeTry && (
              <label className="flex max-w-xs flex-col gap-2">
                <span className="text-base font-medium">Questions with the AI interviewer</span>
                <select value={voiceCount} onChange={(e) => setVoiceCount(Number(e.target.value))} className={room.field}>
                  {VOICE_QUESTION_COUNTS.map((n) => (
                    <option key={n} value={n}>
                      {n} questions, {minutesFor(n)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {/* VI-31 (2026-11-30, owner chose item 3): what the learner agrees to sits by the start button, so the
                start goes straight into the call instead of a separate "Before you start" screen (VI-2 consent kept). */}
            {!proNo && !(freeTry && jdMode) && (
              <div role="note" aria-labelledby="agree-note" className="flex flex-col gap-2 rounded-2xl bg-zinc-100 p-4 text-sm leading-6 dark:bg-zinc-900">
                <p id="agree-note" className="font-semibold">
                  Before you start
                </p>
                <ul className="flex flex-col gap-1.5">
                  <li>Sit somewhere quiet, ideally with earphones: other voices and noise lower your score.</li>
                  <li>
                    Your spoken answers go to Sarvam AI to become text; Xplaind does not keep the recordings. Only the text goes to Anthropic&apos;s Claude for
                    follow-ups and your report, which is kept in your account until you delete it.
                  </li>
                  <li>Prefer not to send your voice? Tap Type on the call screen and write your answers.</li>
                </ul>
                <p className="font-medium">Starting means you agree to this.</p>
              </div>
            )}
            <div className="flex flex-col gap-3">
              {aiAction}
              {freeTry && jdMode && (
                <p className={`text-base leading-6 ${room.soft}`}>
                  Your free AI interview works with a role.{" "}
                  <button type="button" onClick={() => setSource("role")} className={`${room.link} min-h-11`}>
                    Choose a role instead
                  </button>
                </p>
              )}
              {jdMode && jdShort && !proNo && !freeTry && (
                <p className={`text-sm leading-6 ${room.soft}`}>Paste at least {MIN_JD_CHARS} characters of the job description to plan the interview.</p>
              )}
              <p role="status" className="sr-only">
                {planning ? "Planning your interview from the job description." : ""}
              </p>
              {planError && (
                <p role="alert" className="rounded-2xl bg-rose-50 p-3 text-base leading-6 text-rose-950 dark:bg-rose-950/40 dark:text-rose-100">
                  {planError.message}{" "}
                  {planError.upgrade && (
                    <Link href={planError.upgrade} className={room.link}>
                      See Pro
                    </Link>
                  )}
                </p>
              )}
              {proNo && (
                <p className={`text-base leading-6 ${room.soft}`}>
                  You have had your free AI interview. More are part of Pro.{" "}
                  <a href="#warm-up" className={room.link}>
                    Or warm up free
                  </a>
                </p>
              )}
            </div>
            {/* VI-21: the start button comes before her opening line, so a phone reaches it without scrolling past the whole quote. */}
            <div className="flex flex-col gap-4 border-t border-zinc-200 pt-6 dark:border-zinc-800">
              {opening && <p className={`text-base font-medium ${room.soft}`}>She will open with</p>}
              <p aria-live="polite" className="text-lg leading-8">
                {opening ? (
                  <>&ldquo;{opening}&rdquo;</>
                ) : (
                  "She reads the job post, picks the questions from our bank that fit it, and writes one or two for this exact job. Then she opens the call."
                )}
              </p>
              {opening && !fixedQuestion && (
                <button type="button" onClick={reshuffle} className={`${room.link} -mt-2 min-h-11 self-start text-base`}>
                  Other questions
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ---- how it works: drag through the four stages, the last is the report ---- */}
      <section id="how" aria-labelledby="how-heading" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-20 sm:px-8 md:py-32">
        <Reveal>
          <h2 id="how-heading" className="max-w-3xl text-[clamp(1.875rem,3vw,2.25rem)] leading-[1.05] font-medium tracking-[-0.03em]">
            Like a real interview, not a quiz
          </h2>
          <p className="mt-4 max-w-2xl text-lg leading-8">
            Every follow-up is written from what you just said, and the report quotes your own words back to you, so you know exactly what to fix.
          </p>
        </Reveal>
        <Reveal className="mt-10" delay={90}>
          <Stages stage={howStage} onStage={setHowStage} />
        </Reveal>
      </section>

      {/* ---- what is free and what is Pro, set like a menu; the free warm-up starts here ---- */}
      <section id="warm-up" aria-labelledby="menu-heading" className="scroll-mt-20 bg-white dark:bg-zinc-900">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-10 px-4 py-20 sm:px-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:py-28">
          <Reveal>
            <h2 id="menu-heading" className="text-[clamp(1.875rem,3vw,2.25rem)] leading-[1.05] font-medium tracking-[-0.03em]">
              Warm-up or the real thing
            </h2>
            <p className={`mt-4 text-lg leading-8`}>Warm up free with written questions. When it matters, rehearse it out loud with Zarina.</p>
          </Reveal>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal delay={90}>
              <h3 className="text-2xl font-medium">AI interview</h3>
              <ul className="mt-6 flex flex-col gap-5">
                {[
                  ["Questions asked out loud", "In a natural Indian English voice, hands-free.", true],
                  ["Follow-ups on your answer", "One or two, built from the words you used.", true],
                  ["Set up from a job post", "Questions picked and written for that job.", false],
                  ["A verdict and skill scores", "Each score backed by a quote of what you said.", true],
                  ["A four-week plan", "What to practise next, week by week.", true],
                ].map(([name, note, inTrial]) => (
                  <li key={name as string}>
                    <span className="flex justify-between gap-4 text-lg font-medium">
                      {name}
                      {/* VI-13: what the free interview includes, while it is still to use. */}
                      <span className="shrink-0 text-brand-800 dark:text-brand-300">{freeTry && inTrial ? "Free once" : "Pro"}</span>
                    </span>
                    <span className={`block text-base leading-6 ${room.soft}`}>{note}</span>
                  </li>
                ))}
              </ul>
              <a href="#setup" className={`${room.action} mt-8`}>
                {freeTry ? "Try it free" : "Set up my interview"}
              </a>
            </Reveal>
            <Reveal delay={180}>
              <h3 className="text-2xl font-medium">Free warm-up</h3>
              <ul className="mt-6 flex flex-col gap-5">
                {[
                  ["Written questions, timed", "Read each one and answer by voice or typing."],
                  ["Key points you covered", "Checked against our reviewed answer."],
                  ["No follow-ups, no verdict", "It checks words, not how you would do in the room."],
                ].map(([name, note]) => (
                  <li key={name}>
                    <span className="flex justify-between gap-4 text-lg font-medium">
                      {name}
                      <span className={`shrink-0 ${room.soft}`}>Free</span>
                    </span>
                    <span className={`block text-base leading-6 ${room.soft}`}>{note}</span>
                  </li>
                ))}
              </ul>
              {jdMode ? (
                <p className="mt-8 text-base leading-6">
                  Practising from a job description or resume needs the AI interviewer. To warm up free,{" "}
                  <button type="button" onClick={() => setSource("role")} className={`${room.link} min-h-11`}>
                    choose a role instead
                  </button>
                  .
                </p>
              ) : (
                <div className="mt-8 flex flex-col gap-4">
                  {!fixedQuestion && (
                    <fieldset className="min-w-0">
                      <legend className="text-base font-medium">Questions</legend>
                      <div className="mt-2 flex max-w-xs gap-2">
                        {COUNTS.map((n) => (
                          <label
                            key={n}
                            className="flex min-h-11 flex-1 cursor-pointer items-center justify-center rounded-full bg-zinc-100 text-base font-medium text-zinc-700 has-[:checked]:bg-brand-700 has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-700 dark:bg-zinc-800 dark:text-zinc-300"
                          >
                            <input type="radio" name="count" value={n} checked={count === n} onChange={() => setCount(n)} className="sr-only" />
                            {n}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                  )}
                  <div className="flex flex-wrap gap-3">
                    {speechSupported ? (
                      <>
                        <button type="button" onClick={() => start(true)} className={room.quiet}>
                          Allow the microphone and start
                        </button>
                        <button type="button" onClick={() => start(false)} className={room.quiet}>
                          Type my answers instead
                        </button>
                      </>
                    ) : (
                      <button type="button" onClick={() => start(false)} className={room.quiet}>
                        Start, typing my answers
                      </button>
                    )}
                  </div>
                  <p className={`text-sm leading-6 ${room.soft}`}>
                    Uses the role and experience you chose above. Your voice and answers stay in this browser; Chrome and Edge send audio to Google or
                    Microsoft to turn it into text. Prefer not to? Type instead.
                  </p>
                </div>
              )}
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---- the close: one sentence, one action ---- */}
      <section aria-labelledby="close-heading" className="mx-auto max-w-7xl px-4 pt-[18svh] pb-[14svh] sm:px-8">
        <Reveal>
          <h2 id="close-heading" className="max-w-[34ch] text-xl leading-8 font-normal md:text-2xl md:leading-9">
            Your next interview will be spoken. Rehearse it out loud with Zarina first.
          </h2>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href="#setup" className={room.action}>
              Set up my interview
            </a>
            {proNo && (
              <Link href="/pricing" className={`${room.link} inline-flex min-h-12 items-center`}>
                See Pro plans
              </Link>
            )}
          </div>
        </Reveal>
      </section>
    </div>
  );
}

/** The question, call and report screens: a plain reading column (the room is for the setup only). */
const Stage = ({ children }: { children: React.ReactNode }) => <div className="mx-auto max-w-3xl px-4 py-8">{children}</div>;

/** VI-11: whether this learner has Pro, from today's AI allowance; "unknown" until Pro is open or while loading. */
/**
 * VI-12 and VI-13: may this visitor use the AI interviewer? "yes" with Pro; "trial" for a free account
 * whose one free interview is unused; "signin" when signed out (an account brings the free interview);
 * "no" once the free interview is used; "unknown" while loading, or before Pro opens.
 */
type ProStatus = "yes" | "trial" | "signin" | "no" | "unknown";
function useProStatus(checked: number): ProStatus {
  const [pro, setPro] = useState<ProStatus>("unknown");
  useEffect(() => {
    let live = true;
    type Usage = { show: boolean; signin?: boolean; tier?: string; trial?: boolean; used?: number; limit?: number };
    fetch("/api/ai/usage?kind=voice_trial")
      .then((r): Promise<Usage> | Usage => (r.ok ? r.json() : { show: false }))
      .then((u) => {
        if (!live) return;
        if (u.signin) return setPro("signin");
        if (!u.show) return;
        if (u.tier === "pro") return setPro("yes");
        // Any use of the report allowance (2, so a failed report can be retried) means the free interview is used.
        setPro(u.trial && (u.used ?? 0) === 0 && (u.limit ?? 0) > 0 ? "trial" : "no");
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [checked]);
  return pro;
}

// ---- one question ---------------------------------------------------------

function QuestionScreen({
  q,
  position,
  total,
  voice,
  onVoiceFailed,
  onSubmit,
}: {
  q: SimQuestion;
  position: number;
  total: number;
  voice: boolean;
  onVoiceFailed: () => void;
  onSubmit: (a: Answer) => void;
}) {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState<number>(0);
  const [shownAt] = useState(() => Date.now());
  const submitted = useRef(false);
  const micButton = useRef<HTMLButtonElement>(null);

  const elapsed = startedAt === null ? 0 : Math.max(0, (now - startedAt) / 1000);
  const left = Math.max(0, q.answer_seconds - elapsed);
  const thinkingLeft = Math.max(0, THINKING_SECONDS - (now - shownAt) / 1000);

  const beginClock = useCallback(() => setStartedAt((s) => s ?? Date.now()), []);
  const dictation = useDictation({ onStart: beginClock, onBlocked: onVoiceFailed });
  const { text, setText, interim, listening, notice, toggle: toggleMic, abort } = dictation;

  const finish = useCallback(
    (override?: string) => {
      if (submitted.current) return;
      submitted.current = true;
      abort();
      const seconds = startedAt === null ? 0 : Math.min(q.answer_seconds, (Date.now() - startedAt) / 1000);
      onSubmit({ text: (override ?? joinText(text, interim)).trim(), seconds });
    },
    [abort, onSubmit, q.answer_seconds, startedAt, text, interim],
  );

  // The clock ticks four times a second. It starts when the learner starts, or after the thinking time.
  useEffect(() => {
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      setStartedAt((s) => s ?? (t - shownAt >= THINKING_SECONDS * 1000 ? t : null));
    }, 250);
    return () => window.clearInterval(id);
  }, [shownAt]);
  const timeUp = startedAt !== null && left <= 0;
  useEffect(() => {
    if (timeUp) finish();
  }, [timeUp, finish]);

  // Space toggles the microphone anywhere except while typing; Enter submits.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = el?.tagName === "TEXTAREA" || el?.tagName === "INPUT" || el?.tagName === "SELECT";
      if (e.key === " " && voice && !typing && el?.tagName !== "BUTTON" && el?.tagName !== "A") {
        e.preventDefault();
        toggleMic();
      } else if (e.key === "Enter" && !e.shiftKey && (el?.tagName === "TEXTAREA" || el === document.body)) {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [voice, toggleMic, finish]);

  useEffect(() => {
    micButton.current?.focus();
    return () => abortRecognition();
  }, []);

  const lowTime = startedAt !== null && left <= 15;

  return (
    <div className="flex flex-col gap-5">
      <p className={`text-sm ${muted}`}>
        Question {position} of {total} · {interviewTopicLabel(q.topic)} · {levelText(q.level)} · {minutes(q.answer_seconds)} to answer
      </p>
      <h2 className="text-2xl leading-9 font-semibold text-balance">{q.question}</h2>

      <div className="flex items-center gap-3" aria-live="off">
        <span
          className={`font-mono text-3xl tabular-nums ${lowTime ? "text-rose-700 dark:text-rose-400" : ""}`}
          aria-hidden="true"
        >
          {clock(startedAt === null ? q.answer_seconds : left)}
        </span>
        <span className={`text-sm ${muted}`}>
          {startedAt === null
            ? `Think first. The clock starts when you start, or in ${Math.ceil(thinkingLeft)} s.`
            : listening
              ? "Listening…"
              : "Time left"}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded bg-zinc-200 dark:bg-zinc-800" aria-hidden="true">
        <div
          className={`h-full ${lowTime ? "bg-rose-600" : "bg-emerald-600"}`}
          style={{ width: `${startedAt === null ? 100 : (left / q.answer_seconds) * 100}%` }}
        />
      </div>
      <p className="sr-only" aria-live="polite">
        {startedAt !== null && Math.ceil(left) === 30 ? "30 seconds left" : ""}
        {startedAt !== null && Math.ceil(left) === 10 ? "10 seconds left" : ""}
      </p>

      {voice && (
        <button
          ref={micButton}
          type="button"
          onClick={toggleMic}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              e.stopPropagation();
              finish();
            }
          }}
          aria-pressed={listening}
          className={`${listening ? "bg-rose-700 text-white hover:bg-rose-800" : "bg-brand-700 text-white hover:bg-brand-800"} inline-flex min-h-14 items-center justify-center gap-3 rounded-full px-6 py-3 text-lg font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700`}
        >
          <span
            aria-hidden="true"
            className={`inline-block size-3 rounded-full ${listening ? "motion-safe:animate-pulse bg-white" : "bg-white"}`}
          />
          {listening ? "Stop the microphone" : text ? "Speak more" : "Start speaking"}
          <span className="text-sm font-normal opacity-80">(Space)</span>
        </button>
      )}

      {notice && (
        <p role="alert" className="rounded-2xl bg-amber-50 p-3 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
          {notice}
        </p>
      )}

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium">Your answer{voice ? " (you can edit it)" : ""}</span>
        <textarea
          value={listening ? joinText(text, interim) : text}
          readOnly={listening}
          onChange={(e) => {
            beginClock();
            setText(e.target.value);
          }}
          rows={7}
          placeholder={voice ? "Press Space and start talking…" : "Type your answer as you would say it…"}
          className="rounded-2xl border border-zinc-400 bg-white p-3 leading-7 dark:border-zinc-600 dark:bg-zinc-950"
        />
        <span className={`text-xs ${muted}`}>Enter submits; Shift and Enter starts a new line.</span>
      </label>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={() => finish()} className={primaryButton}>
          Submit answer (Enter)
        </button>
        <button
          type="button"
          onClick={() => finish("")}
          className={secondaryButton}
        >
          Skip this question
        </button>
      </div>
    </div>
  );
}

// ---- the report -----------------------------------------------------------

const LENGTH_NOTE: Record<AnswerResult["delivery"]["length"], string> = {
  empty: "No answer",
  short: "Ended early",
  good: "Good length",
  "ran-out": "Ran out of time",
};

const BAND_TONE: Record<Band, { bar: string; chip: string }> = {
  strong: { bar: "bg-emerald-600", chip: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200" },
  good: { bar: "bg-sky-600", chip: "bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200" },
  partial: { bar: "bg-amber-500", chip: "bg-amber-100 text-amber-950 dark:bg-amber-950 dark:text-amber-200" },
  weak: { bar: "bg-rose-600", chip: "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200" },
  none: { bar: "bg-zinc-400", chip: "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200" },
};

const STRUCTURE_CHECKS: { key: keyof AnswerResult["structure"]; label: string; tip: string }[] = [
  { key: "definition", label: "Opens with a clear definition", tip: "Start with one sentence that says what it is." },
  { key: "example", label: "Gives an example", tip: "Add a short, concrete example from a real product or project." },
  { key: "tradeoff", label: "Names a trade-off or limit", tip: "Say when it does not work, or what it costs." },
  { key: "practice", label: "Connects to real use", tip: "Say how you would build, test or measure it." },
];

/** A labelled 0 to 100 bar. */
function Meter({ value, band, label }: { value: number; band: Band; label: string }) {
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
      <div className={`h-full ${BAND_TONE[band].bar}`} style={{ width: `${value}%` }} />
    </div>
  );
}

function Report({ questions, answers, onRetry, aiOn, pathId, drill = false }: { questions: SimQuestion[]; answers: Answer[]; onRetry: () => void; aiOn: boolean; pathId: string | null; drill?: boolean }) {
  const results = useMemo(
    () => questions.map((q, i) => analyseAnswer(q, answers[i]?.text ?? "", answers[i]?.seconds ?? 0)),
    [questions, answers],
  );
  const report = useMemo(() => sessionReport(questions, results), [questions, results]);
  const access = useAiAccess(aiOn);
  const ai = useInterviewReview(questions.map((q, i) => ({ questionId: q.id, answer: answers[i]?.text ?? "" })), pathId);
  const aiById = new Map(ai.review?.answers.map((a) => [a.questionId, a]) ?? []);
  const heading = useRef<HTMLHeadingElement>(null);
  const recorded = useRef(false);
  useEffect(() => heading.current?.focus(), []);
  // Count the session for the streak: dates and scores only, never the answers.
  useEffect(() => {
    if (recorded.current) return;
    recorded.current = true;
    recordInterview({ on: todayInIST(), answered: report.answered, total: questions.length, averageScore: report.averageScore });
    // DR-1: a one-question drill, answered, counts as today's drill.
    if (drill && questions.length === 1 && report.answered > 0) recordDrill({ day: todayInIST(), questionId: questions[0].id, score: Math.round(report.averageScore * 20) });
  }, [report, questions, drill]);

  const paceNote =
    report.pace === null
      ? "Not enough speech to judge"
      : report.pace > PACE.fast
        ? `${report.pace} words a minute: a little fast`
        : report.pace < PACE.slow
          ? `${report.pace} words a minute: a little slow`
          : `${report.pace} words a minute: comfortable`;

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="report-heading" className="flex flex-col gap-4">
        <h2 id="report-heading" ref={heading} tabIndex={-1} className="text-2xl font-semibold">
          Your interview report
        </h2>
        <div className="rounded-2xl bg-zinc-100 p-4 md:p-5 dark:bg-zinc-900">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-semibold">How well you know these concepts</p>
            <p>
              <span className="text-3xl font-semibold">{report.understanding}%</span>{" "}
              <span className={`ml-1 rounded-full px-2.5 py-0.5 text-sm font-medium ${BAND_TONE[report.band].chip}`}>{BAND_LABEL[report.band]}</span>
            </p>
          </div>
          <div className="mt-3">
            <Meter value={report.understanding} band={report.band} label="Overall understanding" />
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Score", `${report.averageScore} / 5`],
              ["Key points", `${report.coveredPoints} of ${report.totalPoints}`],
              ["Answered", `${report.answered} of ${questions.length}`],
              ["Fillers", `${report.fillersPerMinute} a minute`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl bg-white p-3 dark:bg-zinc-950">
                <dt className={`text-sm ${muted}`}>{k}</dt>
                <dd className="mt-1 text-xl font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm leading-6">
            <span className="font-medium">Pace:</span> {paceNote}.
          </p>
        </div>
        <p className={`text-sm ${muted}`}>
          Understanding combines the key points you covered, how close your answer is to the model answer, and how you built it
          (definition, example, trade-off, real use). It matches words, so it cannot tell if a statement is wrong
          {aiOn ? ": use the AI analysis for that." : "."} Filler counts depend on the speech service, which often leaves out “um” and “uh”.
        </p>
      </section>

      <InterviewReviewPanel access={access} state={ai} answered={report.answered} />

      {report.concepts.length > 0 && (
        <section aria-labelledby="concepts-heading" className="flex flex-col gap-3">
          <h3 id="concepts-heading" className="text-xl font-semibold">
            Concept by concept
          </h3>
          <ul className="grid gap-3 sm:grid-cols-2">
            {report.concepts.map((c) => (
              <li key={c.topic} className={card}>
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-semibold">{interviewTopicLabel(c.topic)}</p>
                  <p className="text-sm font-medium">{c.understanding}%</p>
                </div>
                <div className="mt-2">
                  <Meter value={c.understanding} band={c.band} label={`Understanding of ${interviewTopicLabel(c.topic)}`} />
                </div>
                <p className={`mt-2 text-sm ${muted}`}>
                  {BAND_LABEL[c.band]} · {c.questions} {c.questions === 1 ? "question" : "questions"}
                </p>
                {c.band !== "strong" && c.lessons.length > 0 && (
                  <p className="mt-1 text-sm">
                    Revise:{" "}
                    {c.lessons.map((l, i) => (
                      <span key={l.id}>
                        {i > 0 && ", "}
                        <Link href={`/stop/${l.id}`} className={textLink}>
                          {l.title}
                        </Link>
                      </span>
                    ))}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {report.fixes.length > 0 && (
        <section aria-labelledby="fix-heading">
          <h3 id="fix-heading" className="text-xl font-semibold">
            Fix these first
          </h3>
          <ol className="mt-3 list-decimal pl-6 leading-7 [&_li]:mt-2">
            {report.fixes.map((f) => (
              <li key={f.text}>{f.text}</li>
            ))}
          </ol>
        </section>
      )}

      <section aria-labelledby="each-heading" className="flex flex-col gap-4">
        <h3 id="each-heading" className="text-xl font-semibold">
          Question by question
        </h3>
        {questions.map((q, i) => {
          const r = results[i];
          const aiReview = aiById.get(q.id);
          const said = answers[i]?.text ?? "";
          const covered = r.points.filter((p) => p.covered);
          const missed = r.points.filter((p) => !p.covered);
          return (
            <article key={q.id} className={card}>
              <h4 className="font-semibold leading-7">
                {i + 1}. {q.question}
              </h4>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-sm font-medium ${BAND_TONE[r.band].chip}`}>{BAND_LABEL[r.band]}</span>
                <span className="text-sm font-medium">{r.understanding}%</span>
                <span className={`text-sm ${muted}`}>· {r.score} / 5 key points</span>
              </div>
              <div className="mt-2">
                <Meter value={r.understanding} band={r.band} label={`Understanding, question ${i + 1}`} />
              </div>
              <p className={`mt-2 text-sm ${muted}`}>
                {LENGTH_NOTE[r.delivery.length]} · {Math.round(r.delivery.secondsUsed)} s of {q.answer_seconds} s · {r.delivery.words} words
                {r.delivery.wordsPerMinute !== null ? ` · ${r.delivery.wordsPerMinute} words a minute` : ""}
                {r.delivery.fillers.total > 0 ? ` · fillers: ${r.delivery.fillers.top.map((f) => `“${f.word}” ${f.count}`).join(", ")}` : ""}
              </p>

              {r.band !== "none" && (
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  <div className="rounded-2xl bg-emerald-50 p-3 dark:bg-emerald-950/30">
                    <h5 className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">What you covered</h5>
                    {covered.length ? (
                      <ul className="mt-1 flex flex-col gap-2 text-sm leading-6">
                        {covered.map((p) => (
                          <li key={p.point}>
                            <span aria-hidden="true" className="text-emerald-700 dark:text-emerald-400">✓ </span>
                            <span className="font-medium">{p.point}</span>
                            {p.evidence && <span className={`block ${muted}`}>You said: “{p.evidence}”</span>}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-sm">None of the key points yet.</p>
                    )}
                  </div>
                  <div className="rounded-2xl bg-rose-50 p-3 dark:bg-rose-950/30">
                    <h5 className="text-sm font-semibold text-rose-900 dark:text-rose-200">What you missed</h5>
                    {missed.length ? (
                      <ul className="mt-1 flex flex-col gap-1 text-sm leading-6">
                        {missed.map((p) => (
                          <li key={p.point}>
                            <span aria-hidden="true" className="text-rose-700 dark:text-rose-400">✗ </span>
                            {p.point}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-sm">Nothing: every key point is there.</p>
                    )}
                  </div>
                </div>
              )}

              {r.band !== "none" && (
                <div className="mt-3">
                  <h5 className="text-sm font-semibold">Compared with the model answer: {Math.round(r.reference.score * 100)}% of its key terms</h5>
                  <div className="mt-1 flex flex-wrap gap-1.5 text-xs">
                    {r.reference.matched.map((t) => (
                      <span key={`m-${t}`} className="rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                        ✓ {t}
                      </span>
                    ))}
                    {r.reference.missed.slice(0, 8).map((t) => (
                      <span key={`x-${t}`} className="rounded-full bg-zinc-100 px-2 py-0.5 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                        <span className="sr-only">not used: </span>
                        {t}
                      </span>
                    ))}
                  </div>
                  <h5 className="mt-3 text-sm font-semibold">How you built the answer</h5>
                  <ul className="mt-1 grid gap-1 text-sm leading-6 sm:grid-cols-2">
                    {STRUCTURE_CHECKS.map((c) => (
                      <li key={c.key}>
                        <span aria-hidden="true" className={r.structure[c.key] ? "text-emerald-700 dark:text-emerald-400" : "text-zinc-500"}>
                          {r.structure[c.key] ? "✓ " : "○ "}
                        </span>
                        {c.label}
                        <span className="sr-only">{r.structure[c.key] ? ": yes" : ": not yet"}</span>
                        {!r.structure[c.key] && <span className={`block text-xs ${muted}`}>{c.tip}</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {aiReview && <AnswerReviewBlock r={aiReview} locked={ai.locked} />}

              <details className="mt-3">
                <summary className="min-h-11 cursor-pointer font-medium">Your answer next to the model answer</summary>
                <div className="mt-2 grid gap-3 md:grid-cols-2">
                  <div>
                    <p className="text-sm font-medium">You said</p>
                    <p className="mt-1 rounded-2xl border border-zinc-200 p-3 leading-7 whitespace-pre-wrap dark:border-zinc-800">{said || "No answer."}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">A strong short answer</p>
                    <p className="mt-1 rounded-2xl bg-zinc-100 p-3 leading-7 dark:bg-zinc-900">{q.short_answer}</p>
                  </div>
                </div>
              </details>
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <Link href={`/interview/${q.id}`} className={textLink}>
                  Full answer and follow-ups
                </Link>
                <Link href={`/stop/${q.stop.id}`} className={textLink}>
                  Lesson: {q.stop.title}
                </Link>
              </p>
            </article>
          );
        })}
      </section>

      <div className="flex flex-col gap-3 sm:flex-row print:hidden">
        <button type="button" onClick={onRetry} className={primaryButton}>
          New interview
        </button>
        <button type="button" onClick={() => window.print()} className={secondaryButton}>
          Print or save as PDF
        </button>
      </div>
      <p className={`text-sm ${muted}`}>This report is not saved. Print it or save it as a PDF to keep it.</p>
    </div>
  );
}

/** DR-1: after a drill, back to the drill page for the streak and tomorrow's question. */
function DrillDone() {
  return (
    <p className="mt-6 rounded-2xl bg-brand-50 p-4 leading-7 dark:bg-brand-950/40">
      <span className="font-semibold">Today&apos;s drill is done.</span>{" "}
      <Link href="/interview/drill" className={textLink}>
        See your streak
      </Link>
    </p>
  );
}
