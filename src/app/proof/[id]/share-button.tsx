"use client";

import { sendFunnel } from "@/components/funnel-ping";
import { primaryButton } from "@/components/ui";

/** SP-7: opens LinkedIn's share box for the proof page and counts the step (no identifier sent). */
export function ShareOnLinkedIn({ url }: { url: string }) {
  return (
    <a
      href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => sendFunnel("proof_share")}
      className={primaryButton}
    >
      Share on LinkedIn
    </a>
  );
}
