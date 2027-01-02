// SE-22: the role table inside the "Top AI roles" guide, from the roadmaps and the salary file, so the guide can never
// disagree with /jobs. Pay always carries the day we checked it (RM-6). Order is the roadmaps' own.
import Link from "next/link";
import { getPaths } from "@/lib/content";
import { getJobs } from "@/lib/content/jobs";
import { CODING_LABEL } from "@/lib/paths";
import { formatDay } from "@/lib/roadmap/cost";

export function RoleTable() {
  const jobs = getJobs();
  const rows = getPaths().map((p) => ({ p, pay: jobs.roles.find((r) => r.path === p.id) }));
  return (
    <>
      <table>
        <thead>
          <tr>
            <th>Role</th>
            <th>What you do</th>
            <th>Coding</th>
            <th>Pay in India</th>
            <th>Base pay in the US</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ p, pay }) => (
            <tr key={p.id}>
              <td>
                <Link href={`/roadmap/${p.id}`}>{p.name}</Link>
              </td>
              <td>{p.tagline}</td>
              <td>{CODING_LABEL[p.coding]}</td>
              <td className="whitespace-nowrap">{pay ? `₹${pay.bands[0].min} to ₹${pay.bands.at(-1)!.max} lakh` : "No figure yet"}</td>
              <td>{pay?.us ? `$${pay.us[0].min},000 to $${pay.us.at(-1)!.max},000` : "No figure yet"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Pay is a typical year, from the lowest experience band we have to six or more years. India was checked on {formatDay(jobs.checked)} and the US on {formatDay(jobs.global.checked)}. The sources are on our{" "}
        <Link href="/jobs">jobs and salaries page</Link>. These are guides, not offers.
      </p>
    </>
  );
}
