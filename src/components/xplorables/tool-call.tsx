"use client";
// XP-1: a tool call step by step: tools sent, the model's JSON request, your code checking and running it, the result, the answer.
import { useState } from "react";
import { Choice, Lab, Readout, Toggle } from "./kit";

type Schema = { name: string; description: string; parameters: { properties: Record<string, { type: "string" | "integer" }>; required: string[] } };

const TOOLS: Schema[] = [
  { name: "get_weather", description: "Current weather for a city", parameters: { properties: { city: { type: "string" } }, required: ["city"] } },
  { name: "book_table", description: "Book a restaurant table", parameters: { properties: { people: { type: "integer" }, time: { type: "string" } }, required: ["people", "time"] } },
  { name: "set_reminder", description: "Set a reminder on the phone", parameters: { properties: { text: { type: "string" }, time: { type: "string" } }, required: ["text", "time"] } },
];

/** Checks arguments against a tool's schema. Returns a list of problems; empty means the call is safe to run. */
export function checkArgs(schema: Schema, args: Record<string, unknown>): string[] {
  const errors: string[] = [];
  for (const key of schema.parameters.required) if (!(key in args)) errors.push(`${key} is required`);
  for (const [key, value] of Object.entries(args)) {
    const want = schema.parameters.properties[key]?.type;
    if (!want) errors.push(`${key} is not a known argument`);
    else if (want === "integer" && !Number.isInteger(value)) errors.push(`${key} must be an integer, got ${typeof value} ${JSON.stringify(value)}`);
    else if (want === "string" && typeof value !== "string") errors.push(`${key} must be a string, got ${typeof value}`);
  }
  return errors;
}

type Who = "app" | "model" | "code";
type Step = { who: Who; title: string; body: string; bad?: boolean };

const MESSAGES = {
  weather: { text: "What is the weather in Chennai?", tool: "get_weather", args: { city: "Chennai" }, badArgs: null, result: { city: "Chennai", temp_c: 31, sky: "humid, light clouds" }, answer: "It is 31°C in Chennai right now, humid with light clouds." },
  table: { text: "Book a table for 4 at 8 pm", tool: "book_table", args: { people: 4, time: "20:00" }, badArgs: { people: "four", time: "20:00" }, result: { status: "booked", people: 4, time: "20:00", ref: "T-2291" }, answer: "Done. Your table for 4 is booked for 8 pm. The booking reference is T-2291." },
  reminder: { text: "Remind me to call Amma at 6 pm", tool: "set_reminder", args: { text: "Call Amma", time: "18:00" }, badArgs: null, result: { status: "set", time: "18:00" }, answer: "Okay, I will remind you to call Amma at 6 pm." },
  hello: { text: "Hi, how are you?", tool: null, args: null, badArgs: null, result: null, answer: "I am doing well, thanks for asking! How can I help you today?" },
} as const;
type MsgId = keyof typeof MESSAGES;

const json = (v: unknown) => JSON.stringify(v, null, 2);

export function buildSteps(id: MsgId, bad: boolean): Step[] {
  const m = MESSAGES[id];
  const steps: Step[] = [{ who: "app", title: "Your app sends the message and the tool list", body: json({ message: m.text, tools: TOOLS.map((t) => ({ name: t.name, description: t.description, parameters: t.parameters.properties })) }) }];
  if (!m.tool) return [...steps, { who: "model", title: "No tool fits, so the model replies in plain text", body: m.answer }];
  const schema = TOOLS.find((t) => t.name === m.tool)!;
  const call = (args: object) => ({ who: "model" as const, title: "The model asks for a tool (it does not run it)", body: json({ tool_call: { name: m.tool, arguments: args } }) });
  if (bad && m.badArgs) {
    const errors = checkArgs(schema, m.badArgs);
    steps.push(
      call(m.badArgs),
      { who: "code", title: "Your code checks the arguments against the schema", body: `Check failed: ${errors.join("; ")}. The tool is not run.`, bad: true },
      { who: "app", title: "Your app sends the error back to the model", body: json({ tool_result: { error: errors[0] } }), bad: true },
      { ...call(m.args), title: "The model fixes the call and asks again" },
    );
  } else steps.push(call(m.args));
  steps.push(
    { who: "code", title: "Your code checks the arguments, then runs the tool", body: `Check passed. Running ${m.tool}(${Object.values(m.args).map((v) => JSON.stringify(v)).join(", ")})` },
    { who: "app", title: "The tool result goes back to the model", body: json({ tool_result: m.result }) },
    { who: "model", title: "The model writes the final answer", body: m.answer },
  );
  return steps;
}

