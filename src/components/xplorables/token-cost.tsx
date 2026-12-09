"use client";
// XP-1: monthly bill = requests × (input tokens × input price + output tokens × output price), in rupees.
import { useId, useState } from "react";
import { Bar, Lab, Readout, Slider, Toggle, inr } from "./kit";

/** Added to every request's input when the long system prompt is on. */
export const LONG_PROMPT = 2000;

export function monthlyCost(o: { perDay: number; inTokens: number; outTokens: number; days: number; inPrice: number; outPrice: number; rate: number }) {
  const requests = o.perDay * o.days;
  const input = ((requests * o.inTokens) / 1e6) * o.inPrice * o.rate;
  const output = ((requests * o.outTokens) / 1e6) * o.outPrice * o.rate;
  const total = input + output;
  return { requests, input, output, total, perRequest: requests ? total / requests : 0 };
}

function NumberField({ label, value, onChange, step }: { label: string; value: string; onChange: (v: string) => void; step: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={0}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 h-11 w-full rounded-2xl border border-zinc-300 bg-white px-3 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-700 dark:bg-zinc-900"
      />
    </div>
  );
}

const num = (s: string) => Math.max(0, Number(s) || 0);
const paise = (n: number) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: n < 1 ? 3 : 2 })}`;

export default function TokenCost() {
  const [perDay, setPerDay] = useState(1000);
  const [inTokens, setInTokens] = useState(1500);
  const [outTokens, setOutTokens] = useState(300);
  const [days, setDays] = useState(30);
  const [inPrice, setInPrice] = useState("2");
  const [outPrice, setOutPrice] = useState("10");
  const [rate, setRate] = useState("94");
  const [longPrompt, setLongPrompt] = useState(false);

  const base = { perDay, outTokens, days, inPrice: num(inPrice), outPrice: num(outPrice), rate: num(rate) };
  const cost = monthlyCost({ ...base, inTokens: inTokens + (longPrompt ? LONG_PROMPT : 0) });
  const without = monthlyCost({ ...base, inTokens });
  const ratio = base.inPrice ? base.outPrice / base.inPrice : 0;

  return (
    <Lab
      controls={
        <>
          <Slider label="Requests per day" value={perDay} min={100} max={50000} step={100} onChange={setPerDay} format={(v) => v.toLocaleString("en-IN")} />
          <Slider label="Input tokens per request" value={inTokens} min={100} max={8000} step={100} onChange={setInTokens} format={(v) => v.toLocaleString("en-IN")} hint="Your question, instructions and any documents sent along." />
          <Slider label="Output tokens per request" value={outTokens} min={50} max={4000} step={50} onChange={setOutTokens} format={(v) => v.toLocaleString("en-IN")} hint="The answer the model writes." />
          <Slider label="Days per month" value={days} min={1} max={31} onChange={setDays} />
          <Toggle label="Long system prompt" note={`+${LONG_PROMPT.toLocaleString("en-IN")} input tokens on every request`} checked={longPrompt} onChange={setLongPrompt} />
          <fieldset className="flex flex-col gap-3">
            <legend className="text-sm font-medium">Prices (US$ per million tokens)</legend>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              Filled in with Claude Sonnet 5.5&apos;s list price. Prices as of 4 December 2026; check the provider&apos;s page. Type your own model&apos;s price to compare.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <NumberField label="Input" value={inPrice} onChange={setInPrice} step="0.01" />
              <NumberField label="Output" value={outPrice} onChange={setOutPrice} step="0.01" />
            </div>
            <NumberField label="Rupees per US$ (4 December 2026)" value={rate} onChange={setRate} step="0.5" />
          </fieldset>
        </>
      }
    >
      <div className="grid gap-2 sm:grid-cols-2">
        <Readout label="Monthly bill" value={inr(cost.total)} note={`${cost.requests.toLocaleString("en-IN")} requests a month`} />
        <Readout label="Cost per request" value={paise(cost.perRequest)} />
      </div>
      {longPrompt && (
        <div className="mt-2">
          <Readout label="The long system prompt adds" value={`${inr(cost.total - without.total)} a month`} tone="warn" note={`Without it: ${inr(without.total)}. It is sent, and paid for, with every request.`} />
        </div>
      )}
      <div className="mt-6 flex flex-col gap-2">
        <p className="text-sm font-medium">Where the money goes</p>
        <Bar label="Input tokens" share={cost.total ? cost.input / cost.total : 0} value={inr(cost.input)} />
        <Bar label="Output tokens" share={cost.total ? cost.output / cost.total : 0} value={inr(cost.output)} highlight />
      </div>
      <p className="mt-5 text-sm leading-6">
        {ratio > 1
          ? `Here each output token costs ${ratio.toLocaleString("en-IN", { maximumFractionDigits: 1 })} times an input token, so short answers save more than short questions.`
          : "Output tokens usually cost more than input tokens; check your model's price page."}
      </p>
      <p className="mt-3 text-xs text-zinc-600 dark:text-zinc-400">
        Based on the prices you entered (by default, list prices as of 4 December 2026 at ₹94 to the dollar). Taxes and discounts such as caching or batch pricing are left out.
      </p>
    </Lab>
  );
}
