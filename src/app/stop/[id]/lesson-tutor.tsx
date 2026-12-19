"use client";

import { useEffect, useState } from "react";
import { AiChat } from "@/components/ai/ai-chat";
import { AiGate, useAiAccess } from "@/components/ai/ai-gate";
import { LanguagePicker, useTutorLanguage } from "@/components/ai/language-picker";
import { ASK_TUTOR_EVENT } from "./lesson-ask";

/** The AI learning companion: a chat grounded in this lesson's text. */
export function LessonTutor({ enabled, lessonId, title, starters }: { enabled: boolean; lessonId: string; title: string; starters: string[] }) {
  const access = useAiAccess(enabled);
  const language = useTutorLanguage();
  // AQ-10: a question picked in the right rail, typed in and waiting for the learner to send it.
  const [asked, setAsked] = useState<{ question: string; n: number } | null>(null);
  useEffect(() => {
    const onAsk = (e: Event) => {
      const { question } = (e as CustomEvent<{ question: string }>).detail;
      setAsked((prev) => ({ question, n: (prev?.n ?? 0) + 1 }));
    };
    window.addEventListener(ASK_TUTOR_EVENT, onAsk);
    return () => window.removeEventListener(ASK_TUTOR_EVENT, onAsk);
  }, []);
  useEffect(() => {
    if (asked) document.querySelector<HTMLTextAreaElement>("#tutor textarea")?.focus({ preventScroll: true });
  }, [asked]);
  return (
    <AiGate access={access} next={`/stop/${lessonId}#tutor`}>
      <LanguagePicker className="mb-3" />
      <AiChat
        key={asked?.n ?? 0}
        endpoint="/api/ai/tutor"
        extra={{ lessonId, language }}
        compact
        greeting={`I've read "${title}" with you. Ask me to explain a part another way, show an example, or test you.`}
        starters={starters.length ? [...starters, "Quiz me on this lesson"] : ["Explain this more simply", "Give me a real-world example", "Quiz me on this lesson", "How is this used in a real job?"]}
        placeholder="Ask about this lesson"
        initialDraft={asked?.question}
      />
    </AiGate>
  );
}
