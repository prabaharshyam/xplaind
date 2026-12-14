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
