"use client";
// XP-1: switch prompt parts on and off; the assembled prompt and a fixed, illustrative answer change with them.
import { useState } from "react";
import { Lab, Readout, Toggle } from "./kit";

type Part = "role" | "context" | "task" | "format" | "example";
type Parts = Record<Part, boolean>;

const TEXT: Record<Part, { label: string; note: string; line: string }> = {
  role: { label: "Role", note: "Who the model should act as", line: "You are an HR assistant at a software company in Pune." },
  context: {
    label: "Context",
    note: "The facts it cannot guess",
    line: "Context: Ravi Kumar asked for 3 days of leave, 14 to 16 January, for his sister's wedding. He has 9 days of earned leave left. His manager, Meera, has approved it.",
  },
  task: { label: "Task", note: "Always on: what you want done", line: "Task: write a reply to the leave request." },
  format: { label: "Output format", note: "Shape and length of the answer", line: "Format: under 60 words. Start with 'Hi <name>,'. State the dates and leave left. End with 'Regards, HR Team'." },
  example: {
    label: "One example",
    note: "A sample of the style you want",
    line: "Example reply:\nHi Anjali,\nYour leave on 3 March (1 day, earned leave) is approved. You have 11 days left. Enjoy the day off!\nRegards, HR Team",
  },
};
const ORDER: Part[] = ["role", "context", "task", "format", "example"];

type Level = "vague" | "polite" | "generic-format" | "on-topic" | "formatted" | "styled";

/** Picks which fixed answer to show for the parts that are on. Context decides if it is on topic; format or example decide the shape. */
export function answerLevel(p: Parts): Level {
  const shaped = p.format || p.example;
  if (!p.context) return shaped ? "generic-format" : p.role ? "polite" : "vague";
  if (!shaped) return "on-topic";
  return p.example ? "styled" : "formatted";
}

const ANSWERS: Record<Level, { name: string; score: number; text: string; why: string }> = {
  vague: {
    name: "Vague",
    score: 1,
    text: "Thank you for your request. Leave requests are reviewed according to company policy. Please contact the relevant team for further details.",
    why: "With only a task, the model has to guess everything: who, what dates, approved or not.",
  },
  polite: {
    name: "Polite but empty",
    score: 2,
    text: "Dear Employee,\n\nThank you for reaching out to HR. We have received your leave request and it will be processed as per the leave policy. We wish you a pleasant time.\n\nWarm regards,\nHR Department",
    why: "The role fixes the tone, but without the facts the reply still says nothing useful.",
  },
  "generic-format": {
    name: "Right shape, no facts",
    score: 2,
    text: "Hi [Name],\nYour leave on [dates] ([number] days) is approved. You have [number] days left.\nRegards, HR Team",
    why: "The format gives the shape, but the model has no facts to fill it with.",
  },
  "on-topic": {
    name: "On topic",
    score: 3,
    text: "Dear Ravi, I am happy to inform you that your request for three days of leave from 14 January to 16 January 2027 for your sister's wedding has been approved by your manager Meera. After this leave you will have 6 days of earned leave remaining in your balance. We wish you and your family a wonderful celebration and hope the wedding goes smoothly. Please make sure to hand over any pending work before you leave. Best wishes, HR",
    why: "The facts are right now, but the reply is long and the sign-off is not the team's.",
  },
  formatted: {
    name: "Correct format",
    score: 4,
    text: "Hi Ravi,\nYour leave from 14 to 16 January (3 days) is approved by Meera. You will have 6 days of earned leave left.\nRegards, HR Team",
    why: "Facts plus a format: short, the right opening and sign-off. A bit stiff.",
  },
  styled: {
    name: "Matches the example",
    score: 5,
    text: "Hi Ravi,\nYour leave on 14 to 16 January (3 days, earned leave) is approved. You have 6 days left. Congratulations to your sister!\nRegards, HR Team",
    why: "The example showed the warm last line and the '(days, leave type)' pattern, and the model copied it.",
  },
};

export default function PromptBuilder() {
  const [parts, setParts] = useState<Parts>({ role: false, context: false, task: true, format: false, example: false });
  const level = answerLevel(parts);
  const answer = ANSWERS[level];
  const prompt = ORDER.filter((p) => parts[p])
    .map((p) => TEXT[p].line)
    .join("\n\n");
  const on = ORDER.filter((p) => parts[p]).length;

  return (
    <Lab
      controls={
        <>
          <fieldset className="flex flex-col gap-1">
            <legend className="text-sm font-medium">Prompt parts</legend>
            {ORDER.map((p) => (
              <Toggle key={p} label={TEXT[p].label} note={TEXT[p].note} checked={parts[p]} onChange={(v) => setParts((s) => ({ ...s, [p]: p === "task" ? true : v }))} />
            ))}
          </fieldset>
          <div className="grid grid-cols-2 gap-2">
            <Readout label="Parts on" value={`${on} of 5`} />
            <Readout label="Answer" value={`${answer.score} of 5`} note={answer.name} tone={answer.score >= 4 ? "good" : answer.score <= 2 ? "warn" : "plain"} />
          </div>
        </>
      }
    >
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Scenario: an HR team in India replying to a leave request.</p>
      <p className="mt-4 text-sm font-medium">The prompt you send</p>
      <pre className="mt-2 rounded-2xl border border-zinc-200 bg-white p-3 font-mono text-xs leading-5 break-words whitespace-pre-wrap dark:border-zinc-800 dark:bg-zinc-950">{prompt}</pre>

      <div className="mt-5 flex items-baseline justify-between gap-3">
        <p className="text-sm font-medium">The answer you get back</p>
        <span className="text-xs font-semibold text-brand-800 dark:text-brand-300">{answer.name}</span>
      </div>
      <div className="mt-2 flex gap-1" aria-hidden>
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 motion-reduce:transition-none ${n <= answer.score ? "bg-brand-700 dark:bg-brand-300" : "bg-zinc-200 dark:bg-zinc-800"}`} />
        ))}
      </div>
      <p className="mt-2 rounded-2xl bg-white p-3 text-sm leading-6 whitespace-pre-line dark:bg-zinc-950" role="status" aria-live="polite">
        {answer.text}
      </p>
      <p className="mt-3 text-sm leading-6">{answer.why}</p>
      <p className="mt-4 text-xs text-zinc-600 dark:text-zinc-400">The answers are written by hand to illustrate the idea, not produced by a model.</p>
    </Lab>
  );
}
