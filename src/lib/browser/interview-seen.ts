// VI-34: the interview questions this device has been asked (see lib/interview/seen).
import { parseSeen, SEEN_KEY, type SeenQuestions } from "@/lib/interview/seen";
import { read, write } from "./storage";

export const deviceSeen = (): SeenQuestions => parseSeen(read(SEEN_KEY));
export const saveSeen = (seen: SeenQuestions): void => write(SEEN_KEY, JSON.stringify(seen));
