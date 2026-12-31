"use client";

import Link from "next/link";
import { sendFunnel } from "@/components/funnel-ping";
import { track } from "@/lib/browser/analytics";
import { previousScores, type SavedSummary } from "@/lib/interview/reports";
import { Fragment, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { ZARINA_STATUS, ZarinaOrb, type ZarinaState } from "@/components/interview/zarina";
import { ScoreRing } from "@/components/interview/score-ring";
import { card, muted, primaryButton, quietButton, secondaryButton, textLink } from "@/components/ui";
import { MIC_BLOCKED, joinText, speak, stopSpeaking, useDictation, useSpeechSupported } from "@/components/interview/speech";
import { recordInterview } from "@/lib/browser/activity-store";
import { todayInIST } from "@/lib/dates";
import { readinessLabel, type Readiness } from "@/lib/interview/readiness";
import type { SimQuestion } from "@/lib/interview/analyse";
import { isCustomId, type InterviewSetup } from "@/lib/ai/interview-plan";
import { EARLY_SEND_MS, pauseToSend, shouldCheckEnd, type Exchange, type VoiceReport } from "@/lib/ai/voice-interview";
import { type Mic, canRecord, closeMic, openMic, useVoiceCapture } from "@/components/interview/voice-capture";

/**
 * VI-1 to VI-8: the AI voice interviewer (Pro), as a call. One tap starts it. The interviewer speaks in a
 * natural voice streamed as it is made (VI-6, VI-8), the microphone opens by itself, and a pause sends the
 * answer, longer when the learner trails off mid-thought (VI-8). It says a short "Okay" at once, then a
 * follow-up about what was said, moves on, and ends with a scored report. Speech-to-text runs in this
 * browser; only text is sent (VI-2).
 */

type Item = { questionId: string; exchanges: Exchange[] };
/** VI-14: clarify marks a turn where she explained the question; it does not count as a follow-up. */
type Turn = { index: number; asked: string; followUp: number; clarify?: boolean; redirect?: "language" | "topic" };
type Failure = { message: string; upgrade?: string; signin?: boolean };
/** One spoken line: its words, and a URL for its natural voice (null: the browser reads it). */
type Spoken = { text: string; audio: string | null };
type Line = { who: "ai" | "me"; text: string };
type Lines = { questions: Spoken[]; acks: Spoken[]; closing: Spoken; hear: string | null };
type CallState = "speaking" | "listening" | "thinking" | "paused";
type Phase =
  | { kind: "starting" }
  | { kind: "call"; turn: Turn; state: CallState; line: string }
  | { kind: "stopped"; failure: Failure }
  | { kind: "scoring" }
  | { kind: "report"; report: VoiceReport; readiness: Readiness | null; reportId: string | null }
  | { kind: "report-failed"; failure: Failure };

const MAX_SECONDS = 900;
/** A tiny silent WAV, played inside the Start tap so phones allow the interviewer's voice afterwards. */
const SILENT_WAV = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
/** How long before an automatic send the learner is shown "Sending" and can say "Hold on". */
const WARN_MS = 1400;

const failureFrom = async (res: Response): Promise<Failure> => {
  const data = (await res.json().catch(() => ({}))) as { error?: string; upgrade?: string; signin?: boolean };
  return { message: data.error ?? "Something went wrong. Please try again.", upgrade: data.upgrade, signin: data.signin };
};
/** Fetches a line's voice early so it plays at once later (the response may be cached by the browser). */
const warm = (s: Spoken | undefined) => {
  if (s?.audio) void fetch(s.audio).then((r) => r.arrayBuffer()).catch(() => undefined);
};
const post = (url: string, body: unknown) => fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

/** A question as the interviewer needs it: a bank question, or one written for a job description (VI-11). */
export type CallQuestion = Pick<SimQuestion, "id" | "question">;

/**
 * VI-31: the setup screen's start button starts the call straight away. Phones only allow sound and the
 * microphone's audio graph from inside a tap, so that tap unlocks them here and the call picks them up.
 */
let primed: { audio: HTMLAudioElement; ctx: AudioContext | null } | null = null;
export function primeCall() {
  const audio = new Audio();
  audio.setAttribute("playsinline", "");
  audio.preload = "auto";
  audio.src = SILENT_WAV;
  void audio.play().catch(() => undefined);
  let ctx: AudioContext | null = null;
  try {
    ctx = canRecord() ? new AudioContext() : null;
  } catch {
    ctx = null;
  }
  primed = { audio, ctx };
}
const takePrimed = () => {
  const p = primed;
  primed = null;
  return p;
};

export function VoiceInterviewer({
  questions,
  pathId,
  setup,
  plan,
  trial = false,
  lessons = {},
  role = null,
  onReport,
  onExit,
}: {
  questions: CallQuestion[];
  pathId: string | null;
  /** AQ-1: the role's name, for the report's heading. */
  role?: string | null;
  /** VI-11: the role, experience and company chosen before the interview, sent with every call. */
  setup?: InterviewSetup;
  /** VI-11: the sealed plan made from a job description, sent back with every call. */
  plan?: string | null;
  /** VI-13: this is the learner's one free AI interview; the report then offers Pro. */
  trial?: boolean;
  /** VI-27: each bank question's lesson, so a missed point can link to what teaches it. */
  lessons?: Lessons;
  /** DR-1: told when the report is ready, for the daily drill. */
  onReport?: (report: VoiceReport) => void;
  onExit: () => void;
}) {
  const extra = useMemo(() => ({ ...(setup ? { setup } : {}), ...(plan ? { plan } : {}) }), [setup, plan]);
  const speechIn = useSpeechSupported();
  const [phase, setPhase] = useState<Phase>({ kind: "starting" });
  const [items, setItems] = useState<Item[]>([]);
  const [lines, setLines] = useState<Line[]>([]);
  const [typing, setTyping] = useState(false);
  const [micDenied, setMicDenied] = useState(false);
  const [status, setStatus] = useState("");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const script = useRef<Lines | null>(null);
  const last = useRef<Spoken | null>(null);
  const live = useRef(true);
  const ackTurn = useRef(0);
  /** VI-9: the microphone for Sarvam speech-to-text, opened at Start; null means the browser's own recogniser. */
  const [mic, setMic] = useState<Mic | null>(null);
  const [hear, setHear] = useState<string | null>(null);
  const micRef = useRef<Mic | null>(null);

  // VI-5: if the browser already blocks the microphone for this site, say so before the interview starts.
  useEffect(() => {
    const perms = (navigator as Navigator & { permissions?: { query: (d: { name: string }) => Promise<{ state: string }> } }).permissions;
    perms
      ?.query({ name: "microphone" })
      .then((p) => {
        if (p.state === "denied") {
          setMicDenied(true);
          setTyping(true);
        }
      })
      .catch(() => undefined);
    return () => {
      live.current = false;
      audio.current?.pause();
      stopSpeaking();
      closeMic(micRef.current);
    };
  }, []);

  /** Plays a line in the interviewer's voice, or the browser's voice as a fallback. Resolves when it ends. */
  const say = useCallback((s: Spoken) => {
    last.current = s;
    return new Promise<void>((done) => {
      const el = audio.current;
      const fallback = () => (speak(s.text, done) ? undefined : done());
      if (s.audio && el) {
        el.onended = () => done();
        el.onerror = fallback;
        el.src = s.audio;
        el.play().catch(fallback);
      } else fallback();
    });
  }, []);
  const quiet = () => {
    audio.current?.pause();
    stopSpeaking();
  };

  const score = useCallback(
    async (all: Item[]) => {
      quiet();
      setPhase({ kind: "scoring" });
      setStatus("Scoring your interview. This takes up to a minute.");
      if (script.current) void say(script.current.closing);
      try {
        const res = await post("/api/ai/voice/report", { ...extra, ...(pathId ? { pathId } : {}), items: all.filter((i) => i.exchanges.length > 0) });
        if (!res.ok) return setPhase({ kind: "report-failed", failure: await failureFrom(res) });
        const data = (await res.json()) as { report: VoiceReport; readiness: Readiness | null; reportId?: string | null };
        closeMic(micRef.current);
        micRef.current = null;
        setPhase({ kind: "report", report: data.report, readiness: data.readiness, reportId: data.reportId ?? null });
        track("interview_report"); // ADS-3
        onReport?.(data.report);
        setStatus("Your interview report is ready.");
      } catch {
        setPhase({ kind: "report-failed", failure: { message: "We could not reach the interviewer. Check your connection and try again." } });
      }
    },
    [pathId, say, extra, onReport],
  );

  /** The interviewer says a line, then it is the learner's turn. */
  const speakThenListen = useCallback(
    async (turn: Turn, s: Spoken) => {
      setLines((l) => [...l, { who: "ai", text: s.text }]);
      // The screen shows just the question; the full spoken line (with its lead-in) is in the transcript.
      setPhase({ kind: "call", turn, state: "speaking", line: turn.asked });
      setStatus(`Interviewer: ${s.text}`);
      await say(s);
      if (!live.current) return;
      setPhase((p) => (p.kind === "call" && p.state === "speaking" ? { ...p, state: "listening" } : p));
    },
    [say],
  );

  const askQuestion = useCallback(
    (index: number) => {
      const s = script.current;
      if (!s) return;
      warm(s.questions[index + 1]); // ready before it is needed
      void speakThenListen({ index, asked: questions[index].question, followUp: 0 }, s.questions[index]);
    },
    [questions, speakThenListen],
  );

  const nextQuestion = useCallback(
    (index: number, all: Item[]) => {
      if (index + 1 < questions.length) askQuestion(index + 1);
      else if (all.some((i) => i.exchanges.some((e) => e.answer.trim()))) void score(all);
      else setPhase({ kind: "report-failed", failure: { message: "You skipped every question, so there is nothing to score. Start again when you are ready." } });
    },
    [askQuestion, questions.length, score],
  );

  const begin = async () => {
    // Inside the tap: unlock audio for the rest of the interview (phones block sound that no tap started).
    // VI-31: when the setup screen's tap already did it, use what it unlocked.
    const ready = takePrimed();
    let el = ready?.audio;
    if (!el) {
      el = new Audio();
      el.setAttribute("playsinline", "");
      el.preload = "auto";
      el.src = SILENT_WAV;
      void el.play().catch(() => undefined);
    }
    audio.current = el;
    // VI-9: the audio graph for listening must also be created inside the tap.
    let ctx = ready ? ready.ctx : canRecord() && !typing ? new AudioContext() : null;
    if (ctx && typing) {
      void ctx.close().catch(() => undefined);
      ctx = null;
    }
    setPhase({ kind: "starting" });
    setStatus("Getting the interviewer ready.");
    try {
      const res = await post("/api/ai/voice/start", { ...extra, questionIds: questions.map((q) => q.id) });
      if (!res.ok) return setPhase({ kind: "stopped", failure: await failureFrom(res) });
      script.current = (await res.json()) as Lines;
    } catch {
      return setPhase({ kind: "stopped", failure: { message: "We could not reach the interviewer. Check your connection and try again." } });
    }
    script.current.acks.forEach(warm);
    sendFunnel("interview_started"); // VI-25
    track("interview_started"); // AN-3
    if (ctx && script.current.hear) {
      try {
        const m = await openMic(ctx);
        micRef.current = m;
        setMic(m);
        setHear(script.current.hear);
      } catch (e) {
        void ctx.close().catch(() => undefined);
        // Blocked: type instead. Any other failure: the browser's own recogniser still listens.
        if ((e as Error).name === "NotAllowedError") {
          setMicDenied(true);
          setTyping(true);
          sendFunnel("interview_mic_blocked"); // VI-25
        }
      }
    } else void ctx?.close().catch(() => undefined);
    setItems(questions.map((q) => ({ questionId: q.id, exchanges: [] })));
    setLines([]);
    setStartedAt(Date.now());
    askQuestion(0);
  };

  // VI-31: agreed and started on the setup screen, so the call begins at once.
  const autoStarted = useRef(false);
  useEffect(() => {
    if (autoStarted.current) return;
    autoStarted.current = true;
    void begin();
    // begin is recreated each render; the call starts once, with this render's setup.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const answer = async (turn: Turn, text: string, seconds: number) => {
    const all = items.map((it, i) => (i === turn.index ? { ...it, exchanges: [...it.exchanges, { asked: turn.asked, answer: text, seconds, ...(turn.clarify ? { clarify: true } : {}), ...(turn.redirect ? { redirect: turn.redirect } : {}) }] } : it));
    setItems(all);
    if (!text.trim()) return nextQuestion(turn.index, all);
    // VI-25: the first real answer of this interview, counted once.
    if (!items.some((i) => i.exchanges.some((e) => e.answer.trim()))) sendFunnel("interview_answered");
    setLines((l) => [...l, { who: "me", text }]);
    setPhase({ kind: "call", turn, state: "thinking", line: turn.asked });
    setStatus("The interviewer is thinking.");
    // VI-8: a short "Okay" at once, like a person, while the follow-up is being written.
    const acks = script.current?.acks ?? [];
    const ack = acks.length ? say(acks[ackTurn.current++ % acks.length]) : Promise.resolve();
    try {
      // VI-16: which question this is, so she can say how many are left. VI-38: what they said about the
      // earlier questions, so she can link back to it.
      const earlier = all
        .slice(0, turn.index)
        .map((it, i) => ({ question: questions[i].question.slice(0, 300), answer: (it.exchanges.find((e) => e.answer.trim())?.answer ?? "").slice(0, 600) }))
        .filter((e) => e.answer);
      const res = await post("/api/ai/voice/turn", {
        ...extra,
        questionId: all[turn.index].questionId,
        exchanges: all[turn.index].exchanges,
        position: { n: turn.index + 1, of: all.length },
        ...(earlier.length ? { earlier } : {}),
      });
      if (!res.ok) {
        const failure = await failureFrom(res);
        return setPhase({ kind: "stopped", failure });
      }
      const data = (await res.json()) as { follow_up: string | null; audio?: string | null; clarify?: boolean; redirect?: "language" | "topic" };
      await ack;
      if (!live.current) return;
      if (data.follow_up)
        await speakThenListen(
          // VI-14, VI-15: explaining the question or bringing the candidate back is not a follow-up.
          { index: turn.index, asked: data.follow_up, followUp: turn.followUp + (data.clarify || data.redirect ? 0 : 1), clarify: data.clarify, redirect: data.redirect },
          { text: data.follow_up, audio: data.audio ?? null },
        );
      else nextQuestion(turn.index, all);
    } catch {
      await ack;
      setStatus("We could not reach the interviewer, so we moved on to the next question.");
      nextQuestion(turn.index, all);
    }
  };

  const pause = (p: Extract<Phase, { kind: "call" }>) => {
    quiet();
    setPhase({ ...p, state: "paused" });
    setStatus("Paused.");
  };
  /** VI-10: "Answer now": stop the interviewer mid-sentence and start listening, as on a real call. */
  const interrupt = (p: Extract<Phase, { kind: "call" }>) => {
    quiet();
    setPhase({ ...p, state: "listening" });
    setStatus("Your turn.");
  };
  const resume = (p: Extract<Phase, { kind: "call" }>) => {
    // An interviewer repeats the question after a pause; then it is the learner's turn again.
    const s = last.current;
    if (!s) return setPhase({ ...p, state: "listening" });
    setPhase({ ...p, state: "speaking" });
    void say(s).then(() => live.current && setPhase((q) => (q.kind === "call" && q.state === "speaking" ? { ...q, state: "listening" } : q)));
  };

  const answeredSoFar = items.some((i) => i.exchanges.some((e) => e.answer.trim()));
  const end = () => {
    quiet();
    if (answeredSoFar) void score(items);
    else onExit();
  };

  return (
    <div className="flex flex-col gap-6">
      <p className="sr-only" aria-live="polite">
        {status}
      </p>


      {/* VI-5: a blocked microphone is said plainly; the call goes on with typing. */}
      {micDenied && (phase.kind === "starting" || phase.kind === "call") && (
        <p role="alert" className="rounded-2xl bg-amber-50 p-3 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
          {MIC_BLOCKED}
        </p>
      )}

      {phase.kind === "starting" && (
        <CallFrame index={0} total={questions.length} followUp={0} startedAt={null}>
          <Focal state="thinking" line="Getting the interviewer ready…" />
        </CallFrame>
      )}

      {phase.kind === "stopped" && <Stopped failure={phase.failure} onExit={onExit} onReport={answeredSoFar ? () => void score(items) : undefined} />}

      {phase.kind === "call" && (
        <>
          <CallFrame index={phase.turn.index} total={questions.length} followUp={phase.turn.followUp} startedAt={startedAt}>
            <Focal state={phase.state} line={phase.line} liveLevel={!!mic && !!hear && !typing} />
            <Listener
              key={`${phase.turn.index}-${phase.turn.followUp}-${phase.turn.asked}`}
              state={phase.state}
              voice={(!!mic || speechIn) && !typing}
              mic={mic}
              hearUrl={mic && hear ? `/api/ai/voice/hear?t=${hear}&q=${encodeURIComponent(questions[phase.turn.index].id)}` : null}
              onMicBlocked={() => setTyping(true)}
              onTyping={setTyping}
              onAnswer={(text, seconds) => void answer(phase.turn, text, seconds)}
              questionId={questions[phase.turn.index].id}
              asked={phase.turn.asked}
              extra={extra}
              onInterrupt={() => interrupt(phase)}
              onPause={() => pause(phase)}
              onResume={() => resume(phase)}
              onEnd={end}
              endLabel={answeredSoFar ? "End and get my report" : "End the interview"}
              endShort={answeredSoFar ? "Get report" : "End"}
            />
            <Transcript lines={lines} />
          </CallFrame>
        </>
      )}

      {phase.kind === "scoring" && (
        <CallFrame index={questions.length - 1} total={questions.length} followUp={0} startedAt={startedAt} done>
          <Focal state="thinking" line="Thank you. Writing your report now; it takes up to a minute." />
          <Transcript lines={lines} />
        </CallFrame>
      )}

      {phase.kind === "report-failed" && (
        <div className="flex flex-col gap-3">
          <p role="alert" className="rounded-2xl bg-amber-50 p-3 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
            {phase.failure.message}{" "}
            {phase.failure.upgrade && (
              <Link href={phase.failure.upgrade} className={textLink}>
                See Pro
              </Link>
            )}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            {answeredSoFar && !phase.failure.upgrade && (
              <button type="button" onClick={() => void score(items)} className={primaryButton}>
                Try the report again
              </button>
            )}
            <button type="button" onClick={onExit} className={secondaryButton}>
              Back to the mock interview
            </button>
          </div>
        </div>
      )}

      {phase.kind === "report" && <VoiceReportView report={phase.report} readiness={phase.readiness} trial={trial} reportId={phase.reportId} lessons={lessons} role={role} onExit={onExit} />}
    </div>
  );
}

/**
 * AQ-2: the call screen in a still demo state, for the product screenshots (npm run shots). Zarina is "speaking"
 * the first question; the controls are drawn but do nothing, and nothing is fetched, recorded or spoken. Shown
 * only from /interview/simulator?demo=call when NEXT_PUBLIC_SHOTS is "1".
 */
export function DemoCall({ question, total, onExit }: { question: string; total: number; onExit: () => void }) {
  const none = () => undefined;
  return (
    <CallFrame index={0} total={total} followUp={0} startedAt={null}>
      <Focal state="speaking" line={question} />
      <div className="xp-glass-dark relative mt-auto flex items-start justify-center gap-3 self-center rounded-3xl px-4 pt-3 pb-2 sm:gap-4 sm:px-6">
        <RoundButton label="Pause" onClick={none}>
          <PauseIcon />
        </RoundButton>
        <RoundButton label="Type" onClick={none}>
          <KeyboardIcon />
        </RoundButton>
        <RoundButton label="Answer now" onClick={none} tone="primary">
          <MicIcon />
        </RoundButton>
        <RoundButton label="End" title="End the demo" onClick={onExit} tone="end">
          <EndIcon />
        </RoundButton>
      </div>
    </CallFrame>
  );
}

/** AQ-1: the call's state as Zarina's orb shows it. A paused call keeps the orb still. */
const orbState = (state: CallState): ZarinaState => (state === "paused" ? "idle" : state);

/** AQ-1: the call screen's stage, where the listener writes the microphone level as --xp-level for the orb's ring. */
const CallLevel = createContext<RefObject<HTMLElement | null> | null>(null);

function useClock(startedAt: number | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (startedAt === null) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [startedAt]);
  if (startedAt === null) return "0:00";
  const s = Math.max(0, Math.floor((now - startedAt) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * VI-8: the call screen. It takes over the whole screen like a phone call (the site's header and page are
 * hidden behind it): a deep teal field, the interviewer at the top, progress, the question large in the
 * middle and the controls fixed at the bottom. On a wide screen it keeps a phone-like column.
 */
function CallFrame({
  index,
  total,
  followUp,
  startedAt,
  done = false,
  children,
}: {
  index: number;
  total: number;
  followUp: number;
  startedAt: number | null;
  done?: boolean;
  children: ReactNode;
}) {
  const clock = useClock(startedAt);
  const heading = useRef<HTMLHeadingElement>(null);
  const stage = useRef<HTMLElement>(null);
  // While the call is open the page behind it does not scroll, and focus starts inside the call.
  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    heading.current?.focus();
    return () => {
      document.body.style.overflow = before;
    };
  }, []);
  return (
    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="call-heading"
      ref={stage}
      style={{ "--xp-level": 0 } as CSSProperties}
      className="fixed inset-0 z-[100] overflow-y-auto bg-linear-to-b from-brand-950 to-zinc-950 text-white"
    >
      <CallLevel.Provider value={stage}>
      <div className="relative z-0 mx-auto flex min-h-full w-full max-w-xl flex-col gap-6 px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] md:px-8 md:pt-10">
        {/* AQ-1 (Aurora glass): a quiet top line; the large orb below is the only object that moves. */}
        <header className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <h2 id="call-heading" ref={heading} tabIndex={-1} className="font-display text-lg font-extrabold outline-none">
              Zarina
            </h2>
            <p className="text-sm text-white/75">AI interviewer</p>
          </div>
          <p className="text-sm text-white/75 tabular-nums" aria-label={`Time in interview ${clock}`}>
            {clock}
          </p>
        </header>
        <div>
          <p className="text-sm text-white/75">
            Question {index + 1} of {total}
            {followUp > 0 && ` · follow-up ${followUp}`}
          </p>
          <div className="mt-2 flex gap-1.5" aria-hidden="true">
            {Array.from({ length: total }, (_, i) => (
              <span key={i} className={`h-1 flex-1 rounded-full ${done || i < index ? "bg-white" : i === index ? "bg-brand-300" : "bg-white/20"}`} />
            ))}
          </div>
        </div>
        {children}
      </div>
      </CallLevel.Provider>
    </section>
  );
}

const STATE_WORDS: Record<CallState, string> = { ...ZARINA_STATUS, paused: "Paused" };

/** Five bars that move with the voice of whoever is talking; still when motion is reduced (VI-5). */
function VoiceBars({ active, tone }: { active: boolean; tone: "white" | "teal" }) {
  const colour = tone === "white" ? "bg-white" : "bg-brand-300";
  return (
    <span className="flex h-6 items-center gap-1" aria-hidden="true">
      {[0.45, 0.8, 1, 0.7, 0.5].map((h, i) => (
        <span
          key={i}
          className={`w-1 origin-center rounded-full ${colour} ${active ? "motion-safe:animate-[xp-voice_0.9s_ease-in-out_infinite]" : ""}`}
          style={{ height: `${Math.round(h * 24)}px`, animationDelay: `${i * 0.12}s`, transform: active ? undefined : "scaleY(0.3)" }}
        />
      ))}
    </span>
  );
}

/**
 * AQ-1: the centre of the call. Zarina's orb, large, shows who is talking; the status word under it is
 * announced politely; then the question, the one thing to read on the screen.
 */
function Focal({ state, line, liveLevel = false }: { state: CallState; line: string; liveLevel?: boolean }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
      <ZarinaOrb size="xl" state={orbState(state)} liveLevel={liveLevel && state === "listening"} />
      <p className="mt-6 flex items-center gap-2 text-sm font-medium text-brand-200" role="status" aria-live="polite">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-brand-300" />
        {STATE_WORDS[state]}
      </p>
      {/* MO-8: the question's words arrive one after another with a small settle (Wispr), replayed for each new line. */}
      <p key={line} className="xp-words mx-auto max-w-[36rem] text-2xl leading-9 font-light text-balance text-white/95 md:text-[2rem] md:leading-[2.75rem]">
        {line.split(" ").map((w, i) => (
          <Fragment key={i}>
            <span style={{ "--i": i } as CSSProperties}>{w}</span>{" "}
          </Fragment>
        ))}
      </p>
    </div>
  );
}

function RoundButton({
  label,
  onClick,
  children,
  tone = "plain",
  pressed,
  disabled,
  title,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  tone?: "plain" | "primary" | "recording" | "end";
  pressed?: boolean;
  disabled?: boolean;
  title?: string;
}) {
  // AQ-1: the main button (Answer now, Done, Resume) is larger, and red with one pulsing ring while recording.
  const main = tone === "primary" || tone === "recording";
  const fill =
    tone === "primary"
      ? "bg-white text-brand-950 hover:bg-brand-50"
      : tone === "recording" || tone === "end"
        ? "bg-rose-600 text-white hover:bg-rose-700"
        : "xp-glass-btn-dark text-white";
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      title={title}
      className={`group flex flex-col items-center gap-1.5 text-xs text-white/85 disabled:opacity-50 ${main ? "w-20" : "w-16"}`}
    >
      <span
        className={`relative grid place-items-center rounded-full transition-transform duration-100 group-active:scale-95 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-white ${main ? "size-18 [&_svg]:size-8" : "size-14"} ${fill}`}
      >
        {tone === "recording" && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 hidden rounded-full border-2 border-rose-400 motion-safe:block motion-safe:animate-[xp-mic-ring_1.2s_ease-out_infinite]" />
        )}
        {children}
      </span>
      {label}
    </button>
  );
}

