// VI-8: one interviewer line in its natural voice, streamed from Sarvam AI as it is made (the first sound
// arrives in about half a second). The line must carry our signature, so only lines our server wrote for a
// Pro interview can be voiced. SC-8: each line may be played a limited number of times (each play is paid for).
import { connection } from "next/server";
import { problem, rateLimit } from "@/lib/account/http";
import { streamSpeech, tokenKey, ttsSettings, verifyLine } from "@/lib/ai/tts";
import { serviceClient } from "@/lib/supabase/server";

export const maxDuration = 30;

export async function GET(request: Request) {
  await connection(); // every request is different: never prerendered at build time
  const settings = ttsSettings();
  // Voice off or Sarvam down: the browser's audio fails and it reads the line with its own voice.
  if (!settings) return problem(503, "The interviewer's voice is off.");
  const token = new URL(request.url).searchParams.get("t") ?? "";
  const text = token.length <= 2_000 ? verifyLine(token, settings.apiKey) : null;
  if (!text) return problem(403, "That line has expired. Start the interview again.");
  const admin = serviceClient();
  const limited = admin && (await rateLimit(admin, `say:${tokenKey(token)}`, 3600, 40));
  if (limited) return limited;
  const voice = await streamSpeech(text, settings);
  if (!voice?.body) return problem(503, "The interviewer's voice is not available right now.");
  return new Response(voice.body, {
    headers: { "Content-Type": "audio/mpeg", "Cache-Control": "private, max-age=2700", "X-Content-Type-Options": "nosniff" },
  });
}
