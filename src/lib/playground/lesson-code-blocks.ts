// PG-8: the browser-runnable Python blocks in lesson bodies, as the lesson page sees them. Pure.
import { runsInBrowser } from "./runs-in-browser";
export { codeKey, type CodeKind } from "./lesson-code";

export function lessonCodeBlocks(bodies: string[]): string[] {
  const seen = new Set<string>();
  for (const body of bodies)
    for (const m of body.matchAll(/^```(?:python|py)[^\S\n]*\n([\s\S]*?)^```/gm)) {
      const code = m[1].replace(/\n$/, "");
      if (runsInBrowser(code)) seen.add(code);
    }
  return [...seen];
}
