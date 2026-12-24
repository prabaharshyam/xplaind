import { Suspense } from "react";
import { pageMeta } from "@/lib/seo";
import { ExploreTools } from "@/components/explore-tools";
import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { MiniTutor } from "@/components/home/showcase";
import { toolTone } from "@/lib/nav";
import { aiEnabled } from "@/lib/ai/settings";
import { getPaths, getStops } from "@/lib/content";
import { TutorChat, TutorChatFromUrl } from "./tutor-chat";

export const metadata: Metadata = pageMeta({
  // SE-8: search-led title and description.
  title: ["AI Tutor: Learn AI With Explanations Made for You", "AI Tutor for Learning AI"],
  description:
    "An AI tutor for learning AI: it explains any AI or ML topic, plans your week and answers AI career questions. It knows your progress.",
  path: "/ai/tutor",
});

export default function TutorPage() {
  const titles = Object.fromEntries(getStops().map((s) => [s.id, s.title]));
  const paths = getPaths().map((p) => ({ id: p.id, name: p.name }));
  return (
    <main className="xp-chat-page">
      <PageHero
        demo={<ProductFrame tone={toolTone("/ai/tutor")} label="AI tutor"><MiniTutor /></ProductFrame>} shape="robot"
        theme="career"
        seed="ai-tutor"
        icon="chat"
        eyebrow="AI tutor"
        title="A tutor that knows where you are"
        lead="Ask it to explain any AI topic, plan your week or help you get hired. It knows your progress and points to the right lesson."
        crumbs={[{ href: "/ai", label: "AI tools" }]}
      />
      <div className="mx-auto max-w-page px-4 py-10 md:px-6">
        {/* AG-1: needs an account once sign-ups are open; while they are on hold, guests keep their limits (SU-5). */}
        {/* It reads ?q= (APP-3), which needs its own Suspense boundary; the chat without a question is the fallback, so
            it is in the page from the first paint. */}
        <Suspense fallback={<TutorChat enabled={aiEnabled()} paths={paths} titles={titles} />}>
          <TutorChatFromUrl enabled={aiEnabled()} paths={paths} titles={titles} />
        </Suspense>
      </div>
      <ExploreTools current="/ai/tutor" />
    </main>
  );
}
