import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { TestPage } from "./test-page";

export const metadata: Metadata = pageMeta({
  // SE-8: search-led title and description.
  title: ["AI Skills Test: Find Your Level in 2 Minutes", "AI Skills Test: Find Your Level"],
  description:
    "Find out where to start with AI in 2 minutes, or take the full 10-minute test. Your roadmap then skips what you already know. No sign-up needed.",
  path: "/start",
});

export default function StartPage() {
  return <TestPage />;
}
