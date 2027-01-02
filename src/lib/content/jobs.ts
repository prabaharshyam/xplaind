// JB-1, GL-1: AI jobs and salaries in India, the US and the UK, read from content/jobs/salaries.yaml. Node only.
import fs from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { JobsFile } from "./schema";

export function getJobs(root = path.join(/* turbopackIgnore: true */ process.cwd(), "content")): JobsFile {
  return JobsFile.parse(parse(fs.readFileSync(path.join(root, "jobs", "salaries.yaml"), "utf8")));
}

export type JobRegion = "in" | "us" | "uk";
export const JOB_REGIONS: { id: JobRegion; name: string; location: string }[] = [
  { id: "us", name: "United States", location: "United States" },
  { id: "uk", name: "United Kingdom", location: "United Kingdom" },
  { id: "in", name: "India", location: "India" },
];

/**
 * JB-2, GL-1: live openings for the role in one region, on the job sites people there use: Naukri and LinkedIn in
 * India, Indeed and LinkedIn in the US and UK.
 */
export function jobLinks(search: string, region: JobRegion = "in"): { name: string; href: string }[] {
  const slug = search
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const q = encodeURIComponent(search);
  const where = JOB_REGIONS.find((r) => r.id === region)!.location;
  const linkedin = { name: "LinkedIn", href: `https://www.linkedin.com/jobs/search/?keywords=${q}&location=${encodeURIComponent(where)}` };
  if (region === "in") return [{ name: "Naukri", href: `https://www.naukri.com/${slug}-jobs` }, linkedin];
  const indeed = region === "uk" ? "https://uk.indeed.com/jobs" : "https://www.indeed.com/jobs";
  return [{ name: "Indeed", href: `${indeed}?q=${q}` }, linkedin];
}

const checkedOn = (iso: string) => new Date(`${iso}T00:00:00+05:30`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

/**
 * SE-22: what a role pays in one short answer, for its roadmap: the first and last experience band in each country we have
 * a source for, always with the day we checked it (RM-6). Null when the role has no figures.
 */
export function payAnswer(pathId: string, jobs = getJobs()): string | null {
  const role = jobs.roles.find((r) => r.path === pathId);
  if (!role) return null;
  type Band = (typeof role.bands)[number];
  const span = (bands: Band[], say: (b: Band) => string) => {
    const [first, last] = [bands[0], bands.at(-1)!];
    return `${say(first)} with ${first.years} of experience and ${say(last)} with ${last.years}`;
  };
  const on = checkedOn(jobs.global.checked);
  return [
    `In India, typical pay is about ${span(role.bands, (b) => `₹${b.min} to ₹${b.max} lakh a year`)} (checked ${checkedOn(role.checked ?? jobs.checked)}).`,
    role.us && `In the US, base pay is about ${span(role.us, (b) => `$${b.min},000 to $${b.max},000`)} (checked ${on}).`,
    role.uk && `In the UK, base pay is about ${span(role.uk, (b) => `£${b.min},000 to £${b.max},000`)} (checked ${on}).`,
    "These are guides, not offers.",
  ]
    .filter(Boolean)
    .join(" ");
}
