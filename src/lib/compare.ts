// CP-3: our side of a comparison, with the counts and prices filled in from product-facts, so it never goes stale.
import { passLine, productFacts } from "@/lib/product-facts";

export function fillFacts(text: string): string {
  const c = productFacts().counts;
  const values: Record<string, string | number> = { lessons: c.lessons, roles: c.roles, questions: c.questions, projects: c.projects, pass: passLine() };
  return text.replace(/\{(\w+)\}/g, (all, key: string) => String(values[key] ?? all));
}