const svg = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
const PauseIcon = () => (
  <svg {...svg}>
    <path d="M9 5v14M15 5v14" />
  </svg>
);
const PlayIcon = () => (
  <svg {...svg}>
    <path d="M7 5l12 7-12 7z" />
  </svg>
);
const KeyboardIcon = () => (
  <svg {...svg}>
    <rect x="3" y="6" width="18" height="12" rx="2" />
    <path d="M7 10h.01M11 10h.01M15 10h.01M7 14h10" />
  </svg>
);
const MicIcon = () => (
  <svg {...svg}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </svg>
);
const CheckIcon = () => (
  <svg {...svg}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);
const EndIcon = () => (
  <svg {...svg} strokeWidth={2.2}>
    <path d="M3 14c5-4.5 13-4.5 18 0l-2.5 2.5-3-1.5v-2.5a10 10 0 0 0-5 0V15l-3 1.5z" />
  </svg>
);

// ---- the learner's turn ------------------------------------------------------------

const FILLER = /\b(um+|uh+|erm+|hmm+|ah+)\b[,.]?\s*/gi;
/** The caption without "um" and "uh": they are still counted in the report, but they are noise to read. */
const caption = (text: string) => text.replace(FILLER, "").replace(/\s{2,}/g, " ").trim();

/**
 * VI-7 to VI-9: hands-free listening. With Sarvam on (VI-9), the answer is recorded in pieces and each is
 * transcribed as the learner talks; silence is measured from the microphone itself. Otherwise the
 * browser's own recogniser listens. An answer is sent after 5 seconds of silence, 7 after a trailing "and"
 * or "um" (pauseToSend); just before, the caption says so and offers "Hold on", which waits for "Done".
 */
