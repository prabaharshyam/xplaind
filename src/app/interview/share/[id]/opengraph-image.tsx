import { OG_SIZE, ogCard } from "@/lib/og-card";
import { sharedReport } from "@/lib/interview/shared-report";

// VI-32: the picture LinkedIn shows for a shared score card.
export const alt = "An AI mock interview score card on Xplaind";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const shared = await sharedReport((await params).id);
  return ogCard({
    eyebrow: "AI mock interview · Xplaind",
    title: shared ? `${shared.role}: ${shared.card.score} / 100${shared.card.verdict ? ` · ${shared.card.verdict}` : ""}` : "AI mock interview score",
    footer: "Practise out loud with an AI interviewer that follows up and scores you",
    from: "#0e4a50",
    to: "#14b8a6",
  });
}
