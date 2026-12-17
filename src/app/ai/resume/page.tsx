import { pageMeta } from "@/lib/seo";
import { ExploreTools } from "@/components/explore-tools";
import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { MiniResume } from "@/components/home/showcase";
import { toolTone } from "@/lib/nav";
import { aiEnabled } from "@/lib/ai/settings";
import { getPaths } from "@/lib/content";
import { ResumeStudio } from "./resume-studio";

export const metadata: Metadata = pageMeta({
  // SE-8: search-led title and description.
  title: ["AI Resume Review for AI & Tech Jobs: Get Shortlisted", "AI Resume Review (ATS Check)"],
  description:
    "AI resume checker for AI and tech jobs: see what recruiters and ATS look for, with rewritten lines and the keywords you are missing.",
  path: "/ai/resume",
});

export default function ResumePage() {
  return (
    <main>
      <PageHero
        demo={<ProductFrame tone={toolTone("/ai/resume")} label="Resume review"><MiniResume /></ProductFrame>}
        shape="resume"
        theme="career"
        seed="resume"
        icon="star"
        eyebrow="AI tools · Resume review"
        title="Get your resume shortlisted for AI jobs"
        lead="Upload your resume and the role you want. Get the fixes a recruiter would ask for, most important first, with lines you can use."
        crumbs={[{ href: "/ai", label: "AI tools" }]}
      />
      <div className="mx-auto max-w-3xl px-4 py-8 md:px-6">
        <ResumeStudio enabled={aiEnabled()} roles={getPaths().map((p) => p.name)} />
        {/* UX-33 (batch 5): while AI is off, show what a review looks like instead of an empty page. */}
        {!aiEnabled() && (
          <section aria-labelledby="resume-preview-h" className="mt-8">
            <h2 id="resume-preview-h" className="text-base font-semibold">
              What a review looks like
            </h2>
            <div className="mt-3 max-w-md">
              <ProductFrame tone={toolTone("/ai/resume")} label="Resume review">
                <MiniResume />
              </ProductFrame>
            </div>
          </section>
        )}
      </div>
      <ExploreTools current="/ai/resume" />
    </main>
  );
}
