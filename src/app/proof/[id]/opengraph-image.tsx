import { OG_SIZE, ogCard } from "@/lib/og-card";
import { publicProof } from "@/lib/sprint/public-proof";

// SP-7: the picture LinkedIn shows for a shared proof page.
export const alt = "A project shipped in an Xplaind Proof Sprint";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const data = await publicProof((await params).id);
  const top = data?.proof.numbers[0];
  return ogCard({
    eyebrow: "Proof Sprint · Xplaind",
    title: data ? `${data.projectTitle}${top ? `: ${top.value} ${top.label}` : ""}` : "Built and shipped in four weeks",
    footer: data?.interview ? `Defended in an AI mock interview: ${data.interview.score} / 100` : "One AI project, built, measured and shipped in four weeks",
    from: "#0e4a50",
    to: "#14b8a6",
  });
}
