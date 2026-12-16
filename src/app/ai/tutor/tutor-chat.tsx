"use client";

import { useMemo } from "react";
import { ChatPage } from "@/components/ai/chat-page";
import { useSearchParams } from "next/navigation";
import { AiGate, useAiAccess } from "@/components/ai/ai-gate";
import { LanguagePicker, useTutorLanguage } from "@/components/ai/language-picker";
import { useAttempt, useCurrentPathId, useGame, useProgress } from "@/lib/browser/hooks";

/** The AI tutor on its own page. It sees a short summary of progress on this device, shown to the learner first. */
type Props = { enabled: boolean; paths: { id: string; name: string }[]; titles: Record<string, string> };

/** APP-3: the tutor with the question from the app Home's "Ask anything" box (?q=) typed in. */
export function TutorChatFromUrl(props: Props) {
  return <TutorChat {...props} asked={useSearchParams().get("q") ?? ""} />;
}

export function TutorChat({ enabled, paths, titles, asked = "" }: Props & { asked?: string }) {
  const access = useAiAccess(enabled);
  const language = useTutorLanguage();
  const progress = useProgress();
  const { result } = useAttempt();
  const game = useGame();
  const pathId = useCurrentPathId(paths.map((p) => p.id));
  const pathName = paths.find((p) => p.id === pathId)?.name ?? "not chosen yet";

  const context = useMemo(() => {
    const done = Object.entries(progress.stops)
      .filter(([, s]) => s.status === "done")
      .sort((a, b) => b[1].updatedOn.localeCompare(a[1].updatedOn));
    const recent = done.slice(0, 6).map(([id]) => titles[id] ?? id);
    return [
      `Path: ${pathName}.`,
      result ? `Placement test level: ${result.startLevel}.` : "Has not taken the placement test.",
      `Lessons done: ${done.length}${recent.length ? ` (latest: ${recent.join("; ")})` : ""}.`,
      `Day streak: ${game.streak}.`,
    ].join(" ");
  }, [progress.stops, result, game, pathName, titles]);

  // AT-1 (2026-12-16, owner): a full-page chat, like Claude or ChatGPT. What the tutor sees moved from a side panel
  // into a small "What your tutor sees" disclosure under the composer.
  return (
    <section aria-label="Chat with your AI tutor">
      <AiGate access={access} next="/ai/tutor" kind="tutor" label="tutor questions">
        <ChatPage
          endpoint="/api/ai/tutor"
          extra={{ context, language }}
          heading="What do you want to learn today?"
          starters={["Explain RAG like I am new to it", "What should I learn this week?", "I have 5 hours a week. Make me a plan.", "How do I get my first AI job?"]}
          placeholder="Ask your AI tutor anything"
          initialDraft={asked}
          tools={<LanguagePicker compact />}
          footnote={
            <>
              AI can be wrong. The chat is not saved; it is sent to Anthropic only to write the answer.{" "}
              <details className="inline">
                <summary className="inline cursor-pointer underline underline-offset-2">What your tutor sees</summary>
                <span className="mt-1 block rounded-2xl bg-zinc-100 p-3 text-left text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">{context}</span>
              </details>
            </>
          }
        />
      </AiGate>
    </section>
  );
}
