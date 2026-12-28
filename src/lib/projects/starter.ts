// CP-2 (2026-12-28, site audit): a starter kit for each flagship capstone: a repository that already runs, with a test,
// an eval, CI and Docker, and the project's own steps and acceptance lines as a checklist. The learner writes the project.
// Pure: built from content, no network.
import type { GuidedProject } from "@/lib/content/schema";

/** Capstones that end in a document, not a program. */
const WRITTEN = new Set(["ai-feature-brief", "ai-product-design-doc", "ai-risk-assessment", "ai-system-design-review"]);
export const isWritten = (id: string): boolean => WRITTEN.has(id);

/**
 * The public template repository, once the owner has published it: "owner/name". Null until then, so the page offers the
 * download and an empty new repository instead of a link that does not open.
 */
export const TEMPLATE_REPO: string | null = null;

/** GitHub's own "new repository" page, filled in. With the template it is one click; without it the repository is empty. */
export function newRepoUrl(p: Pick<GuidedProject, "id" | "title">): string {
  const q = new URLSearchParams({ name: p.id, description: p.title, visibility: "public" });
  if (TEMPLATE_REPO) {
    const [owner, name] = TEMPLATE_REPO.split("/");
    q.set("template_owner", owner);
    q.set("template_name", name);
  }
  return `https://github.com/new?${q}`;
}

const box = (lines: string[]) => lines.map((l) => `- [ ] ${l}`).join("\n");

function checklist(p: GuidedProject, acceptance: string[]): string {
  return `# Checklist: ${p.title}

## Steps

${p.steps.map((s, i) => `- [ ] **${i + 1}. ${s.title}.** ${s.body}\n  - Done when: ${s.done_when}`).join("\n")}

## Production-ready means

${box(acceptance)}

## What to show

${box(p.deliverables)}
`;
}

function readme(p: GuidedProject, siteUrl: string): string {
  const run = isWritten(p.id)
    ? "Read `docs/document.md`."
    : "```bash\npython -m venv .venv\nsource .venv/bin/activate\npip install -r requirements.txt\npython -m app.main \"your first question\"\n```\n\nRun the tests and the eval:\n\n```bash\npytest\npython -m evals.run --min 0.8\n```";
  return `# ${p.title}

> One sentence: who this is for and what it does for them.

## Results

| What I measured | Baseline | Now |
| --- | --- | --- |
| | | |

## ${isWritten(p.id) ? "Read it" : "Run it"}

${run}

## How it works

A short description and one diagram.

## Decisions

- What I chose, what I turned down, and why.

## Limits

- What it gets wrong today, and what I would do next.

---

Built with the [${p.title}](${siteUrl}/projects/${p.id}) capstone on Xplaind. The steps are in \`CHECKLIST.md\`.
`;
}

const interview = (p: GuidedProject) => `# Defend it

Answer these out loud, in about a minute each, before an interviewer asks.

${p.rubric.map((r, i) => `${i + 1}. **${r.criterion}.** How do you know yours is good? A strong answer shows: ${r.strong}`).join("\n")}
${p.rubric.length + 1}. **Failure.** What broke, how did you notice, and what did you change?
${p.rubric.length + 2}. **Next.** With two more weeks, what would you do first, and why?
`;

const document = (p: GuidedProject) => `# ${p.title}

${p.steps.map((s) => `## ${s.title}\n\n<!-- ${s.body} Done when: ${s.done_when} -->\n`).join("\n")}`;

const MAIN = (p: GuidedProject) => `"""${p.title}.

Start here: replace answer() with your own work. Everything around it already runs.
"""

import argparse
import json
import logging
import time

log = logging.getLogger("app")


def answer(question: str) -> dict:
    """Return the answer and where it came from."""
    return {"answer": "Not built yet", "sources": []}


def run(question: str) -> dict:
    """Check the input, time the call and log one line that a dashboard can read."""
    if not question.strip():
        raise ValueError("Ask a question first.")
    start = time.perf_counter()
    result = answer(question)
    log.info(json.dumps({"event": "answer", "ms": round((time.perf_counter() - start) * 1000, 1)}))
    return result


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO, format="%(message)s")
    parser = argparse.ArgumentParser()
    parser.add_argument("question")
    print(json.dumps(run(parser.parse_args().question), indent=2))
`;

const EVAL = `"""Runs every case in cases.jsonl and fails below a score, so CI can stop a change that makes things worse."""

import argparse
import json
from pathlib import Path

from app.main import run


def passed(case: dict) -> bool:
    return case["expect"].lower() in run(case["question"])["answer"].lower()


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--min", type=float, default=0.8)
    limit = parser.parse_args().min
    lines = (Path(__file__).parent / "cases.jsonl").read_text(encoding="utf-8").splitlines()
    cases = [json.loads(line) for line in lines if line.strip()]
    results = [passed(case) for case in cases]
    for case, ok in zip(cases, results):
        print("pass" if ok else "FAIL", case["question"])
    score = sum(results) / len(results)
    print(f"{sum(results)} of {len(results)} passed ({score:.0%})")
    return 0 if score >= limit else 1


if __name__ == "__main__":
    raise SystemExit(main())
`;

const TEST = `import pytest

from app.main import run


def test_answers_have_the_same_shape():
    assert set(run("hello")) == {"answer", "sources"}


def test_an_empty_question_is_refused():
    with pytest.raises(ValueError):
        run("  ")
`;

const CI = `name: ci
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: pip install -r requirements.txt
      - run: python -m pytest
      # Raise this limit as your project gets better. It must never go down.
      - run: python -m evals.run --min 0.5
`;

export function starterFiles(p: GuidedProject, acceptance: string[], siteUrl: string): { path: string; text: string }[] {
  const shared = [
    { path: "README.md", text: readme(p, siteUrl) },
    { path: "CHECKLIST.md", text: checklist(p, acceptance) },
    { path: "INTERVIEW.md", text: interview(p) },
  ];
  if (isWritten(p.id)) return [...shared, { path: "docs/document.md", text: document(p) }];
  return [
    ...shared,
    { path: "app/__init__.py", text: "" },
    { path: "app/main.py", text: MAIN(p) },
    { path: "evals/__init__.py", text: "" },
    { path: "evals/run.py", text: EVAL },
    { path: "evals/cases.jsonl", text: '{"question": "What does this do?", "expect": "not built yet"}\n{"question": "Replace these with your own cases", "expect": "not built yet"}\n' },
    { path: "tests/test_main.py", text: TEST },
    { path: "requirements.txt", text: "pytest>=8\n" },
    { path: "pyproject.toml", text: '[tool.pytest.ini_options]\npythonpath = ["."]\n' },
    { path: ".env.example", text: "# Copy to .env and fill in. Never commit .env.\nMODEL_API_KEY=\n" },
    { path: ".gitignore", text: ".env\n.venv/\n__pycache__/\n.pytest_cache/\ndata/\n" },
    { path: "Dockerfile", text: 'FROM python:3.12-slim\nWORKDIR /srv\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nENTRYPOINT ["python", "-m", "app.main"]\n' },
    { path: ".github/workflows/ci.yml", text: CI },
  ];
}
