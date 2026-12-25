# Explainer videos: the teaching checklist (VID-1)

Written 25 Dec 2026, on the owner's request for videos "that match the standards of top universities and the top 1% of the AI instructors". Use it on every script from batch 1 of the expert lessons on. The script rules in docs/HANDOVER.md (section 8, VID-1) still apply.

## What sets the best teaching apart

| What they do | Where it comes from | What our 238 scripts did |
| --- | --- | --- |
| Short, focused videos | [Guo, Kim and Rubin, 2014](https://pg.ucsd.edu/publications/edX-MOOC-video-production-and-engagement_LAS-2014.txt): 6.9 million edX sessions; shorter videos are much more engaging, and drawn explanations hold people better than slides | Good already: 4 minutes on average |
| Words are spoken while the matching picture appears, and everything else is left out | [Mayer's principles](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf): median effects of 1.31 for showing it as it is said and 0.86 for cutting extras | Good already: word-cued beats |
| The learner has to do something: predict, choose, recall | Same source, generative activity: 0.71 | Weak: by a keyword count, about 1 script in 7 asks for a guess |
| Start from the wrong idea people hold, then break it | [Muller's physics video studies](https://openjournals.library.sydney.edu.au/IISME/article/view/6345), over a thousand students: showing the misconception helps people get past it | Mixed: about half touch one |
| A concrete case before the general rule, and a small story with a pay-off | [Grant Sanderson's advice](https://www.antoinebuteau.com/lessons-from-grant-sanderson/) | Mixed: examples often change from part to part |
| Build it from the ground up, in numbers and code that run | [Karpathy's Zero to Hero](https://karpathy.ai/zero-to-hero.html): "from scratch, in code" | Good for code; no way to draw real data |

The keyword counts are rough, and are ours. The rest is each source's own claim, read on 25 Dec 2026 (the edX paper and Sanderson's advice from the linked summaries).

## The checklist

**The idea**
1. One question runs through the whole video. It is asked in part 1 as a decision the viewer has to make, and answered in the last part.
2. The viewer commits to an answer before the reveal ("Would you ship it? Make up your mind now").
3. One worked case from start to end, taken from the lesson, not a new example in each part.
4. The most common wrong idea is said out loud, looks reasonable, and is then broken by something the viewer can see.
5. Something an experienced practitioner would nod at: a limit, a trap or a caution that beginner videos leave out.

**The picture**
6. A quantity is drawn so it can be counted or compared: `dots` for cases, `plot` for a distribution or a curve, `bar` for shares. A number is never only a word on a card when it can be a picture.
7. Every picture shows real data: the lesson's figures, a cited source, or code we ran with a fixed seed. Simulated data is called simulated, in the voice and on the screen.
8. The formula comes after the case it explains, and its symbols are used with the case's own numbers.
9. The stage changes at least every 7 seconds, and never shows a line the voice has not reached.

**The words**
10. 550 to 640 words in 9 parts; sentences a person would say; numbers written as words in `say`.
11. For a global audience: no country-specific names, money or law unless the lesson is about them. "Short lessons", level names in words, "AI mock interview", no "prove it" wording.
12. The last part answers the opening question, recaps 4 or 5 points as things to do, and gives one small task for the viewer's own work.

**The checks**
13. Every figure traced to the lesson, a source or the batch's numbers script; mistakes in the lesson are reported, not repeated.
14. `python3 scripts/video-layout.py <id> --sheet <folder>` is clean or each line is explained, and the sheet has been looked at.
15. `npm run content:validate` passes. Then stills after voicing, before rendering.

**Learnt while making them**
16. The last sentence of a part has six words or more: the narrator skips very short endings ("Will that number move?" was skipped five times).
17. Leave at least 1.2 grid units between two things joined by an arrow, or the arrow can't be seen.
18. A `scale` band is drawn as the answer: start it empty (`band: [0, 0]`) and fill it when the voice gives the number.
