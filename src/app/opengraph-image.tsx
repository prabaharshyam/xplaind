import { HOME_ROLES, OG_SIZE, ogCard } from "@/lib/og-card";

export const alt = "Xplaind: move into an AI career from any job";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    eyebrow: "AI career roadmaps",
    title: "Move into\nan AI career\nfrom any job.",
    footer: "Start free, no Python needed.",
    panel: HOME_ROLES,
  });
}
