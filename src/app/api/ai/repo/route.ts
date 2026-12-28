// GR-1: the AI check of a guided project's public GitHub repository. It is counted with the other write-up feedback
// (kind "practice": two tries on a free account, 10 a day with Pro), so it adds no new allowance. The code is not stored;
// the score, the link and the date are, in project_reviews, for the learner's own profile.
import { json, problem, requireSession } from "@/lib/account/http";
import { fetchRepo, parseRepoUrl, type RepoProblem } from "@/lib/ai/repo-files";
import { cleanRepoReview, PASS_SCORE, repoReviewPrompt, RepoReviewRequest } from "@/lib/ai/repo-review";
import { routeDeadline } from "@/lib/ai/budget";
import { body } from "@/lib/ai/route";
import { runAi } from "@/lib/ai/run";
import { rateLimit } from "@/lib/account/http";
import { acceptanceFor, getProject } from "@/lib/content";

export const maxDuration = 60;

const SAY: Record<RepoProblem, string> = {
  "not-found": "We could not open that repository. Check the link, and make sure the repository is public.",
  "too-big": "That repository is too big to read. Move data files and models out of it, then try again.",
  empty: "We found no README or code in that repository. Push your work, then try again.",
  unreachable: "GitHub did not answer. Try again in a minute.",
};

export async function POST(request: Request) {
  const deadline = routeDeadline(maxDuration); // CO-6
  const req = await body(request, RepoReviewRequest, 2_000);
  if (req instanceof Response) return req;
  const project = getProject(req.projectId);
  const repo = parseRepoUrl(req.url);
  if (!project) return problem(400, "Unknown project.");
  if (!repo) return problem(400, "Paste a GitHub repository link, such as https://github.com/you/project.");
  const session = await requireSession();
  if (session instanceof Response) return session;
  // The download comes before the AI limits, so it has its own limit.
  const limited = await rateLimit(session.admin, `repo-check:${session.user.id}`, 600, 10);
  if (limited) return limited;
  const found = await fetchRepo(repo);
  if (typeof found === "string") return problem(found === "unreachable" ? 502 : 400, SAY[found]);

  const out = await runAi({ deadline, kind: "practice", model: "fast", ...repoReviewPrompt(project, acceptanceFor(project.id), found), maxTokens: 2500, effort: "low" });
  if (out instanceof Response) return out;
  const review = cleanRepoReview(out.data, project, found);
  const { error } = await session.admin.from("project_reviews").insert({
    user_id: session.user.id,
    project_id: project.id,
    score: review.score,
    passed: review.score >= PASS_SCORE,
    repo_url: `https://github.com/${repo.owner}/${repo.repo}`,
  });
  if (error) console.error(`project_reviews insert failed: ${error.message}`);
  return json({ review });
}