function Listener({
  state,
  voice,
  mic,
  hearUrl,
  questionId,
  asked,
  extra,
  onMicBlocked,
  onTyping,
  onAnswer,
  onInterrupt,
  onPause,
  onResume,
  onEnd,
  endLabel,
  endShort,
}: {
  state: CallState;
  voice: boolean;
  mic: Mic | null;
  hearUrl: string | null;
  questionId: string;
  asked: string;
  extra: Record<string, unknown>;
  onMicBlocked: () => void;
  onTyping: (v: boolean) => void;
  onAnswer: (text: string, seconds: number) => void;
  onInterrupt: () => void;
  onPause: () => void;
  onResume: () => void;
  onEnd: () => void;
  endLabel: string;
  /** VI-25: after the first answer the button says what it does: "Get report". */
  endShort: string;
}) {
  const sarvam = !!mic && !!hearUrl;
  /** When the learner started answering, for the pace in the report. Not shown, so a ref. */
  const startedAt = useRef<number | null>(null);
  const [held, setHeld] = useState(false);
  const [sendingIn, setSendingIn] = useState<number | null>(null);
  const [finishing, setFinishing] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const sent = useRef(false);
  const onStart = useCallback(() => {
    startedAt.current ??= Date.now();
  }, []);
  const dictation = useDictation({ onStart, onBlocked: onMicBlocked });
  const levelHost = useContext(CallLevel);
  const onLevel = (level: number) => levelHost?.current?.style.setProperty("--xp-level", level.toFixed(2));
  const capture = useVoiceCapture({ mic, hearUrl, onFailed: setProblem, onLevel });
  const said = sarvam ? capture.text : joinText(dictation.text, dictation.interim).trim();
  const hearing = sarvam ? capture.voiced : !!dictation.interim;
  const listening = sarvam ? capture.listening : dictation.listening;
  const notice = problem ?? dictation.notice;
  const spoke = sarvam ? capture.spoke : !!said;
  useEffect(() => {
    if (spoke) onStart();
  }, [spoke, onStart]);

  const send = useCallback(
    async (skip = false) => {
      if (sent.current) return;
      sent.current = true;
      const seconds = startedAt.current === null ? 0 : Math.min(MAX_SECONDS, Math.round((Date.now() - startedAt.current) / 1000));
      if (skip) {
        capture.abort();
        dictation.abort();
        return onAnswer("", seconds);
      }
      if (sarvam) {
        setFinishing(true);
        const heard = await capture.finish();
        if (!heard) {
          // Nothing came back in time (a slow connection): never treat that as a skipped question.
          sent.current = false;
          setFinishing(false);
          setProblem("We couldn't catch that answer. Please say it again, or tap Type to type it.");
          capture.start();
          return;
        }
        onAnswer(heard, seconds);
      } else {
        dictation.abort();
        onAnswer(said, seconds);
      }
    },
    [capture, dictation, onAnswer, said, sarvam],
  );

  // The microphone opens by itself, once, when it is the learner's turn, and is muted otherwise.
  const opened = useRef(false);
  useEffect(() => {
    if (state === "listening" && voice && !sent.current && !opened.current) {
      opened.current = true;
      if (sarvam) capture.start();
      else dictation.start();
    }
    if (state !== "listening" && opened.current) {
      opened.current = false;
      capture.abort();
      dictation.abort();
    }
  }, [state, voice, sarvam, capture, dictation]);

  // VI-9: the browser recogniser has no sound level, so its silence is the time since the words last changed.
  const changedAt = useRef(0);
  useEffect(() => {
    changedAt.current = Date.now();
  }, [said]);

  // Every 200 ms: how long has the learner been quiet, and is it time to warn or to send? The latest values
  // are read from a ref, so the clock keeps a steady beat however often the caption changes.
  // VI-10: after a short pause the fast model is asked whether the answer is finished; if so it is sent
  // after about 2 seconds of silence, otherwise the patient 5 or 7 seconds apply.
  const latest = useRef({ sarvam, capture, said, spoke, send });
  useEffect(() => {
    latest.current = { sarvam, capture, said, spoke, send };
  });
  const judged = useRef<{ text: string; finished: boolean } | null>(null);
  const checking = useRef<string | null>(null);
  useEffect(() => {
    if (state !== "listening" || !voice || held) return;
    const id = window.setInterval(() => {
      const l = latest.current;
      if (sent.current) return;
      const now = Date.now();
      const quiet = l.sarvam ? l.capture.quiet(now) : l.said ? now - changedAt.current : 0;
      if (!l.spoke || quiet === 0) return setSendingIn(null);
      const text = l.said;
      if (shouldCheckEnd(text, quiet) && checking.current !== text && judged.current?.text !== text && !(l.sarvam && l.capture.pending)) {
        checking.current = text;
        void fetch("/api/ai/voice/end", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...extra, questionId, asked, answer: text }) })
          .then((r) => (r.ok ? (r.json() as Promise<{ finished: boolean }>) : { finished: false }))
          .then((r) => {
            if (checking.current === text) judged.current = { text, finished: r.finished };
          })
          .catch(() => undefined);
      }
      const early = judged.current?.text === text && judged.current.finished;
      const left = (early ? Math.min(EARLY_SEND_MS, pauseToSend(text || "…")) : pauseToSend(text || "…")) - quiet;
      if (left <= 0) {
        setSendingIn(null);
        void l.send();
      } else setSendingIn(left <= WARN_MS ? left : null);
    }, 200);
    return () => window.clearInterval(id);
  }, [state, voice, held, questionId, asked, extra]);

  const myTurn = state === "listening";
  const shown = caption(said);
  return (
    <>
      {myTurn && voice && (
        <div className="xp-glass-dark relative flex flex-col gap-3 rounded-3xl p-4" aria-live="off">
          <p className="flex items-center gap-3 text-sm font-medium text-brand-300">
            <VoiceBars active={listening && hearing} tone="teal" />
            {finishing
              ? "Sending…"
              : sendingIn !== null && !held
                ? "Sending in a moment…"
                : held
                  ? "Take your time. Tap Done when you finish."
                  : listening
                    ? hearing
                      ? "Listening"
                      : spoke
                        ? "Listening. Take your time."
                        : "Listening"
                    : "Starting the microphone…"}
          </p>
          <p className="min-h-14 text-lg leading-8">
            {shown || <span className="text-white/60">{sarvam && capture.pending ? "Writing down what you said…" : "Go ahead, answer out loud."}</span>}
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {sendingIn !== null && !held && (
              <button type="button" onClick={() => setHeld(true)} className="font-medium text-white underline underline-offset-4">
                Hold on, I&apos;m not done
              </button>
            )}
            {!sarvam && !listening && !said && notice && (
              <button type="button" onClick={dictation.start} className="font-medium text-white underline underline-offset-4">
                Tap to answer
              </button>
            )}
            <button type="button" onClick={() => void send(true)} className="text-white/75 underline underline-offset-4 hover:text-white">
              Skip this question
            </button>
          </div>
        </div>
      )}

      {notice && (
        <p role="alert" className="rounded-2xl bg-amber-100 p-3 text-amber-950">
          {notice}
        </p>
      )}

      {myTurn && !voice && (
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            if (dictation.text.trim()) void send();
          }}
        >
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-white/85">Your answer</span>
            <textarea
              value={dictation.text}
              onChange={(e) => {
                onStart();
                dictation.setText(e.target.value);
              }}
              rows={4}
              placeholder="Type your answer as you would say it…"
              className="rounded-2xl bg-white p-3 leading-7 text-zinc-950 placeholder:text-zinc-500"
            />
          </label>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button type="submit" className="min-h-11 rounded-full bg-white px-5 font-medium text-brand-950 disabled:opacity-50" disabled={!dictation.text.trim()}>
              Send answer
            </button>
            <button type="button" onClick={() => void send(true)} className="text-sm text-white/75 underline underline-offset-4 hover:text-white">
              Skip this question
            </button>
          </div>
        </form>
      )}

      {/* GL-2: the controls sit in a glass dock, as on a phone call. */}
      <div className="xp-glass-dark relative mt-auto flex items-start justify-center gap-3 self-center rounded-3xl px-4 pt-3 pb-2 sm:gap-4 sm:px-6">
        {state === "paused" ? (
          <RoundButton label="Resume" onClick={onResume} tone="primary">
            <PlayIcon />
          </RoundButton>
        ) : (
          <RoundButton label="Pause" onClick={onPause} disabled={state === "thinking"}>
            <PauseIcon />
          </RoundButton>
        )}
        {voice ? (
          <RoundButton label="Type" onClick={() => onTyping(true)}>
            <KeyboardIcon />
          </RoundButton>
        ) : (
          <RoundButton label="Speak" onClick={() => onTyping(false)}>
            <MicIcon />
          </RoundButton>
        )}
        {state === "speaking" ? (
          <RoundButton label="Answer now" onClick={onInterrupt} tone="primary">
            <MicIcon />
          </RoundButton>
        ) : (
          voice && (
            <RoundButton label="Done" onClick={() => void send()} tone={myTurn && listening && !finishing ? "recording" : "primary"} disabled={!myTurn || !spoke || finishing}>
              <CheckIcon />
            </RoundButton>
          )
        )}
        <RoundButton label={endShort} title={endLabel} onClick={onEnd} tone="end">
          <EndIcon />
        </RoundButton>
      </div>
    </>
  );
}

