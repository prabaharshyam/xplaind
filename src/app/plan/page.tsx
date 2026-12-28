import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { ExploreTools } from "@/components/explore-tools";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { MiniPlan } from "@/components/home/showcase";
import { toolTone } from "@/lib/nav";
import { getPaths, pathLessons } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import { PlanStudio } from "./plan-studio";

export const metadata: Metadata = pageMeta({
  title: "Stay on track: your weekly AI study plan",
  description: "Stay on track with AI: this week's lessons on your role roadmap, sized to your hours, a practice session, a Monday calendar reminder and an optional weekly progress email.",
  path: "/plan",
});

export default function PlanPage() {
  const paths = getPaths();
  const lessons = Object.fromEntries(paths.map((p) => [p.id, pathLessons(p.id).map((s) => ({ id: s.id, title: s.title, hours: s.hours, level: s.level }))]));
  return (
    <main>
      <PageHero
        demo={<ProductFrame tone={toolTone("/plan")} label="Stay on track"><MiniPlan /></ProductFrame>}
        size="full"
        shape="calendar"
        theme="career"
        seed="plan"
        icon="map"
        eyebrow="Stay on track"
        title="Your study plan for this week"
        lead="The next lessons on your roadmap, sized to your hours, with a Monday reminder or a short weekly email."
      />
      <div className="mx-auto max-w-page px-4 py-8 md:px-6">
        <PlanStudio paths={paths.map((p) => ({ id: p.id, name: p.name }))} lessons={lessons} planUrl={`${siteUrl()}/plan`} />
      </div>
      <ExploreTools current="/plan" />
    </main>
  );
}
