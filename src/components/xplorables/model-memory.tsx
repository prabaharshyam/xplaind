"use client";
// XP-1: weights memory = parameters × bytes per parameter, plus a rough allowance for working memory.
import { useState } from "react";
import { Choice, Lab, Readout } from "./kit";

const SIZES = [1, 3, 8, 13, 34, 70] as const;
const FORMATS = [
  { value: "32", label: "32-bit", bytes: 4 },
  { value: "16", label: "16-bit", bytes: 2 },
  { value: "8", label: "8-bit", bytes: 1 },
  { value: "4", label: "4-bit", bytes: 0.5 },
] as const;
const GPUS = [
  { value: "8", label: "8 GB laptop" },
  { value: "16", label: "16 GB" },
  { value: "24", label: "24 GB" },
  { value: "48", label: "48 GB" },
  { value: "80", label: "80 GB" },
] as const;
/** A rough allowance for the KV cache and other working memory during a short chat. */
const WORKING = 0.2;

export const memoryGb = (billions: number, bytes: number) => billions * bytes;

export default function ModelMemory() {
  const [size, setSize] = useState<string>("8");
  const [fmt, setFmt] = useState<string>("16");
  const [gpu, setGpu] = useState<string>("24");
  const bytes = FORMATS.find((f) => f.value === fmt)!.bytes;
  const weights = memoryGb(Number(size), bytes);
  const total = weights * (1 + WORKING);
  const card = Number(gpu);
  const fits = total <= card;
  const share = Math.min(1, total / card);

  return (
    <Lab
      controls={
        <>
          <Choice label="Model size (billions of weights)" value={size} options={SIZES.map((s) => ({ value: String(s), label: `${s}B` }))} onChange={setSize} />
          <Choice label="Number format" value={fmt} options={FORMATS.map(({ value, label }) => ({ value, label }))} onChange={setFmt} />
          <Choice label="GPU memory" value={gpu} options={GPUS} onChange={setGpu} />
        </>
      }
    >
      <div className="grid gap-2 sm:grid-cols-3">
        <Readout label="Weights" value={`${weights.toLocaleString("en-IN", { maximumFractionDigits: 1 })} GB`} note={`${size} billion × ${bytes} byte${bytes === 1 ? "" : "s"}`} />
        <Readout label="With working memory" value={`${total.toLocaleString("en-IN", { maximumFractionDigits: 1 })} GB`} note="about 20% more, rough" />
        <Readout label={`On a ${card} GB GPU`} value={fits ? "Fits" : "Too big"} tone={fits ? "good" : "warn"} note={fits ? `${Math.round(share * 100)}% full` : `needs ${Math.ceil(total / card)} such GPUs, or a smaller format`} />
      </div>
      <div className="mt-6">
        <p className="text-sm font-medium">GPU memory used</p>
        <div className="mt-2 h-10 overflow-hidden rounded-2xl bg-zinc-200 dark:bg-zinc-800" aria-hidden>
          <div className={`flex h-full transition-[width] duration-300 motion-reduce:transition-none ${fits ? "" : "bg-rose-300/60"}`} style={{ width: `${share * 100}%` }}>
            <span className="h-full bg-brand-800 dark:bg-brand-300" style={{ width: `${(weights / total) * 100}%` }} />
            <span className="h-full flex-1 bg-brand-400 dark:bg-brand-600" />
          </div>
        </div>
        <p className="mt-2 flex flex-wrap gap-4 text-xs text-zinc-600 dark:text-zinc-400">
          <span><span aria-hidden className="mr-1 inline-block size-2.5 rounded-full bg-brand-800 align-middle dark:bg-brand-300" />Weights</span>
          <span><span aria-hidden className="mr-1 inline-block size-2.5 rounded-full bg-brand-400 align-middle dark:bg-brand-600" />Working memory</span>
        </p>
      </div>
      <p className="mt-5 text-sm leading-6">Rule of thumb: billions of weights × bytes per weight = gigabytes. Long chats and many users at once need far more working memory than this short-chat estimate.</p>
    </Lab>
  );
}
