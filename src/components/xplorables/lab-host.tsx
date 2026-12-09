"use client";
// XP-1: loads one Xplorable's code only on its own page, so the hub and lessons stay light.
import dynamic from "next/dynamic";
import type { ComponentType } from "react";

const loading = () => <div className="h-80 animate-pulse rounded-2xl bg-zinc-100 motion-reduce:animate-none dark:bg-zinc-900" aria-hidden />;

/** Every built lab. The catalog test checks that each catalog entry has one. */
export const LABS: Record<string, ComponentType> = {
  temperature: dynamic(() => import("./temperature"), { loading }),
  "model-memory": dynamic(() => import("./model-memory"), { loading }),
};

export function LabHost({ id }: { id: string }) {
  const Lab = LABS[id];
  return Lab ? <Lab /> : null;
}
