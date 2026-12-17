"use client";

import { needAccount } from "@/lib/browser/account-sync";
import { secondaryButtonSm } from "@/components/ui";

/** LB-2: opens the authors' copy for signed-in learners; signed out, it opens the sign-up prompt instead. */
export function DownloadLink({ url, title, kind }: { url: string; title: string; kind: "paper" | "book" }) {
  const pdf = /\.pdf$|arxiv\.org\/pdf\//.test(url);
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener"
      onClick={(e) => {
        if (!needAccount("library")) e.preventDefault();
      }}
      // UX-33: 63 solid buttons in a row were too loud; one quiet button per paper.
      className={secondaryButtonSm}
    >
      {pdf ? "Download PDF" : kind === "book" ? "Read free online" : "Open"}
      <span className="sr-only">: {title} (opens in a new tab)</span>
    </a>
  );
}
