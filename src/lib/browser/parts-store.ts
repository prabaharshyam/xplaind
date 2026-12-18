// LS-6: which lesson parts the learner marked done, and on which days. Kept on this device only:
// lesson ids, part numbers and dates, no personal data (PV-2).
import { todayInIST } from "@/lib/dates";
import { parseParts, togglePart } from "@/lib/roadmap/parts";
import { read, write } from "./storage";

export const PARTS_KEY = "xplaind.parts.v1";

export const rawParts = (): string | null => read(PARTS_KEY);

export function markPart(stopId: string, index: number, of: number): void {
  write(PARTS_KEY, JSON.stringify(togglePart(parseParts(rawParts()), stopId, index, of, todayInIST())));
}