// ---- the transcript ------------------------------------------------------------------

/** The conversation so far, folded away under the controls so the call stays calm. It scrolls itself (NV-4). */
function Transcript({ lines }: { lines: Line[] }) {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [lines.length]);
  if (lines.length === 0) return null;
  return (
    <details className="xp-glass-dark relative rounded-3xl px-4 py-2">
      <summary className="min-h-11 cursor-pointer content-center text-sm font-medium text-white/85">Transcript ({lines.length})</summary>
      <ol ref={list} tabIndex={0} aria-label="Transcript" className="mt-1 flex max-h-64 flex-col gap-3 overflow-y-auto pb-2 text-sm leading-6 text-white/90">
        {lines.map((l, i) => (
          <li key={i}>
            <span className="font-semibold text-white">{l.who === "ai" ? "Zarina" : "You"}: </span>
            {l.text}
          </li>
        ))}
      </ol>
    </details>
  );
}

function Stopped({ failure, onExit, onReport }: { failure: Failure; onExit: () => void; onReport?: () => void }) {
  return (
    <div className="flex flex-col gap-3">
      <p role="alert" className="rounded-2xl bg-amber-50 p-3 leading-7 text-amber-900 dark:bg-amber-950 dark:text-amber-200">
        {failure.message}{" "}
        {failure.upgrade && (
          <Link href={failure.upgrade} className={textLink}>
            See Pro
          </Link>
        )}
        {failure.signin && (
          <Link href="/signin?next=/interview/simulator" className={textLink}>
            Sign in
          </Link>
        )}
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        {onReport && (
          <button type="button" onClick={onReport} className={primaryButton}>
            Get my report so far
          </button>
        )}
        <button type="button" onClick={onExit} className={secondaryButton}>
          Back to the mock interview
        </button>
      </div>
    </div>
  );
}

