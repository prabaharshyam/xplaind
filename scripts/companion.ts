// OS-3 (2026-12-28, site audit): writes the public companion repository from content/: the roadmaps, the interview
// questions with model answers and rubrics, and the capstone starter kits. Only text that is already open on the site.
// Usage: npm run companion -- <folder>   (the folder is made; it must be empty or not exist)
import fs from "node:fs";
import path from "node:path";
import { acceptanceFor, getPaths, getProjects, roleCapstones } from "../src/lib/content/index";
import { getInterviewViews } from "../src/lib/content/interview";
import { pathView } from "../src/lib/content/paths";
import { interviewTopicLabel, INTERVIEW_TOPIC_IDS } from "../src/lib/interview-topics";
import { CODING_LABEL } from "../src/lib/paths";
import { starterFiles } from "../src/lib/projects/starter";

const SITE = "https://xplaind.app";
const out = path.resolve(process.argv[2] ?? "");
if (!process.argv[2]) throw new Error("Give a folder: npm run companion -- ../xplaind-ai-roadmaps");
if (fs.existsSync(out) && fs.readdirSync(out).length) throw new Error(`${out} is not empty`);
const write = (file: string, text: string) => {
  const f = path.join(out, file);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, text.endsWith("\n") || !text ? text : `${text}\n`);
};

const paths = getPaths();
const questions = getInterviewViews();
const kits = getProjects().filter((p) => acceptanceFor(p.id).length);

for (const p of paths) {
  const v = pathView(p);
  write(
    `roadmaps/${p.id}.md`,
    `# ${p.name} roadmap

${p.description}

**Who it is for:** ${p.who_for}

**Coding:** ${CODING_LABEL[p.coding]}

${v.stages
  .filter((s) => s.lessons.length)
  .map((s, i) => `## ${i + 1}. ${s.title}\n\n${s.summary}\n\n${s.lessons.map((l) => `- [ ] [${l.title}](${SITE}/stop/${l.id}): ${l.outcome}`).join("\n")}`)
  .join("\n\n")}

## Three projects to show an employer

${roleCapstones(p.id).map((c) => `- [${c.title}](../starters/${c.id}): ${c.summary}`).join("\n")}

## Interview questions

[${p.name} questions on Xplaind](${SITE}/interview/for/${p.id})
`,
  );
}

for (const t of INTERVIEW_TOPIC_IDS) {
  const list = questions.filter((q) => q.topic === t);
  if (!list.length) continue;
  write(
    `interview-questions/${t}.md`,
    `# ${interviewTopicLabel(t)}: ${list.length} interview questions

${list
  .map(
    (q) => `## ${q.question}

**Answer to say out loud:** ${q.short_answer}

<details><summary>Deeper answer, follow-ups and rubric</summary>

${q.deeper_answer}

**Follow-ups to expect**

${q.follow_ups.map((f) => `- ${f}`).join("\n")}

**What earns marks**

${q.rubric.map((r) => `- ${r.point}`).join("\n")}

**Common mistakes**

${q.common_mistakes.map((m) => `- ${m}`).join("\n")}

[Practise it out loud](${SITE}/interview/${q.id})

</details>`,
  )
  .join("\n\n")}
`,
  );
}

for (const p of kits) for (const f of starterFiles(p, acceptanceFor(p.id), SITE)) write(`starters/${p.id}/${f.path}`, f.text);

write(
  "README.md",
  `# Xplaind AI roadmaps and interview questions

${paths.length} step-by-step roadmaps into AI jobs, ${questions.length} interview questions with model answers and rubrics, and ${kits.length} project starter kits.

## Roadmaps

${paths.map((p) => `- [${p.name}](roadmaps/${p.id}.md): ${p.tagline}`).join("\n")}

## Interview questions

${INTERVIEW_TOPIC_IDS.flatMap((t) => {
  const n = questions.filter((q) => q.topic === t).length;
  return n ? [`- [${interviewTopicLabel(t)}](interview-questions/${t}.md): ${n}`] : [];
}).join("\n")}

## Starter kits

Copy a folder into a new repository of your own. The code ones run as they are, with a test, an eval, CI and Docker. You write the project.

${kits.map((p) => `- [${p.title}](starters/${p.id})`).join("\n")}

## Where this comes from

This is the open part of [Xplaind](${SITE}), where each step has a lesson and you can practise the questions out loud. Found a mistake? Open an issue.

MIT licence.
`,
);
write(
  "LICENSE",
  `MIT License

Copyright (c) 2026 Xplaind

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
`,
);
console.log(`${out}: ${paths.length} roadmaps, ${questions.length} questions, ${kits.length} starter kits`);
