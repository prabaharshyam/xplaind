"use client";

import Link from "next/link";
import { Icon } from "@/components/art/icons";
import { SIGNUP_EVENT, needAccount } from "@/lib/browser/account-sync";
import { useHydrated } from "@/lib/browser/hooks";
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { InAppNote } from "@/components/in-app-note";
import { abortRecognition, joinText, useDictation, useSpeechSupported } from "@/components/interview/speech";
import { useAiAccess } from "@/components/ai/ai-gate";
import { AnswerReviewBlock, InterviewReviewPanel, useInterviewReview } from "@/components/ai/ai-interview-review";
import { card, goButtonLg, muted, primaryButton, secondaryButton, textLink } from "@/components/ui";
import { TRIAL_QUESTIONS, VOICE_QUESTION_COUNTS } from "@/lib/ai/voice-interview";
import { DemoCall, VoiceInterviewer, primeCall, type CallQuestion } from "./voice-interviewer";
import { DesignReview } from "./design-review";
import { ProjectDefence } from "./project-defence";
import { Stages, room } from "./room";
import { ZarinaOrb } from "@/components/interview/zarina";
import { AppPageHeader, Field, Panel, fieldControl } from "@/components/app";
import { MAX_JD_CHARS, MIN_JD_CHARS, type InterviewSetup } from "@/lib/ai/interview-plan";
import { EXPERIENCE, ROUNDS, STYLES, experienceOf, interviewArc, pickForSetup, type ExperienceId, type Pickable, type RoundId, type StyleId } from "@/lib/interview/setup";
import { SEEN_KEY, markSeen, mergeSeen, parseSeen, randomSeed } from "@/lib/interview/seen";
import { read, serverSnapshot, subscribe } from "@/lib/browser/storage";
import { deviceSeen, saveSeen } from "@/lib/browser/interview-seen";
import type { SavedSummary } from "@/lib/interview/reports";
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