// ---- the report ------------------------------------------------------------

const outOf5 = (n: number) => `${n} / 5`;

/** VI-15: "once", "twice", "3 times". */
const times = (n: number) => (n === 1 ? "once" : n === 2 ? "twice" : `${n} times`);

export type Lessons = Record<string, { id: string; title: string }>;

export function VoiceReportView({
  report,
  readiness,
  trial,
  reportId = null,
  lessons = {},
  saved = false,
  shared = false,
  sample = false,
  role = null,
  date = null,
  onExit,
}: {
  report: VoiceReport;
  /** AQ-2: the labelled sample at /interview/sample-report: nothing is recorded and nothing was saved. */
  sample?: boolean;
  /** AQ-1: the role's name for the report's heading, when the interview was for one. */
  role?: string | null;
  /** AQ-1: when it was held, as an ISO time; now when left out. Shown in the learner's own local date. */
  date?: string | null;
  readiness: Readiness | null;
  trial: boolean;
  /** VI-24: the report's id in the learner's account, or null when it was not saved (signed out). */
  reportId?: string | null;
  lessons?: Lessons;
  /** VI-24: reopened from My interviews, not just finished. */
  saved?: boolean;
  /** VI-32: whether its score card is shared by link. */
  shared?: boolean;
  onExit?: () => void;
}) {
  // VI-26: the learner's earlier score on each question, from their saved reports.
  const [before, setBefore] = useState<Record<string, number>>({});
  useEffect(() => {
    if (!reportId) return;
    fetch("/api/interview/reports")
      .then((r) => (r.ok ? r.json() : { reports: [] }))
      .then((d: { reports: SavedSummary[] }) => setBefore(previousScores(d.reports, reportId, report.questions.map((q) => q.questionId))))
      .catch(() => undefined);
  }, [reportId, report]);
  // PREP-1: an AI interview counts as a finished mock interview too (dates and scores only), so the prep plan can show today's as done.
  const recorded = useRef(false);
  useEffect(() => {
    if (saved || sample || recorded.current) return;
    recorded.current = true;
    recordInterview({ on: todayInIST(), answered: report.answered, total: report.questions.length, averageScore: report.score / 20 });
  }, [report, saved, sample]);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  const c = report.communication;
  // AQ-1: up to two of the learner's own answers that landed, each under its question.
  const goodAnswers = [...report.questions]
    .filter((q) => q.answered)
    .sort((a, b) => b.score - a.score)
    .flatMap((q) => {
      const hit = q.points.find((p) => p.covered && p.evidence);
      return hit?.evidence ? [{ id: q.questionId, question: q.question, quote: hit.evidence }] : [];
    })
    .slice(0, 2);
  // AQ-1: the lessons for what was missed, weakest answer first, for "Fix next".
  const missedLessons = [...report.questions]
    .filter((q) => lessons[q.questionId] && (q.gaps.length > 0 || q.points.some((p) => !p.covered)))
    .sort((a, b) => a.score - b.score)
    .map((q) => lessons[q.questionId])
    .filter((l, i, all) => all.findIndex((m) => m.id === l.id) === i);
  const [shownAt] = useState(() => date ?? new Date().toISOString());
  const day = new Date(shownAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const h2 = "font-display text-2xl leading-tight font-extrabold";
  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-10 py-10 print:gap-6 print:py-0">
      <header className="flex flex-col gap-3">
        <h1 id="voice-report-heading" ref={heading} tabIndex={-1} className="outline-none">
          <span className="block text-sm font-normal text-zinc-600 dark:text-zinc-400">Interview report</span>
          <span className="mt-1 block font-display text-[2rem] leading-tight font-extrabold text-balance md:text-h1">{role ?? "AI interview"}</span>
        </h1>
        <p className="flex items-center gap-2 text-card text-zinc-600 dark:text-zinc-400">
          <ZarinaOrb size="sm" />
          {day} · {report.questions.length} question{report.questions.length === 1 ? "" : "s"} · with Zarina
        </p>
      </header>

      <section
        aria-labelledby="verdict-heading"
        className="grid grid-cols-[minmax(0,1fr)] items-center justify-items-center gap-8 rounded-3xl bg-white p-6 ring-1 ring-zinc-200 break-inside-avoid md:grid-cols-[auto_minmax(0,1fr)] md:justify-items-start md:p-8 dark:bg-zinc-900 dark:ring-zinc-800"
      >
        <h2 id="verdict-heading" className="sr-only">
          Score and verdict
        </h2>
        <ScoreRing score={report.score} />
        <div className="flex min-w-0 flex-col gap-4">
          <p className="self-start rounded-full bg-brand-50 px-4 py-1.5 text-lg font-medium text-brand-900 dark:bg-brand-950 dark:text-brand-100">
            <span className="sr-only">Verdict: </span>
            {report.verdict.label}
          </p>
          <p className="text-lg leading-7">
            {report.verdict.reason} {report.summary}
          </p>
        </div>
      </section>

      {report.competencies.length > 0 && (
        <section aria-labelledby="skills-heading" className="flex flex-col gap-5">
          <h2 id="skills-heading" className={h2}>
            Skills, scored
          </h2>
          <ul className="flex flex-col gap-5">
            {report.competencies.map((k) => (
              <li key={k.name} className="break-inside-avoid">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-medium">{k.name}</p>
                  <p className="shrink-0 tabular-nums">{outOf5(k.score)}</p>
                </div>
                <div
                  className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
                  role="meter"
                  aria-label={`${k.name} score`}
                  aria-valuemin={0}
                  aria-valuemax={5}
                  aria-valuenow={k.score}
                >
                  <div className="h-full rounded-full bg-brand-700 dark:bg-brand-300" style={{ width: `${k.score * 20}%` }} />
                </div>
                {k.note && <p className={`mt-2 text-sm leading-6 ${muted}`}>{k.note}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {(goodAnswers.length > 0 || report.strengths.length > 0) && (
        <section aria-labelledby="strengths-heading" className="flex flex-col gap-5">
          <h2 id="strengths-heading" className={h2}>
            What you did well
          </h2>
          {goodAnswers.length > 0 ? (
            goodAnswers.map((g) => (
              <figure key={g.id} className="break-inside-avoid">
                <figcaption className={`text-sm ${muted}`}>{g.question}</figcaption>
                <blockquote className="mt-2 border-l-[3px] border-brand-700 pl-4 text-lg leading-7 dark:border-brand-300">“{g.quote}”</blockquote>
              </figure>
            ))
          ) : (
            <ul className="flex flex-col gap-3 text-lg leading-7">
              {report.strengths.map((x) => (
                <li key={x.text}>{x.text}</li>
              ))}
            </ul>
          )}
        </section>
      )}

      {report.risks.length > 0 && (
        <section aria-labelledby="risks-heading" className="flex flex-col gap-4">
          <h2 id="risks-heading" className={h2}>
            What an interviewer may worry about
          </h2>
          <ul className="flex flex-col gap-3 text-lg leading-7">
            {report.risks.map((x) => (
              <li key={x.text}>
                {x.text}
                {x.evidence && <span className={`block text-sm leading-6 ${muted}`}>You said: “{x.evidence}”</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {report.improvements.length > 0 && (
        <section aria-labelledby="improve-heading" className="flex flex-col gap-4">
          <h2 id="improve-heading" className={h2}>
            Fix next
          </h2>
          <ol className="flex list-decimal flex-col gap-3 pl-6 text-lg leading-7 marker:font-semibold marker:text-brand-800 dark:marker:text-brand-300">
            {report.improvements.map((x, i) => (
              <li key={x}>
                {x}
                {/* VI-27: the lesson for the weakest missed answer goes with the first fix, the next with the second. */}
                {missedLessons[i] && (
                  <span className="mt-1 block text-card">
                    Lesson:{" "}
                    <Link href={`/stop/${missedLessons[i].id}`} className={textLink}>
                      {missedLessons[i].title}
                    </Link>
                  </span>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      {report.plan.length > 0 && (
        <section aria-labelledby="plan-heading" className="flex flex-col gap-4">
          <h2 id="plan-heading" className={h2}>
            Your 4-week plan
          </h2>
          <ol className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
            {report.plan.map((w) => (
              <li key={w.week} className="rounded-2xl bg-white p-5 ring-1 ring-zinc-200 break-inside-avoid dark:bg-zinc-900 dark:ring-zinc-800">
                <p className="text-sm font-semibold text-brand-800 dark:text-brand-300">Week {w.week}</p>
                <p className="mt-1 font-medium">{w.focus}</p>
                <p className="mt-1 text-card leading-6">{w.action}</p>
              </li>
            ))}
          </ol>
          <p className="text-sm print:hidden">
            <Link href="/plan" className={textLink}>
              Open your weekly plan
            </Link>{" "}
            to fit these into your study time.
          </p>
        </section>
      )}

      {/* The numbers behind the score, kept from VI-14 for those who want them. */}
      <section aria-labelledby="delivery-heading" className="flex flex-col gap-4">
        <h2 id="delivery-heading" className={h2}>
          How you said it
        </h2>
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ["Answered", `${report.answered} of ${report.questions.length}`],
            ["Communication", `${c.score} / 100`],
            ["Structure", outOf5(c.structure)],
            ["Clarity", outOf5(c.clarity)],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-white p-3 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800">
              <dt className={`text-sm ${muted}`}>{k}</dt>
              <dd className="mt-1 text-xl font-semibold tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm leading-6">
          <span className="font-medium">Filler words:</span> {c.fillers.total} ({c.fillers.perMinute} a minute)
          {c.fillers.top.length > 0 && `: ${c.fillers.top.map((f) => `“${f.word}” ${f.count}`).join(", ")}`}
          {c.wordsPerMinute !== null && ` · ${c.words} words, ${c.wordsPerMinute} a minute`}
        </p>
        {c.note && <p className="text-sm leading-6">{c.note}</p>}
        {readiness && (
          <p className={`${card} leading-7`}>
            <span className="font-semibold">Readiness for this role: {readiness.score} / 100</span> ({readinessLabel(readiness.score)}), from your last{" "}
            {Math.min(3, readiness.sessions)} reviewed interviews
            {readiness.change !== null && `, ${readiness.change >= 0 ? "up" : "down"} ${Math.abs(readiness.change)} on the three before`}.
          </p>
        )}
        <p className={`text-sm ${muted}`}>
          The score is 60% the key points you covered, 20% the depth of your answers and 20% communication. Filler words
          are counted from the transcript; speech services often leave out “um” and “uh”.
        </p>
      </section>

      <section aria-labelledby="voice-each-heading" className="flex flex-col gap-4">
        <h2 id="voice-each-heading" className={h2}>
          Question by question
        </h2>
        {report.questions.map((q, i) => (
          <article key={q.questionId} className={`${card} break-inside-avoid`}>
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-semibold leading-7">
                {i + 1}. {q.question}
              </h3>
              {q.answered && (
                <p className="shrink-0 text-right font-semibold tabular-nums">
                  {outOf5(q.score)}
                  {q.questionId in before && <span className={`block text-xs font-normal ${muted}`}>Last time {outOf5(before[q.questionId])}</span>}
                </p>
              )}
            </div>
            <p className={`mt-1 text-sm ${muted}`}>
              {q.answered ? `${q.coverage}% of key points · depth ${outOf5(q.depth)} · ${q.followUps} follow-up${q.followUps === 1 ? "" : "s"}` : "Not answered"}
            </p>
            {q.depthNote && <p className="mt-2 text-sm leading-6">{q.depthNote}</p>}
            {q.wentWell.length > 0 && (
              <>
                <h4 className="mt-3 text-sm font-semibold">What went well</h4>
                <ul className="mt-1 list-disc pl-5 text-sm leading-6">
                  {q.wentWell.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </>
            )}
            {q.gaps.length > 0 && (
              <>
                <h4 className="mt-3 text-sm font-semibold">What was missing</h4>
                <ul className="mt-1 list-disc pl-5 text-sm leading-6">
                  {q.gaps.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </>
            )}
            {q.followUpHandling && (
              <p className="mt-3 text-sm leading-6">
                <span className="font-semibold">Follow-ups:</span> {q.followUpHandling}
              </p>
            )}
            {q.answered && (
              <p className="mt-2 text-sm leading-6">
                <span className="font-semibold">How you said it:</span> {q.delivery.words} words
                {q.delivery.wordsPerMinute !== null && `, ${q.delivery.wordsPerMinute} a minute`}, {q.delivery.fillers} filler word
                {q.delivery.fillers === 1 ? "" : "s"}
                {q.delivery.hedges.length > 0 && `; hedging: ${q.delivery.hedges.map((h) => `“${h}”`).join(", ")}`}.
              </p>
            )}
            {(q.offTrack?.language > 0 || q.offTrack?.topic > 0) && (
              <p className="mt-2 rounded-2xl bg-amber-50 p-3 text-sm leading-6 text-amber-950 dark:bg-amber-950 dark:text-amber-100">
                <span className="font-semibold">Stay on track:</span>{" "}
                {[
                  q.offTrack.language > 0 && `${times(q.offTrack.language)} not in English`,
                  q.offTrack.topic > 0 && `${times(q.offTrack.topic)} off the question`,
                ]
                  .filter(Boolean)
                  .join("; ")}
                . In a real interview, answer in English and stay with the question.
              </p>
            )}
            <h4 className="mt-3 text-sm font-semibold">Key points</h4>
            <ul className="mt-1 flex flex-col gap-2 text-sm leading-6">
              {q.points.map((p) => (
                <li key={p.point}>
                  <span aria-hidden="true" className={p.covered ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}>
                    {p.covered ? "✓ " : "✗ "}
                  </span>
                  <span className="sr-only">{p.covered ? "Covered: " : "Missed: "}</span>
                  {p.point}
                  {p.evidence && <span className={`block ${muted}`}>You said: “{p.evidence}”</span>}
                </li>
              ))}
            </ul>
            <details className="mt-3">
              <summary className="min-h-11 cursor-pointer font-medium">A model answer</summary>
              <p className="mt-2 rounded-2xl bg-zinc-100 p-3 leading-7 dark:bg-zinc-900">{q.modelAnswer}</p>
            </details>
            {/* VI-27: a missed point links to the lesson that teaches it. */}
            {lessons[q.questionId] && (q.gaps.length > 0 || q.points.some((p) => !p.covered)) && (
              <p className="mt-3 rounded-2xl bg-brand-50 p-3 text-sm leading-6 dark:bg-brand-950/40">
                <span className="font-semibold">Learn what you missed:</span>{" "}
                <Link href={`/stop/${lessons[q.questionId].id}`} className={textLink}>
                  {lessons[q.questionId].title}
                </Link>
                , a short lesson. Then practise this answer again.
              </p>
            )}
            {isCustomId(q.questionId) ? (
              <p className={`mt-2 text-sm ${muted}`}>Written for this job description, so it is not in our question bank.</p>
            ) : (
              <p className="mt-2 flex flex-wrap gap-x-5 text-sm print:hidden">
                {/* VI-26: re-answer just this question and compare with this score. */}
                <Link href={`/interview/simulator?question=${q.questionId}#setup`} className={`${textLink} inline-flex min-h-11 items-center font-medium`}>
                  Practise this answer again
                </Link>
                <Link href={`/interview/${q.questionId}`} className={`${textLink} inline-flex min-h-11 items-center`}>
                  Full answer and follow-ups
                </Link>
              </p>
            )}
          </article>
        ))}
      </section>

      {trial && !saved && !sample && (
        <section aria-labelledby="voice-trial-heading" className={`${card} flex flex-col gap-3 print:hidden`}>
          {/* PS-4: the report is the moment the learner sees the value, so the sale sits here. */}
          <h2 id="voice-trial-heading" className={h2}>
            This report covers 2 questions
          </h2>
          <p className="leading-7">
            With a pass you get full interviews of 3 or 5 questions for your role or a specific job post, up to 4 a day, each with a report like this one, so you can
            practise until your score moves. One payment, no auto-renewal.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/pricing" onClick={() => sendFunnel("trial_upgrade_click")} className={primaryButton}>
              See passes
            </Link>
          </div>
        </section>
      )}

      <ReportActions reportId={reportId} initialShared={shared} onExit={onExit} trial={trial} />

      {/* VI-24: say where the report is kept. */}
      {sample ? null : reportId ? (
        <p className={`text-sm ${muted} print:hidden`}>
          {saved ? "Saved in your account until you delete it." : "Saved in your account, so you can reopen it and see your progress."}{" "}
          {!saved && (
            <Link href="/interview/reports" className={textLink}>
              My interviews
            </Link>
          )}
        </p>
      ) : (
        <p className={`text-sm ${muted} print:hidden`}>This report was not saved. Print it or save it as a PDF to keep it.</p>
      )}
    </article>
  );
}

/**
 * AQ-1: the report's actions, sticky at the bottom on phones. VI-32: "Share my score card" turns on the opt-in
 * share link (a card with the role, date, score, verdict and skill scores; nothing the learner said). Once it is on,
 * the card's image can be downloaded and the link copied, shared on LinkedIn or turned off again.
 */
function ReportActions({ reportId, initialShared, onExit, trial }: { reportId: string | null; initialShared: boolean; onExit?: () => void; trial: boolean }) {
  const [on, setOn] = useState(initialShared);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const path = reportId ? `/interview/share/${reportId}` : "";
  const url = typeof window === "undefined" ? path : `${window.location.origin}${path}`;
  const toggle = async (next: boolean) => {
    if (!reportId) return;
    setBusy(true);
    const r = await fetch(`/api/interview/reports/${reportId}/share`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shared: next }),
    }).catch(() => null);
    setBusy(false);
    if (!r?.ok) return setNote("We could not change sharing. Please try again.");
    setOn(next);
    setNote(next ? "Your share link is on." : "Your share link is off.");
  };
  const copy = () => {
    navigator.clipboard?.writeText(url).then(
      () => setNote("Link copied."),
      () => setNote("Copy the link from the box."),
    );
  };
  const again = onExit ? (
    <button type="button" onClick={onExit} className={quietButton}>
      {trial ? "Back to the mock interview" : "Practise again"}
    </button>
  ) : (
    <Link href="/interview/simulator" className={quietButton}>
      Practise again
    </Link>
  );
  return (
    <section aria-labelledby="share-score-h" className="flex flex-col gap-4 print:hidden">
      <h2 id="share-score-h" className="sr-only">
        Share or practise again
      </h2>
      {reportId && (
        <p className="text-sm leading-6">
          Your score card shows the role, date, score, verdict and skill scores. Nothing you said is on it. It stays private until you share it, and you can
          turn the link off at any time. If your public profile is on, a shared card shows there too.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3 max-md:sticky max-md:bottom-0 max-md:z-30 max-md:-mx-4 max-md:border-t max-md:border-zinc-200 max-md:bg-background/95 max-md:px-4 max-md:py-3 max-md:backdrop-blur dark:max-md:border-zinc-800">
        {reportId && !on && (
          <button type="button" onClick={() => void toggle(true)} disabled={busy} className={primaryButton}>
            Share my score card
          </button>
        )}
        {reportId && on && (
          <a href={`${path}/opengraph-image`} download={`xplaind-interview-score-${reportId}.png`} className={secondaryButton}>
            Download image
          </a>
        )}
        {again}
        <button type="button" onClick={() => window.print()} className={quietButton}>
          Print or save as PDF
        </button>
      </div>
      {reportId && on && (
        <div className={`${card} flex flex-col gap-3`}>
          <input readOnly value={url} aria-label="Share link" onFocus={(e) => e.target.select()} className="min-h-11 w-full rounded-2xl border border-zinc-300 bg-white px-3 text-sm dark:border-zinc-700 dark:bg-zinc-950" />
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={copy} className={primaryButton}>
              Copy link
            </button>
            <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" className={secondaryButton}>
              Share on LinkedIn<span className="sr-only"> (opens in a new tab)</span>
            </a>
            <button type="button" onClick={() => void toggle(false)} disabled={busy} className={`${textLink} min-h-11`}>
              Stop sharing
            </button>
          </div>
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {note}
      </p>
    </section>
  );
}
