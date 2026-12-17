import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { videoPageData } from "./videos-body";
import { LibraryVideos } from "@/app/library/library-videos";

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
  const { rows, courses } = data;
  return (
    <main>
      <PageHero
        shape="screenPlay"
        theme="using-ai"
        seed="videos"
        icon="play"
        eyebrow="Video lessons"
        title="AI video lessons, by topic"
        lead={`${rows.length} videos and ${courses.length} courses. Filter by topic, level and length.`}
      />
      <div className="mx-auto max-w-page px-4 py-8 md:px-6">
        {/* UX-31: the same video grid as the Library (one height, filter bar, play button on the picture). */}
        <LibraryVideos data={data} />
      </div>
    </main>
  );
}