/** AQ-1: shown in the call preview when the chosen role has no question to sample. */
const SAMPLE_FALLBACK = "Walk me through how you would build a retrieval system for support tickets.";
/** AQ-1: the kind of questions, as the options summary line says it. */
const STYLE_WORDS: Record<StyleId, string> = { mixed: "Mixed questions", concepts: "Concept questions", scenarios: "Scenario questions" };
/** AQ-1: the setup, kept in this tab while a signed-out learner signs up. */
const SETUP_KEY = "xp-sim-setup";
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
export function Simulator({
  questions,
  paths,
  aiOn = false,
  projectTitles = {},
  reviewProjects = [],
  demoQuestion = null,
  guide,
}: {
  questions: Pickable[];
  /** AQ-2: the sample report's first question, passed only when NEXT_PUBLIC_SHOTS is "1", for the ?demo=call screenshot. */
  demoQuestion?: string | null;
  paths: { id: string; name: string }[];
  aiOn?: boolean;
  /** SP-6: guided project titles by id, for the sprint project defence. */
  projectTitles?: Record<string, string>;
  /** SA-4: guided projects that end in a design review. */
  reviewProjects?: { id: string; title: string }[];
  /** CR-1: the page's own explanation for a new visitor, under the setup only, never during a call or a report. */
  guide?: ReactNode;
}) {
  // VI-27: each question's lesson, for "Learn what you missed" in the report.
  const lessons = useMemo(() => Object.fromEntries(questions.map((q) => [q.id, { id: q.stop.id, title: q.stop.title }])), [questions]);
  const search = useSearch();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const fixedQuestion = questions.find((q) => q.id === params.get("question")) ?? null;
  // DR-1: opened from the daily drill, so a finished answer counts as today's drill.
  const drill = !!fixedQuestion && params.get("drill") === "1";
  // SP-6: opened from the sprint page to defend the learner's own shipped project.
  const projectMode = params.get("mode") === "project";
  // SA-4: or opened from a guided project, to review the design the learner made.
  const reviewProject = projectMode ? reviewProjects.find((p) => p.id === params.get("project")) : undefined;
  const [designSummary, setDesignSummary] = useState("");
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
  const [planError, setPlanError] = useState<{ message: string; upgrade?: string; sprint?: string } | null>(null);
  const [call, setCall] = useState<{ questions: CallQuestion[]; setup?: InterviewSetup; plan?: string | null; pathId: string | null; trial?: boolean } | null>(null);
  // VI-13: checked again after each AI interview, so a used free interview shows as used.
  const [checked, setChecked] = useState(0);
  const pro = useProStatus(checked);
  const proKnown = pro === "loading" ? "unknown" : pro;
  /** VI-13: a free account's one free AI interview (or, signed out, the one an account brings). */
  // While the account loads, the page is written for a first-time visitor (their free 2 questions): most are, and the
  // button is off until it has loaded, so nobody starts the wrong length.
  const freeTry = pro === "trial" || pro === "signin" || (pro === "loading" && source === "role");
  const callCount = freeTry ? TRIAL_QUESTIONS : voiceCount;
  const [howStage, setHowStage] = useState(0);
  // VI-12: the questions the AI interviewer will ask, picked as the setup changes and shown in the preview.
  // VI-34: the prerendered page starts from seed 1; the browser draws a random seed on arrival and after
  // each start, and questions asked before (this device, and the account's saved reports) come last.
  // CR-1: no random number on the server. With Cache Components, one there drops the whole page from the prerendered
  // HTML, so search engines saw only "Loading the mock interview". `arrival` is read only after hydration.
  const [arrival] = useState(() => (typeof window === "undefined" ? 1 : randomSeed()));
  const [drawSeed, setSeed] = useState<number | null>(null);
  const seed = drawSeed ?? (hydrated ? arrival : 1);
  const reshuffle = () => setSeed(randomSeed());
  const seenRaw = useSyncExternalStore(subscribe, () => read(SEEN_KEY), serverSnapshot);
  const [accountReports, setAccountReports] = useState<SavedSummary[]>([]);
  const seen = useMemo(() => mergeSeen(parseSeen(seenRaw), accountReports), [seenRaw, accountReports]);
  const signedIn = pro === "yes" || pro === "trial" || pro === "no";
  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    fetch("/api/interview/reports")
      .then((r) => (r.ok ? r.json() : { reports: [] }))
      .then((d: { reports?: SavedSummary[] }) => live && setAccountReports(d.reports ?? []))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [signedIn]);
  /** VI-34: records questions as asked, on this device. */
  const remember = (ids: readonly string[], customTexts: readonly string[] = []) => saveSeen(markSeen(deviceSeen(), ids, Date.now(), customTexts));
  const preview = useMemo(
    () => pickForSetup(questions, { pathId: pathId || null, experience: experience || null, style, count: Math.max(...COUNTS), seed, round, seen: seen.ids }) as SimQuestion[],
    [questions, pathId, experience, style, seed, round, seen],
  );
  /** VI-35: the first n questions of the draw, in the shape of a real interview. */
  const drawn = (n: number) => interviewArc(preview, n, { experience: experience || null, style, round, seen: seen.ids }) as SimQuestion[];

  // AQ-1: the options fold, and the phone start bar shown while the start column is out of view.
  const [optionsOpen, setOptionsOpen] = useState(false);
  const startRef = useRef<HTMLDivElement>(null);
  const [startHidden, setStartHidden] = useState(false);
  const [keyboard, setKeyboard] = useState(false);
  const inSetup = stage.kind === "setup" && !projectMode;
  useEffect(() => {
    const el = startRef.current;
    if (!inSetup || !el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setStartHidden(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, [inSetup]);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const check = () => setKeyboard(vv.height < window.innerHeight * 0.75);
    vv.addEventListener("resize", check);
    return () => vv.removeEventListener("resize", check);
  }, []);
  const bar = inSetup && startHidden && !optionsOpen && !keyboard;

  // AQ-1: signed out, keep the choices through the sign-up and put them back when the page loads again.
  const signUpToStart = () => {
    try {
      sessionStorage.setItem(SETUP_KEY, JSON.stringify({ pathId, experience, source, round, style, company, companyType, tough, voiceCount }));
    } catch {
      // Private mode or storage full: the sign-up still opens, the choices just start fresh.
    }
    window.dispatchEvent(new CustomEvent(SIGNUP_EVENT, { detail: { reason: "interview" } }));
  };
  useEffect(() => {
    let saved: Record<string, unknown> | null = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(SETUP_KEY) ?? "null");
      sessionStorage.removeItem(SETUP_KEY);
    } catch {
      return;
    }
    if (!saved || typeof saved !== "object") return;
    const { pathId: p, experience: x, source: src, round: r, style: st, company: c, companyType: ct, tough: t, voiceCount: n } = saved;
    /* eslint-disable react-hooks/set-state-in-effect -- a one-time restore from sessionStorage after sign-up */
    if (typeof p === "string" && (p === "" || paths.some((q) => q.id === p))) setPathChoice(p);
    if (typeof x === "string" && (x === "" || EXPERIENCE.some((e) => e.id === x))) setExperience(x as ExperienceId | "");
    if (src === "role" || src === "jd" || src === "resume") setSource(src);
    if (ROUNDS.some((q) => q.id === r)) setRound(r as RoundId);
    if (STYLES.some((q) => q.id === st)) setStyle(st as StyleId);
    if (typeof c === "string") setCompany(c.slice(0, 60));
    if (ct === "" || COMPANY_TYPES.some((q) => q.id === ct)) setCompanyType(ct as CompanyId | "");
    if (typeof t === "boolean") setTough(t);
    if (typeof n === "number" && (VOICE_QUESTION_COUNTS as readonly number[]).includes(n)) setVoiceCount(n);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [paths]);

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
    if ((source === "role" || fixedQuestion) && !projectMode) {
      const asked = fixedQuestion ? [fixedQuestion] : drawn(callCount);
      setCall({ questions: asked, setup: setupFields(), pathId: pathId || null, trial: pro === "trial" });
      remember(asked.map((q) => q.id));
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
        // SP-6: the server reads a sprint project from the learner's account; SA-4: a design summary is sent as typed.
        body: JSON.stringify(
          projectMode
            ? { mode: "project", ...(reviewProject ? { review: { projectId: reviewProject.id, summary: designSummary } } : {}) }
            : {
                [source === "resume" ? "resume" : "jd"]: jd,
                count: voiceCount,
                ...(experience ? { experience } : {}),
                ...(company.trim() ? { company: company.trim() } : {}),
                // VI-34, VI-39: what was asked before, so the plan draws fresh bank questions and new custom ones.
                ...(Object.keys(seen.ids).length
                  ? { seen: Object.entries(seen.ids).sort((a, b) => b[1] - a[1]).slice(0, 300).map(([id]) => id) }
                  : {}),
                ...(seen.custom.length ? { avoid: seen.custom } : {}),
              },
        ),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; upgrade?: string; sprint?: string; plan?: string | null; pathId?: string | null; questions?: (CallQuestion & { custom?: boolean })[] };
      if (!res.ok || !data.questions?.length) return setPlanError({ message: data.error ?? "We could not plan your interview. Try again in a minute.", upgrade: data.upgrade, sprint: data.sprint });
      // VI-29, VI-30: the company type and tough mode go with every call, plan or not.
      const extraSetup = { ...(companyType ? { companyType } : {}), ...(tough ? { tough: true } : {}) };
      if (!projectMode) remember(data.questions.map((q) => q.id), data.questions.filter((q) => q.custom).map((q) => q.question));
      setCall({
        questions: data.questions,
        plan: data.plan ?? null,
        pathId: data.pathId ?? null,
        ...(projectMode ? { trial: pro === "trial" } : {}),
        ...(Object.keys(extraSetup).length ? { setup: extraSetup } : {}),
      });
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
    const asked = fixedQuestion ? [fixedQuestion] : drawn(count);
    setSession(asked);
    remember(asked.map((q) => q.id));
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

  // AQ-2: a still call screen for the product screenshots; never on the live site (demoQuestion is null there).
  if (demoQuestion && params.get("demo") === "call") {
    return <DemoCall question={demoQuestion} total={TRIAL_QUESTIONS} onExit={() => window.history.back()} />;
  }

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
          role={paths.find((p) => p.id === call.pathId)?.name ?? null}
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

  if (reviewProject)
    return <DesignReview project={reviewProject} pro={proKnown} hydrated={hydrated} planning={planning} error={planError} summary={designSummary} onSummary={setDesignSummary} onStart={() => void startVoice()} />;
  if (projectMode) {
    return <ProjectDefence titles={projectTitles} pro={proKnown} hydrated={hydrated} planning={planning} error={planError} onStart={() => void startVoice()} />;
  }

  const jdMode = source !== "role" && !fixedQuestion;
  const fromResume = source === "resume";
  const jdShort = jd.trim().length < MIN_JD_CHARS;
  const minutesFor = (n: number) => (n === 3 ? "about 15 minutes" : "about 25 minutes");
  const proNo = pro === "no";

  // VI-13: planning from a job post is Pro, also for someone with the free interview still to use.
  // A tap before hydration did nothing (seen as flaky browser tests): the start buttons stay disabled until React is ready.
  // AQ-1: signed out, the start button opens the sign-up prompt and keeps the choices for after it.
  const signedOut = pro === "signin";
  const suffix = fixedQuestion || jdMode ? null : freeTry ? "about 10 minutes" : minutesFor(voiceCount);
  const startText = (
    <>
      {planning ? "Planning your interview…" : jdMode ? "Plan and start my interview" : "Start my interview"}
      {suffix && !planning && <span className="text-card font-normal text-white/80">{suffix}</span>}
    </>
  );
  const startClass = `${goButtonLg} w-full flex-wrap gap-x-3 gap-y-0 leading-5`;
  const aiAction = signedOut ? (
    <button type="button" onClick={signUpToStart} className={startClass}>
      Sign up free to start
    </button>
  ) : proNo || (freeTry && jdMode) ? (
    <Link href="/pricing" className={startClass}>
      {proNo ? "Get Pro to start" : "Get Pro to plan from a job post"}
    </Link>
  ) : (
    <button type="button" onClick={() => void startVoice()} disabled={!hydrated || pro === "loading" || planning || (jdMode && jdShort && !freeTry)} className={startClass}>
      {startText}
    </button>
  );
  const sample = fixedQuestion?.question ?? drawn(callCount)[0]?.question ?? SAMPLE_FALLBACK;
  const optionsSummary = [
    source === "jd" ? "From a job description" : source === "resume" ? "From your resume" : (ROUNDS.find((r) => r.id === round)?.label ?? ""),
    source === "role" && round === "technical" ? STYLE_WORDS[style] : null,
    company.trim() || (COMPANY_TYPES.find((c) => c.id === companyType)?.label ?? "Any company"),
    EXPERIENCE.find((x) => x.id === experience)?.label ?? "Any level",
    !freeTry ? `${voiceCount} questions` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className={`${room.ground} overflow-x-clip`}>
      {/* AQ-1 (2026-12-19, owner): one-tap start. Zarina and a real question on the left, the role and the start on the
          right, every other choice folded under "Interview options". Phones: the same, stacked, with a start bar. */}
      <div data-no-motion className="mx-auto flex w-full max-w-[72rem] flex-col gap-8 px-4 pt-6 pb-28 md:px-8 md:pt-8 lg:pb-24">
        <AppPageHeader label="interview · mock interview"
          title="An AI mock interview that gets you ready for the real one"
          subtitle="Pick your role and answer out loud to Zarina, our AI interviewer."
          meta={
            <ul aria-label="What your report gives you" className="flex flex-wrap gap-x-4 gap-y-1">
              {["Hiring verdict", "Score per skill", "4-week fix plan"].map((t) => (
                <li key={t} className="flex items-center gap-1.5">
                  <Icon name="tick" size={14} className="shrink-0 text-brand-700 dark:text-brand-300" /> {t}
                </li>
              ))}
            </ul>
          }
          actions={
            <>
              {/* AQ-2: the sample is a page of its own, the real report view with a labelled sample. */}
              <Link href="/interview/sample-report" className={quietPill}>
                See a sample report
              </Link>
              {freeTry && (
                <a href="#setup" className={room.action}>
                  Try a 2-question interview
                </a>
              )}
            </>
          }
        />

        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-8">
          {/* ---- the call preview: who you will talk to and the kind of thing she asks ---- */}
          <section
            aria-labelledby="zarina-name"
            className="nb-grid-dark flex min-w-0 flex-col items-center justify-center overflow-hidden rounded-3xl bg-page-deep p-6 pt-10 text-center text-white lg:min-h-[26rem] lg:p-10 lg:pt-14"
          >
            <span className="lg:hidden">
              <ZarinaOrb size="lg" />
            </span>
            <span className="max-lg:hidden">
              <ZarinaOrb size="xl" />
            </span>
            <h2 id="zarina-name" className="mt-10 font-display text-2xl leading-tight font-extrabold lg:text-h2">
              Zarina
            </h2>
            <p className="text-card text-white/75">AI interviewer</p>
            <p className="mt-8 max-w-[28rem] font-display text-lg leading-[1.625rem] font-bold text-balance lg:text-xl lg:leading-[1.875rem]">
              <span className="sr-only">A question she might ask: </span>“{sample}”
            </p>
            <ul className="mt-6 flex flex-col items-start gap-2 text-left text-card lg:flex-row lg:flex-wrap lg:justify-center lg:gap-x-6">
              {["Asks out loud", "Follows up on your answer", "Scores every skill"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Icon name="tick" size={16} className="shrink-0 text-brand-300" /> {t}
                </li>
              ))}
            </ul>
          </section>

          {/* ---- the start: the role, what you agree to and the one action; every other choice folded away ---- */}
          <section
            id="setup"
            aria-labelledby="setup-heading"
            className="flex min-w-0 scroll-mt-20 flex-col gap-5 rounded-3xl bg-white p-6 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800"
          >
            <h2 id="setup-heading" className="font-display text-2xl leading-tight font-extrabold">
              Start your interview
            </h2>
            {fixedQuestion ? (
              <p className="text-lg leading-7">
                <span className={room.soft}>One question:</span> {fixedQuestion.question}
              </p>
            ) : (
              source === "role" && (
                <Field id="sim-role" label="Role">
                  <select id="sim-role" value={pathId} onChange={(e) => setPathChoice(e.target.value)} className={`${fieldControl} min-h-12`}>
                    <option value="">Any AI role</option>
                    {paths.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </Field>
              )
            )}
            {!fixedQuestion && freeTry && !jdMode && (
              <p className="text-card leading-6">
                <span className="font-medium">Your first interview is free: {TRIAL_QUESTIONS} questions, about 10 minutes,</span>{" "}
                <span className={room.soft}>with follow-ups and the full report. One free interview per account, no card needed.</span>
              </p>
            )}
            <InAppNote forWhat="mic" />
            {/* VI-31 (2026-11-30, owner chose item 3): what the learner agrees to sits by the start button, so the
                start goes straight into the call instead of a separate "Before you start" screen (VI-2 consent kept). */}
            {!proNo && !(freeTry && jdMode) && (
              // Quick fix (re-audit, 2026-12-20): the consent is one line by the start button; the details open from its link.
              <div role="note" aria-label="Before you start" id="agree-note">
                <details className="group text-sm leading-6">
                  <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 [&::-webkit-details-marker]:hidden">
                    <span>
                      Starting means you agree to{" "}
                      <span className="font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">how your voice is handled</span>.
                    </span>
                  </summary>
                  <ul className="mt-1 flex list-disc flex-col gap-1 pl-4 marker:text-brand-700">
                    <li>Sit somewhere quiet, ideally with earphones: other voices and noise lower your score.</li>
                    <li>
                      Your spoken answers go to Sarvam AI to become text; Xplaind does not keep the recordings. Only the text goes to Anthropic&apos;s
                      Claude for follow-ups and your report, which is kept in your account until you delete it.
                    </li>
                    <li>Prefer not to send your voice? Tap Type on the call screen and write your answers.</li>
                  </ul>
                </details>
              </div>
            )}
            <div ref={startRef} className="flex flex-col gap-3">
              {aiAction}
              {freeTry && jdMode && !signedOut && (
                <p className={`text-sm leading-6 ${room.soft}`}>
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
                <p role="alert" className="rounded-2xl bg-rose-50 p-3 text-sm leading-6 text-rose-950 dark:bg-rose-950/40 dark:text-rose-100">
                  {planError.message}{" "}
                  {planError.upgrade && (
                    <Link href={planError.upgrade} className={room.link}>
                      See Pro
                    </Link>
                  )}
                </p>
              )}
              {proNo && (
                <p className={`text-sm leading-6 ${room.soft}`}>
                  You have had your free AI interview. More are part of Pro.{" "}
                  <a href="#warm-up" className={room.link}>
                    Or warm up free
                  </a>
                </p>
              )}
            </div>

            {!fixedQuestion && (
              <details open={optionsOpen} onToggle={(e) => setOptionsOpen(e.currentTarget.open)} className="group -mx-2">
                <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 rounded-2xl px-4 py-2 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:hover:bg-white/5 [&::-webkit-details-marker]:hidden">
                  <span className="min-w-0 flex-1">
                    <span className="block text-card font-medium">Interview options</span>
                    <span className="block truncate text-sm text-zinc-600 dark:text-zinc-400">{optionsSummary}</span>
                  </span>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 transition-transform duration-200 group-open:rotate-180">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </summary>
                <div className="flex flex-col gap-6 px-2 pt-4">
                  <FormSection title="Role and level">
                    <fieldset className="min-w-0">
                      <legend className="sr-only">Set up the interview from</legend>
                      <div className="grid w-full grid-cols-[minmax(0,1fr)] gap-1 rounded-3xl bg-zinc-100 p-1 dark:bg-zinc-800">
                        {(
                          [
                            ["role", "Choose a role"],
                            ["jd", "Paste a job description"],
                            ["resume", "Use my resume"],
                          ] as const
                        ).map(([id, label]) => (
                          <label
                            key={id}
                            className="flex min-h-11 cursor-pointer items-center justify-center rounded-full px-4 text-center text-sm font-medium whitespace-nowrap text-zinc-600 transition-colors hover:text-zinc-900 has-[:checked]:bg-white has-[:checked]:text-zinc-950 has-[:checked]:shadow-sm has-[:checked]:ring-1 has-[:checked]:ring-black/5 has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-brand-700 dark:text-zinc-400 dark:hover:text-zinc-100 dark:has-[:checked]:bg-zinc-950 dark:has-[:checked]:text-zinc-100"
                          >
                            <input type="radio" name="source" checked={source === id} onChange={() => setSource(id)} className="sr-only" />
                            {label}
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    {source !== "role" && (
                      <Field
                        id="jd"
                        label={fromResume ? "Your resume" : "Job description"}
                        hint={
                          <>
                            {jd.length} of {MAX_JD_CHARS} characters.{" "}
                            {fromResume
                              ? "Zarina asks about your own projects, as a real interviewer does. Sent to our AI to plan the interview, and not stored. Leave out your name, phone number, email and address."
                              : "Sent to our AI to plan the interview, and not stored. Leave out your name, phone number and email."}
                          </>
                        }
                      >
                        <textarea
                          id="jd"
                          value={jd}
                          onChange={(e) => setJd(e.target.value.slice(0, MAX_JD_CHARS))}
                          rows={7}
                          aria-describedby="jd-hint"
                          placeholder={fromResume ? "Paste your resume as text: your projects, roles and skills." : "Paste the job post: the role, what you would do and the skills it asks for."}
                          className={`${fieldControl} min-h-44 py-3 leading-7 placeholder:text-zinc-500`}
                        />
                      </Field>
                    )}
                    <Field id="sim-experience" label="Experience needed">
                      <select id="sim-experience" value={experience} onChange={(e) => setExperience(e.target.value as ExperienceId | "")} className={fieldControl}>
                        <option value="">{source === "jd" ? "As the job description says" : fromResume ? "As my resume shows" : "Any level"}</option>
                        {EXPERIENCE.map((x) => (
                          <option key={x.id} value={x.id}>
                            {x.label}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </FormSection>

                  <FormSection title="The interview">
                    {source === "role" && (
                      <Field id="sim-round" label="Round">
                        <select id="sim-round" value={round} onChange={(e) => setRound(e.target.value as RoundId)} className={fieldControl}>
                          {ROUNDS.map((x) => (
                            <option key={x.id} value={x.id}>
                              {x.label}
                            </option>
                          ))}
                        </select>
                      </Field>
                    )}
                    {source === "role" && round === "technical" && (
                      <Field id="sim-style" label="Kind of questions">
                        <select id="sim-style" value={style} onChange={(e) => setStyle(e.target.value as StyleId)} className={fieldControl}>
                          {STYLES.map((x) => (
                            <option key={x.id} value={x.id}>
                              {x.label}
                            </option>
                          ))}
                        </select>
                      </Field>
                    )}
                    <Field id="sim-company" label="Company (optional)">
                      <input
                        id="sim-company"
                        value={company}
                        onChange={(e) => setCompany(e.target.value.slice(0, 60))}
                        autoComplete="organization"
                        placeholder="For example, Infosys"
                        className={`${fieldControl} placeholder:text-zinc-500`}
                      />
                    </Field>
                    <Field id="sim-company-type" label="Kind of company">
                      <select id="sim-company-type" value={companyType} onChange={(e) => setCompanyType(e.target.value as CompanyId | "")} className={fieldControl}>
                        <option value="">Any</option>
                        {COMPANY_TYPES.map((x) => (
                          <option key={x.id} value={x.id}>
                            {x.label}
                          </option>
                        ))}
                      </select>
                    </Field>
                    {/* VI-30: a tougher interviewer, for the last days before the real one. A switch row (UX-28). */}
                    <label className="-mx-2 flex min-h-14 cursor-pointer items-center justify-between gap-4 rounded-2xl px-2 py-2 transition-colors hover:bg-zinc-50 dark:hover:bg-white/5">
                      <span className="min-w-0">
                        <span id="tough-label" className="block text-card font-medium">
                          Tough interviewer
                        </span>
                        <span id="tough-hint" className={`block text-sm leading-5 ${room.soft}`}>
                          Two follow-ups on every question, pressed harder. For the last days before your interview.
                        </span>
                      </span>
                      <span className="relative flex shrink-0">
                        <input
                          type="checkbox"
                          role="switch"
                          checked={tough}
                          onChange={(e) => setTough(e.target.checked)}
                          aria-labelledby="tough-label"
                          aria-describedby="tough-hint"
                          className="peer absolute inset-0 z-10 m-0 size-full cursor-pointer opacity-0"
                        />
                        <span
                          aria-hidden="true"
                          className="relative h-7 w-12 shrink-0 rounded-full bg-zinc-300 transition-colors peer-checked:bg-brand-700 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-700 dark:bg-zinc-700 dark:peer-checked:bg-brand-300 [input:checked+&>span]:translate-x-5"
                        >
                          <span className="absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]" />
                        </span>
                      </span>
                    </label>
                    {!freeTry && (
                      <Field id="voice-count" label="Questions with the AI interviewer">
                        <select id="voice-count" value={voiceCount} onChange={(e) => setVoiceCount(Number(e.target.value))} className={fieldControl}>
                          {VOICE_QUESTION_COUNTS.map((n) => (
                            <option key={n} value={n}>
                              {n} questions, {minutesFor(n)}
                            </option>
                          ))}
                        </select>
                      </Field>
                    )}
                  </FormSection>
                </div>
              </details>
            )}
          </section>

          {/* NV-16: the free warm-up, marked as the lesser option. */}
          <section id="warm-up" aria-labelledby="menu-heading" className="min-w-0 scroll-mt-20 lg:col-span-2">
            <Panel>
              <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-2 md:gap-10">
                <div className="min-w-0">
                  <h2 id="menu-heading" className="text-lg font-semibold">
                    Free warm-up
                  </h2>
                  <p className={`mt-1 text-card leading-6 ${room.soft}`}>No account and no AI. Timed questions, checked in this browser.</p>
                  <ul className="mt-4 flex flex-col gap-3">
                    {[
                      ["Written questions, timed", "Read each one and answer by voice or typing."],
                      ["Key points you covered", "Checked against our reviewed answer."],
                      ["No follow-ups, no verdict", "It checks words, not how you would do in the room."],
                    ].map(([name, note]) => (
                      <li key={name} className="flex gap-3">
                        <Icon name="tick" size={16} className="mt-1 shrink-0 text-brand-700 dark:text-brand-300" />
                        <span className="min-w-0">
                          <span className="block text-card font-medium">{name}</span>
                          <span className={`block text-sm leading-6 ${room.soft}`}>{note}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                {jdMode ? (
                  <p className="text-card leading-6 md:pt-8">
                    Practising from a job description or resume needs the AI interviewer. To warm up free,{" "}
                    <button type="button" onClick={() => setSource("role")} className={`${room.link} min-h-11`}>
                      choose a role instead
                    </button>
                    .
                  </p>
                ) : (
                  <div className="flex min-w-0 flex-col gap-4 md:pt-8">
                    {!fixedQuestion && (
                      <fieldset className="min-w-0">
                        <legend className="text-sm font-medium">Questions</legend>
                        <div className="mt-1 inline-flex gap-1 rounded-full bg-zinc-100 p-1 dark:bg-zinc-800">
                          {COUNTS.map((n) => (
                            <label
                              key={n}
                              className="flex min-h-11 min-w-14 cursor-pointer items-center justify-center rounded-full px-4 text-sm font-medium text-zinc-600 transition-colors has-[:checked]:bg-white has-[:checked]:text-zinc-950 has-[:checked]:shadow-sm has-[:checked]:ring-1 has-[:checked]:ring-black/5 has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-brand-700 dark:text-zinc-400 dark:has-[:checked]:bg-zinc-950 dark:has-[:checked]:text-zinc-100"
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
                          <button type="button" onClick={() => start(true)} className={quietPill}>
                            Allow the microphone and start
                          </button>
                          <button type="button" onClick={() => start(false)} className={quietPill}>
                            Type my answers instead
                          </button>
                        </>
                      ) : (
                        <button type="button" onClick={() => start(false)} className={quietPill}>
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
              </div>
            </Panel>
          </section>
        </div>

        {/* ---- how it works: drag through the four stages, the last is the report ---- */}
        <section id="how" aria-labelledby="how-heading" className="flex scroll-mt-20 flex-col gap-4">
          <div>
            <h2 id="how-heading" className="text-lg font-semibold">
              Like a real interview, not a quiz
            </h2>
            <p className={`mt-1 max-w-2xl text-card leading-6 ${room.soft}`}>
              Every follow-up is written from what you just said, and the report quotes your own words back to you, so you know exactly what to fix.
            </p>
          </div>
          <Stages stage={howStage} onStage={setHowStage} />
        </section>
      </div>
      {guide}

      {/* AQ-1: phones keep the start one thumb away once the start column scrolls out of view. */}
      {bar && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-200 bg-white/90 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden dark:border-zinc-800 dark:bg-zinc-950/90">
          {/* AQ-1: the sticky start keeps the consent in sight: it points to the note by the main start button. */}
          {!signedOut && !proNo && !(freeTry && jdMode) && (
            <p className="mb-2 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
              Starting means you agree to{" "}
              <a href="#agree-note" className="font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
                how your voice is handled
              </a>
              .
            </p>
          )}
          {aiAction}
        </div>
      )}
    </div>
  );
}

/** A secondary pill: white with a hairline ring, for the quieter actions of an app screen. */
const quietPill =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-white px-5 text-sm font-semibold text-zinc-900 ring-1 ring-zinc-900/10 transition-[transform,background-color] duration-150 hover:bg-zinc-50 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-white/15 dark:hover:bg-zinc-800";

/** UX-28, AQ-1: one group of setup fields with its own small heading, inside "Interview options". */
function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-labelledby={`${title}-h`.replace(/\W+/g, "-")}>
      <h3 id={`${title}-h`.replace(/\W+/g, "-")} className="text-base font-semibold">
        {title}
      </h3>
      <div className="mt-3 flex flex-col gap-4">{children}</div>
    </div>
  );
}

/** The question, call and report screens: a plain reading column (the room is for the setup only). */
const Stage = ({ children }: { children: React.ReactNode }) => <div className="mx-auto max-w-3xl px-4 py-8">{children}</div>;

/** VI-11: whether this learner has Pro, from today's AI allowance; "unknown" until Pro is open or while loading. */
/**
 * VI-12 and VI-13: may this visitor use the AI interviewer? "yes" with Pro; "trial" for a free account
 * whose one free interview is unused; "signin" when signed out (an account brings the free interview);
 * "no" once the free interview is used; "loading" until the account is read; "unknown" before Pro opens or when the read failed.
 */
type ProStatus = "yes" | "trial" | "signin" | "no" | "loading" | "unknown";
function useProStatus(checked: number): ProStatus {
  const [pro, setPro] = useState<ProStatus>("loading");
  useEffect(() => {
    let live = true;
    type Usage = { show: boolean; signin?: boolean; tier?: string; trial?: boolean; used?: number; limit?: number };
    fetch("/api/ai/usage?kind=voice_trial")
      .then((r): Promise<Usage> | Usage => (r.ok ? r.json() : { show: false }))
      .then((u) => {
        if (!live) return;
        if (u.signin) return setPro("signin");
        if (!u.show) return setPro("unknown");
        if (u.tier === "pro") return setPro("yes");
        // Any use of the report allowance (2, so a failed report can be retried) means the free interview is used.
        setPro(u.trial && (u.used ?? 0) === 0 && (u.limit ?? 0) > 0 ? "trial" : "no");
      })
      .catch(() => {
        if (live) setPro("unknown");
      });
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
