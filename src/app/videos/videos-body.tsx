import { getContent, getStops, getVideoViews } from "@/lib/content";
import { libraryItems } from "@/lib/content/library";
import { resourceEmbed } from "@/lib/content/media";
import { VIDEO_COURSE_TAG } from "@/lib/content/schema";
import { costLabel } from "@/lib/roadmap/cost";
import { THEMES } from "@/lib/themes";
import { type VideoRow, topicCounts } from "@/lib/videos/browse";
import type { CourseRow } from "@/lib/videos/courses";
import { CourseBrowser } from "./course-browser";
import { type TopicChip, VideoBrowser } from "./video-browser";
import { VideoTabs } from "./video-tabs";

const fmt = (iso: string) =>
  new Date(`${iso}T00:00:00+05:30`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

/** VD-1: all video lessons in one list, filtered by topic, level and length, with public view counts. They play on the page (RM-4).
 *  LY-5: the Videos page and the Library's Videos tab share this. */
export function videoPageData() {
  const stats = getVideoViews();
  const rows: VideoRow[] = libraryItems()
    .filter((i) => i.kind === "video" && i.embed?.kind === "video")
    .map((i) => ({
      id: i.embed!.id,
      title: i.title,
      channel: i.channel,
      topics: i.topics,
      level: i.level,
      minutes: i.minutes ?? 0,
      views: stats?.views[i.embed!.id] ?? null,
      lesson:
        i.href.startsWith("/stop/") && i.tags[0]
          ? { id: i.href.slice("/stop/".length), title: i.tags[0] }
          : null,
    }));
  const teachers = new Set(rows.map((r) => r.channel).filter(Boolean)).size;
  const chipsFor = (list: { topics: string[] }[]): TopicChip[] =>
    topicCounts(list as VideoRow[]).flatMap(({ topic, count }) => {
      const t = THEMES.find((x) => x.id === topic);
      return t
        ? [
            {
              id: t.id,
              label: t.label,
              count,
              from: t.from,
              to: t.to,
              icon: t.icon,
            },
          ]
        : [];
    });
  const topics = chipsFor(rows);

  // VD-2: every video course, with the first lesson that lists it.
  const stops = getStops();
  const courses: CourseRow[] = getContent()
    .resources.map((r) => r.data)
    .filter((r) => r.tags.includes(VIDEO_COURSE_TAG))
    .map((r) => {
      const lesson = stops.find(
        (s) =>
          s.primary_resource === r.id ||
          s.alternates.includes(r.id) ||
          s.more.includes(r.id),
      );
      const cost = costLabel(r);
      return {
        id: r.id,
        title: r.title,
        provider: r.provider,
        instructors: r.instructors ?? [],
        topics: r.topics ?? (lesson ? [lesson.theme] : []),
        level: r.level,
        hours: r.hours,
        published: r.published_on ?? null,
        cost: cost.note ? `${cost.label} (${cost.note})` : cost.label,
        embed: resourceEmbed(r),
        notice: r.notice ?? null,
        lesson: lesson ? { id: lesson.id, title: lesson.title } : null,
      };
    });
  return {
    rows,
    topics,
    teachers,
    courses,
    courseTopics: chipsFor(courses),
    checkedOn: stats ? fmt(stats.checkedOn) : null,
  };
}

export function VideosBody({
  data,
}: {
  data: ReturnType<typeof videoPageData>;
}) {
  const { rows, topics, courses, courseTopics, checkedOn } = data;
  return (
    <VideoTabs
      tabs={[
        {
          id: "videos",
          label: "Videos",
          count: rows.length,
          panel: (
            <VideoBrowser rows={rows} topics={topics} checkedOn={checkedOn} />
          ),
        },
        {
          id: "courses",
          label: "Video courses",
          count: courses.length,
          panel: <CourseBrowser rows={courses} topics={courseTopics} />,
        },
      ]}
    />
  );
}
