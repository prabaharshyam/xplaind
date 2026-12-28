// Small text helpers for question stems and topic tags. Pure.

const ACRONYMS: Record<string, string> = {
  ai: "AI",
  llm: "LLM",
  llms: "LLMs",
  api: "API",
  apis: "APIs",
  rag: "RAG",
  git: "Git",
  json: "JSON",
  sql: "SQL",
  http: "HTTP",
  csv: "CSV",
  mcp: "MCP",
};

/** "python-data-structures" -> "Python data structures"; "llm-basics" -> "LLM basics". */
export function tagLabel(tag: string): string {
  const words = tag.split("-").map((w) => ACRONYMS[w] ?? w);
  const label = words.join(" ");
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/**
 * A question stem is plain text, optionally followed by a blank line and a block of
 * code. Splits them so the code can be shown in a monospace block.
 */
export function splitStem(stem: string): { text: string; code?: string } {
  const at = stem.indexOf("\n\n");
  if (at === -1) return { text: stem.trim() };
  return { text: stem.slice(0, at).trim(), code: stem.slice(at + 2).trimEnd() };
}

/**
 * A lesson's hours in words. They cover the lesson, its course or video and the practice (PRD: a stop takes 1 to 6 hours),
 * so every page says so, and the lesson page's own "about 25 minutes" to read does not contradict them.
 */
export const studyTime = (hours: number): string => `about ${hours} ${hours === 1 ? "hour" : "hours"} with practice`;

/** BC-1: how long a text takes to say at an unhurried interview pace (about 140 words a minute), to the nearest 5 seconds. */
export const spokenSeconds = (text: string): number => Math.max(5, Math.round(((text.trim().split(/\s+/).length / 140) * 60) / 5) * 5);
