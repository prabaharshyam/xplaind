import { describe, expect, it } from "vitest";
import { todayInIST } from "@/lib/dates";
import { getPaths } from "./index";
import { getJobs, jobLinks } from "./jobs";

describe("AI jobs and salaries (JB-1, JB-2)", () => {
  const jobs = getJobs();

  it("covers every role roadmap, and only real ones", () => {
    const paths = getPaths().map((p) => p.id).sort();
    expect(jobs.roles.map((r) => r.path).sort()).toEqual(paths);
  });

  it("has a checked date that is not in the future, and bands that rise with experience", () => {
    expect(jobs.checked <= todayInIST()).toBe(true);
    for (const r of jobs.roles) {
      expect((r.checked ?? jobs.checked) <= todayInIST(), r.path).toBe(true);
      for (let i = 1; i < r.bands.length; i++) expect(r.bands[i].min, r.path).toBeGreaterThanOrEqual(r.bands[i - 1].min);
      expect(r.bands.at(-1)!.max, r.path).toBeLessThan(200); // lakh a year: a sanity bound against typos
    }
  });

  it("dates and sources every market figure (JB-4)", () => {
    expect(jobs.market.checked <= todayInIST()).toBe(true);
    for (const m of jobs.market.stats) expect(m.url.startsWith("https://"), m.label).toBe(true);
  });

  it("links to live openings on the job sites each region uses (JB-2, GL-1)", () => {
    expect(jobLinks("AI Product Manager", "in")).toEqual([
      { name: "Naukri", href: "https://www.naukri.com/ai-product-manager-jobs" },
      { name: "LinkedIn", href: "https://www.linkedin.com/jobs/search/?keywords=AI%20Product%20Manager&location=India" },
    ]);
    expect(jobLinks("AI Engineer", "us")).toEqual([
      { name: "Indeed", href: "https://www.indeed.com/jobs?q=AI%20Engineer" },
      { name: "LinkedIn", href: "https://www.linkedin.com/jobs/search/?keywords=AI%20Engineer&location=United%20States" },
    ]);
    expect(jobLinks("AI Engineer", "uk")[0].href).toBe("https://uk.indeed.com/jobs?q=AI%20Engineer");
  });

  it("has US and UK bands that rise with experience, dated and sourced (GL-1)", () => {
    expect(jobs.global.checked <= todayInIST()).toBe(true);
    for (const r of jobs.roles) {
      for (const bands of [r.us, r.uk]) {
        if (!bands) continue;
        expect(bands.map((b) => b.years), r.path).toEqual(r.bands.map((b) => b.years));
        for (let i = 1; i < bands.length; i++) expect(bands[i].min, r.path).toBeGreaterThanOrEqual(bands[i - 1].min);
        expect(bands.at(-1)!.max, r.path).toBeLessThan(400); // thousand a year: a sanity bound against typos
      }
    }
    expect(jobs.roles.filter((r) => r.us).length).toBeGreaterThanOrEqual(8);
    // SA-6: the readable UK source gives one figure for an AI architect, not a band by experience, so none is shown.
    expect(jobs.roles.filter((r) => !r.uk).map((r) => r.path)).toEqual(["ai-system-architect"]);
  });
});
