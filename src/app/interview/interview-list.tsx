"use client";

import { useState } from "react";
import { Field, List, ListRow, fieldControl } from "@/components/app";
import { muted } from "@/components/ui";
import { usePractice } from "@/lib/browser/hooks";
import { INTERVIEW_TOPICS, interviewTopicLabel } from "@/lib/interview-topics";
import type { InterviewView } from "@/lib/interview/types";
import { LEVEL_IDS, levelText } from "@/lib/levels";
import { RATINGS } from "@/lib/practice/queue";
import { levelTag } from "./labels";

/** IQ-3: browse and filter by topic and level. UX-28 row 6: app fields, and the questions as one list with level tags. */
export function InterviewList({
  questions,
  paths,
  initialPath = "all",
}: {
  questions: InterviewView[];
  /** Offer a path filter when given. */
  paths?: { id: string; name: string }[];
  initialPath?: string;
}) {
  const [topic, setTopic] = useState("all");
  const [level, setLevel] = useState("all");
  const [path, setPath] = useState(initialPath);
  const practice = usePractice();
  const shown = questions.filter(
    (q) =>
      (topic === "all" || q.topic === topic) &&
      (level === "all" || q.level === level) &&
      (path === "all" || q.paths.includes(path)),
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
        {paths && (
          <div className="sm:col-span-2">
            <Field id="iq-path" label="Path">
              <select id="iq-path" className={fieldControl} value={path} onChange={(e) => setPath(e.target.value)}>
                <option value="all">Every path</option>
                {paths.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        )}
        <Field id="iq-topic" label="Topic">
          <select id="iq-topic" className={fieldControl} value={topic} onChange={(e) => setTopic(e.target.value)}>
            <option value="all">All topics</option>
            {INTERVIEW_TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </Field>
        <Field id="iq-level" label="Level">
          <select id="iq-level" className={fieldControl} value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="all">All levels</option>
            {LEVEL_IDS.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <p className={`text-sm tabular-nums ${muted}`} aria-live="polite">
        {shown.length} {shown.length === 1 ? "question" : "questions"}
      </p>
      {shown.length > 0 && (
        <List label="Questions">
          {shown.map((q) => {
            const rating = practice.ratings[q.id];
            return (
              <ListRow
                key={q.id}
                href={`/interview/${q.id}`}
                title={q.question}
                meta={`${interviewTopicLabel(q.topic)}${rating ? ` · You said: ${RATINGS.find((r) => r.value === rating.rating)!.label.toLowerCase()}` : ""}`}
                trailing={<span className={levelTag(q.level)}>{levelText(q.level)}</span>}
              />
            );
          })}
        </List>
      )}
    </div>
  );
}
