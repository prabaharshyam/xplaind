# AI interview quality checks (VS-4, VS-5)

Run both before paid promotion. They need a person; the scripts only prepare the work.

## VS-5: are the reports fair?

1. Run `ANTHROPIC_API_KEY=... npm run eval:reports`. It scores 20 sample answers (a stronger and a weaker one for each of 10 questions, written the way Indian candidates often speak, in `scripts/evals/report-cases.json`) with the same prompt and model as the live interviewer. It also checks that each stronger answer scores above its weaker pair. About 20 main-model calls.
2. Open `scripts/evals/out/report-review.html`. For each report, read the answer and the feedback, and mark it Fair, Unfair or Unsure in `report-review.csv`. A report is unfair if it praises something the answer did not say, misses something it did say, or the score is clearly too high or too low for the answer.
3. Target: under 10% unfair (at most 2 of 20). Write the result below. If it is over, the report prompt in `src/lib/ai/voice-interview.ts` needs work before launch.

| Date | Model | Unfair | Pairs out of order | Notes |
|---|---|---|---|---|
| | | | | |

## VS-4: does speech-to-text understand Indian accents?

1. Ask at least 20 people from different regions (for example Tamil Nadu, Kerala, Karnataka, Andhra and Telangana, Maharashtra, Bengal, Punjab, Uttar Pradesh, the North East) to read one of the sample answers above aloud on their phone. Get their consent; do not keep the recordings after the test.
2. Put each recording in one folder as `name.webm` (or .mp3, .m4a, .wav, .ogg) with `name.txt` holding exactly what they read.
3. Run `SARVAM_API_KEY=... npm run test:accent -- <folder>`. It sends each recording to Sarvam speech-to-text, the same model the interviewer uses, and prints the word error rate per person and overall.
4. Write the result below. If any region is much worse than the rest, the typed-answer fallback (Type on the call screen) is the safety net; say so on the setup screen for that case.

| Date | Recordings | Regions | Overall word error rate | Worst region | Notes |
|---|---|---|---|---|---|
| | | | | | |
