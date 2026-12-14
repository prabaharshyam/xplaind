import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { VideosBody, videoPageData } from "./videos-body";

export const metadata: Metadata = pageMeta({
  // SE-8: search-led title and description.
  title: [
    "AI Video Courses: DeepLearning.AI, Anthropic, Google & More",
    "AI Video Courses by Topic",
  ],
  description:
    "AI video courses and lessons by topic: DeepLearning.AI, Anthropic, Google, Microsoft, Harvard and Stanford courses plus the best YouTube teachers.",
  path: "/videos",
});

export default function VideosPage() {
  const data = videoPageData();
  const { rows, teachers, courses } = data;
  return (
    <main>
      <PageHero
        shape="screenPlay"
        theme="using-ai"
        seed="videos"
        icon="play"
        eyebrow="Video lessons"
        title="AI video lessons, by topic"
        lead={`${rows.length} hand-picked videos from ${teachers} teachers, and ${courses.length} video courses from DeepLearning.AI, Anthropic, Google, Microsoft, Harvard, NVIDIA, fast.ai and Andrew Ng's Stanford lectures. Choose a topic, level and length.`}
      />
      <div className="mx-auto max-w-page px-4 py-8 md:px-6">
        <VideosBody data={data} />
      </div>
    </main>
  );
}
