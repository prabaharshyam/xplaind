"use client";
// XP-1: loads one Xplorable's code only on its own page, so the hub and lessons stay light.
import dynamic from "next/dynamic";
import type { ComponentType } from "react";

const loading = () => <div className="h-80 animate-pulse rounded-2xl bg-zinc-100 motion-reduce:animate-none dark:bg-zinc-900" aria-hidden />;

/** Every built lab. The catalog test checks that each catalog entry has one. */
export const LABS: Record<string, ComponentType> = {
  tokens: dynamic(() => import("./tokens"), { loading }),
  "context-window": dynamic(() => import("./context-window"), { loading }),
  temperature: dynamic(() => import("./temperature"), { loading }),
  "prompt-builder": dynamic(() => import("./prompt-builder"), { loading }),
  "embeddings-map": dynamic(() => import("./embeddings-map"), { loading }),
  similarity: dynamic(() => import("./similarity"), { loading }),
  chunking: dynamic(() => import("./chunking"), { loading }),
  retrieval: dynamic(() => import("./retrieval"), { loading }),
  "agent-loop": dynamic(() => import("./agent-loop"), { loading }),
  "tool-call": dynamic(() => import("./tool-call"), { loading }),
  "prompt-injection": dynamic(() => import("./prompt-injection"), { loading }),
  fairness: dynamic(() => import("./fairness"), { loading }),
  "eval-threshold": dynamic(() => import("./eval-threshold"), { loading }),
  neuron: dynamic(() => import("./neuron"), { loading }),
  "gradient-descent": dynamic(() => import("./gradient-descent"), { loading }),
  overfitting: dynamic(() => import("./overfitting"), { loading }),
  "big-o": dynamic(() => import("./big-o"), { loading }),
  "model-memory": dynamic(() => import("./model-memory"), { loading }),
  "token-cost": dynamic(() => import("./token-cost"), { loading }),
  caching: dynamic(() => import("./caching"), { loading }),
  latency: dynamic(() => import("./latency"), { loading }),
  batching: dynamic(() => import("./batching"), { loading }),
};

export function LabHost({ id }: { id: string }) {
  const Lab = LABS[id];
  return Lab ? <Lab /> : null;
}
