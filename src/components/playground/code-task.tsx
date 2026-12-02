"use client";

import { useState, useSyncExternalStore } from "react";
import type { CheckResult } from "@/lib/playground/code-task";
import { read, serverSnapshot, subscribe, write } from "@/lib/browser/storage";
import { CodeRunner } from "./code-runner";

const KEY = "xplaind.codetasks.v1";
const done = (raw: string | null): string[] => {
  try {
    const v = JSON.parse(raw ?? "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

/** PG-7: "Write the code". The learner's code is checked in their browser; a pass is kept on this device only. */
export function CodeTask({ id, task, starter, check, solution, aiOn }: { id: string; task: string; starter: string; check: string; solution: string; aiOn: boolean }) {
  const raw = useSyncExternalStore(subscribe, () => read(KEY), serverSnapshot);
  const passed = done(raw).includes(id);
  const [tries, setTries] = useState(0);
  const onCheck = (v: CheckResult) => {
    setTries((t) => t + 1);
    if (v.status !== "pass") return;
    const list = done(read(KEY));
    if (!list.includes(id)) write(KEY, JSON.stringify([...list, id]));
  };
  return (
    <div>
      <p className="mt-2 leading-7">{task}</p>
      {passed && <p className="mt-2 text-sm font-medium text-emerald-800 dark:text-emerald-300">You have solved this one. Try it again any time.</p>}
      <div className="mt-4">
        <CodeRunner initialCode={starter} aiOn={aiOn} compact check={check} onCheck={onCheck} label="Your code" />
      </div>
      {(tries > 0 || passed) && (
        <details className="mt-4 rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
          <summary className="cursor-pointer font-medium">Show a solution</summary>
          <pre className="mt-3 overflow-x-auto rounded-2xl bg-zinc-100 p-3 font-mono text-sm leading-6 text-zinc-900 dark:bg-zinc-900 dark:text-zinc-100">{solution}</pre>
        </details>
      )}
    </div>
  );
}