const WHO: Record<Who, { label: string; cls: string }> = {
  app: { label: "Your app", cls: "bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100" },
  model: { label: "Model", cls: "bg-brand-100 text-brand-900 dark:bg-brand-900 dark:text-brand-100" },
  code: { label: "Your code", cls: "bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-100" },
};
const btn = "min-h-11 rounded-full px-5 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 disabled:opacity-40";

export default function ToolCall() {
  const [msg, setMsg] = useState<MsgId>("weather");
  const [bad, setBad] = useState(false);
  const [shown, setShown] = useState(1);
  const steps = buildSteps(msg, bad);
  const visible = steps.slice(0, shown);
  const done = shown >= steps.length;
  const canBreak = MESSAGES[msg].badArgs !== null;

  return (
    <Lab
      controls={
        <>
          <Choice label="User message" value={msg} options={(Object.keys(MESSAGES) as MsgId[]).map((k) => ({ value: k, label: MESSAGES[k].text }))} onChange={(v) => { setMsg(v); setShown(1); }} />
          <div>
            <Toggle label="Model sends a bad argument" note={canBreak ? 'people: "four" instead of 4' : "Pick the table booking to try this."} checked={bad && canBreak} onChange={(v) => { setBad(v); setShown(1); }} />
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={done} onClick={() => setShown((s) => s + 1)} className={`${btn} bg-brand-800 text-white hover:bg-brand-700 dark:bg-brand-300 dark:text-brand-950`}>
              Next step
            </button>
            <button type="button" disabled={done} onClick={() => setShown(steps.length)} className={`${btn} border border-zinc-300 hover:border-brand-700 dark:border-zinc-700`}>
              Show all
            </button>
            <button type="button" onClick={() => setShown(1)} className={`${btn} border border-zinc-300 hover:border-brand-700 dark:border-zinc-700`}>
              Start over
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Readout label="Step" value={`${shown} of ${steps.length}`} />
            <Readout label="Who runs the tool" value={MESSAGES[msg].tool ? "Your code" : "No tool"} />
          </div>
        </>
      }
    >
      <p className="text-sm text-zinc-600 dark:text-zinc-400">User</p>
      <p className="text-lg font-semibold">“{MESSAGES[msg].text}”</p>
      <ol className="mt-4 flex flex-col gap-3" aria-live="polite">
        {visible.map((s, i) => (
          <li key={`${msg}-${bad}-${i}`} className={`rounded-2xl border p-3 ${s.bad ? "border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950" : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"}`}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold tabular-nums text-zinc-500">{i + 1}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${WHO[s.who].cls}`}>{WHO[s.who].label}</span>
              <span className="text-sm font-medium">{s.title}</span>
            </div>
            <pre className="mt-2 font-mono text-xs leading-5 break-words whitespace-pre-wrap">{s.body}</pre>
          </li>
        ))}
      </ol>
      {done && <p className="mt-4 text-sm leading-6">The model only wrote JSON. Your code decided whether the call was valid and did the real work. That is why you check every argument before running anything.</p>}
      <p className="mt-4 text-xs text-zinc-600 dark:text-zinc-400">The weather, booking and tool results are made up to show the idea.</p>
    </Lab>
  );
}
