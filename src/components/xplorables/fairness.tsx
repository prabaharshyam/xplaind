"use client";
// XP-1: approval rates for city and rural applicants, the selection-rate ratio and the four-fifths warning sign.
import { useState } from "react";
import { Lab, Readout, Slider } from "./kit";

const CITY = 6000;
const RURAL = 4000;

/** Lower selection rate divided by higher; 1 when both are zero. */
export function selectionRatio(a: number, b: number) {
  const hi = Math.max(a, b);
  return hi === 0 ? 1 : Math.min(a, b) / hi;
}
export const flagged = (ratio: number) => ratio < 0.8;

function Dots({ label, rate }: { label: string; rate: number }) {
  const filled = Math.round(rate * 100);
  return (
    <div>
      <p className="text-sm font-medium">{label}</p>
      <div className="mt-2 grid w-full max-w-44 grid-cols-10 gap-1" aria-hidden>
        {Array.from({ length: 100 }, (_, i) => (
          <span key={i} className={`aspect-square rounded-full transition-colors duration-200 motion-reduce:transition-none ${i < filled ? "bg-brand-800 dark:bg-brand-300" : "bg-zinc-300 dark:bg-zinc-700"}`} />
        ))}
      </div>
      <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{filled} in every 100 approved</p>
    </div>
  );
}

export default function Fairness() {
  const [city, setCity] = useState(72);
  const [rural, setRural] = useState(51);
  const [accuracy, setAccuracy] = useState(91);
  const ratio = selectionRatio(city / 100, rural / 100);
  const warn = flagged(ratio);
  const lowName = city < rural ? "City" : "Rural";
  const pct = (v: number) => `${v}%`;

  return (
    <Lab
      controls={
        <>
          <Slider label="City approval rate" value={city} min={0} max={100} onChange={setCity} format={pct} hint={`${CITY.toLocaleString("en-IN")} applicants`} />
          <Slider label="Rural approval rate" value={rural} min={0} max={100} onChange={setRural} format={pct} hint={`${RURAL.toLocaleString("en-IN")} applicants, similar income and repayment records`} />
          <Slider label="Overall accuracy" value={accuracy} min={50} max={99} onChange={setAccuracy} format={pct} hint="Move it: the ratio does not change." />
        </>
      }
    >
      <div className="grid gap-2 sm:grid-cols-3">
        <Readout label="City approvals" value={Math.round((CITY * city) / 100).toLocaleString("en-IN")} note={`of ${CITY.toLocaleString("en-IN")}`} />
        <Readout label="Rural approvals" value={Math.round((RURAL * rural) / 100).toLocaleString("en-IN")} note={`of ${RURAL.toLocaleString("en-IN")}`} />
        <Readout label="Selection-rate ratio" value={ratio.toFixed(2)} note={warn ? "below 0.8: look closer" : "0.8 or above: no flag"} tone={warn ? "warn" : "good"} />
      </div>
      <div className="mt-5 grid grid-cols-2 gap-4">
        <Dots label="City" rate={city / 100} />
        <Dots label="Rural" rate={rural / 100} />
      </div>
      <p className="mt-5 text-sm leading-6" role="status">
        {city === rural
          ? "Both groups are approved at the same rate, so the ratio is 1.00."
          : `${lowName} rate ÷ ${lowName === "City" ? "rural" : "city"} rate = ${Math.min(city, rural)}% ÷ ${Math.max(city, rural)}% = ${ratio.toFixed(2)}. `}
        {city !== rural && (warn ? "That is below four-fifths (0.8), a warning sign to investigate: check the inputs, such as PIN code, that may stand in for location." : "That is at or above four-fifths (0.8), so this check raises no flag. Other checks can still find problems.")}
      </p>
      <p className="mt-3 text-sm leading-6">
        Overall accuracy is {accuracy}%, yet the gap is the same. Accuracy averages everyone together, so it can look high while one group is treated worse.
      </p>
      <p className="mt-3 text-sm leading-6">The four-fifths rule is a rule of thumb from US hiring guidance, not Indian law and not proof of unfairness. It tells you where to look.</p>
      <p className="mt-4 text-xs text-zinc-600 dark:text-zinc-400">The lender and its numbers are made up, from the bias and fairness lesson, to show the idea.</p>
    </Lab>
  );
}
