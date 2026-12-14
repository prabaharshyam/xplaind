import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { GlossaryBody } from "../../glossary/glossary-body";

// LY-5: the same list as /glossary, so search engines are pointed there.
export const metadata: Metadata = pageMeta({
  title: ["AI Glossary: AI Terms Explained in Simple English", "AI Glossary"],
  description: "AI terms explained in simple English, from tokens, embeddings and RAG to agents, fine-tuning and MLOps, each linked to the lesson that teaches it.",
  path: "/glossary",
});

export default function LibraryGlossaryPage() {
  return (
    <div className="max-w-3xl">
      <GlossaryBody />
    </div>
  );
}
