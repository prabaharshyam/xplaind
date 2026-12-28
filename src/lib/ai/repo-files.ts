// GR-1 (2026-12-28, site audit): reads a public GitHub repository for the AI repo check. One request for the whole
// repository as a tar.gz from codeload.github.com, so there is no API key and no hourly API limit. Size and time are
// capped, nothing is run and nothing is written to disk. The text is a stranger's: callers pass it on as data (SC-5).
import { gunzipSync } from "node:zlib";

export const MAX_DOWNLOAD = 8_000_000;
export const MAX_UNPACKED = 40_000_000;
const FETCH_MS = 8_000;
const README_CHARS = 6_000;
const FILE_CHARS = 2_500;
const MAX_FILES = 8;

export type RepoFile = { path: string; text: string };
export type RepoFacts = { readme: boolean; tests: boolean; ci: boolean; envCommitted: boolean; files: number };
export type RepoDigest = { readme: string; code: RepoFile[]; facts: RepoFacts };

/** The owner and name from a github.com link, or null. Nothing else in the link is used, so no other host is ever asked. */
export function parseRepoUrl(url: string): { owner: string; repo: string } | null {
  const m = /^https:\/\/(?:www\.)?github\.com\/([A-Za-z0-9](?:[A-Za-z0-9-]{0,38}))\/([A-Za-z0-9._-]{1,100})(?:[/?#].*)?$/.exec(url.trim());
  if (!m) return null;
  const repo = m[2].replace(/\.git$/, "");
  return !repo || repo === "." || repo === ".." ? null : { owner: m[1], repo };
}

/** The regular files in a tar archive, with the archive's top folder taken off each path. */
export function readTar(tar: Buffer): { path: string; body: Buffer }[] {
  const out: { path: string; body: Buffer }[] = [];
  const str = (at: number, len: number) => tar.toString("utf8", at, at + len).replace(/\0[\s\S]*$/, "");
  for (let at = 0; at + 512 <= tar.length; ) {
    const name = str(at, 100);
    if (!name) break;
    const size = parseInt(str(at + 124, 12).trim() || "0", 8);
    if (!Number.isFinite(size) || size < 0) break;
    const type = str(at + 156, 1);
    const prefix = str(at + 345, 155);
    const path = `${prefix ? `${prefix}/` : ""}${name}`.split("/").slice(1).join("/");
    if ((type === "0" || type === "") && path && at + 512 + size <= tar.length) out.push({ path, body: tar.subarray(at + 512, at + 512 + size) });
    at += 512 + Math.ceil(size / 512) * 512;
  }
  return out;
}

const CODE = /\.(py|ipynb|ts|tsx|js|jsx|mjs|go|java|rs|sql|sh|tf|ya?ml|toml)$|(^|\/)(Dockerfile|Makefile)$/i;
const SKIP = /(^|\/)(node_modules|\.venv|venv|dist|build|vendor|__pycache__|\.git|data|datasets?)\/|(^|\/)(package-lock\.json|pnpm-lock\.yaml|poetry\.lock|uv\.lock|yarn\.lock)$|\.min\.js$/i;
const ENV = /(^|\/)\.env(\.(local|prod|production|development|dev))?$/i;
const TEST = /(^|\/)(tests?|__tests__|evals?)\/|(^|\/)test_[^/]+\.py$|[._](test|spec)\.[a-z]+$/i;
const CI = /^\.github\/workflows\/.+\.ya?ml$|^\.gitlab-ci\.yml$/i;

/** What to show the model first: the program itself, then tests and evals, then set-up files; shallow paths before deep. */
function rank(path: string): number {
  const kind = TEST.test(path) ? 1 : /\.(py|ipynb|tsx?|jsx?|mjs|go|java|rs)$/i.test(path) ? 0 : 2;
  return kind * 100 + path.split("/").length;
}

/** A notebook's code and text cells without their outputs. */
function notebookText(raw: string): string {
  try {
    const cells = (JSON.parse(raw) as { cells?: { source?: string | string[] }[] }).cells ?? [];
    return cells.map((c) => (Array.isArray(c.source) ? c.source.join("") : (c.source ?? ""))).join("\n\n");
  } catch {
    return "";
  }
}

/** The parts of a repository worth reading: the README, a few code files and plain facts. Pure. */
export function digest(all: { path: string; body: Buffer }[]): RepoDigest {
  const files = all.filter((f) => !SKIP.test(f.path));
  const readme = files.find((f) => /^readme(\.(md|rst|txt))?$/i.test(f.path));
  const candidates = files.filter((f) => CODE.test(f.path) && !ENV.test(f.path) && f.body.length > 0 && f.body.length < 400_000).sort((a, b) => rank(a.path) - rank(b.path) || b.body.length - a.body.length);
  // At most five program files, so tests and set-up files are always seen when there are any.
  const main = candidates.filter((f) => rank(f.path) < 100).slice(0, 5);
  const rest = candidates.filter((f) => rank(f.path) >= 100).slice(0, MAX_FILES - main.length);
  const text = (f: { path: string; body: Buffer }) => {
    const raw = f.body.toString("utf8");
    return (f.path.endsWith(".ipynb") ? notebookText(raw) : raw).slice(0, FILE_CHARS);
  };
  return {
    readme: readme ? readme.body.toString("utf8").slice(0, README_CHARS) : "",
    code: [...main, ...rest].map((f) => ({ path: f.path, text: text(f) })).filter((f) => f.text.trim()),
    facts: { readme: Boolean(readme), tests: files.some((f) => TEST.test(f.path)), ci: files.some((f) => CI.test(f.path)), envCommitted: all.some((f) => ENV.test(f.path)), files: files.length },
  };
}

export type RepoProblem = "not-found" | "too-big" | "empty" | "unreachable";

export async function fetchRepo({ owner, repo }: { owner: string; repo: string }, get: typeof fetch = fetch): Promise<RepoDigest | RepoProblem> {
  let packed: Buffer;
  try {
    const res = await get(`https://codeload.github.com/${owner}/${repo}/tar.gz/HEAD`, { signal: AbortSignal.timeout(FETCH_MS), redirect: "error", cache: "no-store" });
    if (res.status === 404) return "not-found";
    if (!res.ok || !res.body) return "unreachable";
    const parts: Uint8Array[] = [];
    let size = 0;
    const reader = res.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > MAX_DOWNLOAD) {
        await reader.cancel();
        return "too-big";
      }
      parts.push(value);
    }
    packed = Buffer.concat(parts);
  } catch {
    return "unreachable";
  }
  try {
    const found = digest(readTar(gunzipSync(packed, { maxOutputLength: MAX_UNPACKED })));
    return found.readme || found.code.length ? found : "empty";
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === "ERR_BUFFER_TOO_LARGE" ? "too-big" : "unreachable";
  }
}
