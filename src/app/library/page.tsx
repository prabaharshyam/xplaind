import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { videoPageData } from "../videos/videos-body";
import { LibraryVideos } from "./library-videos";

export const metadata: Metadata = pageMeta({
  title: ["AI Library: Free AI Videos, Glossary, Papers and Lessons", "AI Library"],
  description:
    "Free AI video lessons and courses, a plain-English AI glossary, landmark research papers, free books and every Xplaind lesson, by topic and level.",
  path: "/library",
});

/** LY-5: the Library opens on its Videos part. */
export default function LibraryVideosPage() {
  return <LibraryVideos data={videoPageData()} />;
}
