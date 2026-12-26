# Voice, check, render and upload a batch (VID-1)

For a session on the "xplaind" environment (or one that already reaches api.openai.com, assets-v2.lottiefiles.com and blob.vercel-storage.com). Never read, print or paste a key: the network adds the real ones. This file stands alone; read CLAUDE.md and the VID-1 notes in docs/HANDOVER.md as well.

**Batch 1:** branch `claude/project-thread-b64h53`, ids `eval-statistics judge-calibration eval-set-design online-experiments`. The owner approved all 182 on 24 Dec, on an estimate of about US$16 for the voices; batch 1 should be about US$0.35.

**Later batches:** the same steps with that batch's ids; "Where each batch stands" in plan.md says which are ready. What to look at in the stills is listed for each batch at the end of this file.

```bash
git fetch origin claude/project-thread-b64h53 && git checkout claude/project-thread-b64h53 && git pull
IDS="eval-statistics judge-calibration eval-set-design online-experiments"
export NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt OPENAI_API_KEY=proxy-injected BLOB_READ_WRITE_TOKEN=proxy-injected
npm ci && (cd video && npm ci)                     # the project's own packages
npm run content:validate                           # must say OK
npm run lint && npm run typecheck && npm test      # not run yet on this branch: schema.ts and video/src changed
python3 scripts/video-lottie.py                    # the character animations
npm run video:voice -- $IDS                        # paid: a clip per part, plus word timings
```

If a part "keeps skipping its ending", reword its last sentence without changing the facts, fix any beat that used those words, and run the voice step again: finished parts are kept.

**Stills, before any render.** This batch adds two kinds of drawing (`dots` and `plot`) that have never been through Remotion, so look at them first. For each part take one still late in the part, when most of the screen is filled. This prints a frame for each part:

```bash
for id in $IDS; do node -e '
const d=require("./video/public/explainers/"+process.argv[1]+".json");let f=90;
d.scenes.forEach((s,i)=>{const n=Math.ceil((s.seconds+0.5)*30);console.log(process.argv[1],i+1,f+n-20);f+=n})' $id; done > /tmp/frames.txt
cd video && while read id part frame; do REMOTION_CHROME=/opt/pw-browsers/chromium_headless_shell npx remotion still Explainer out/stills/$id-$part.png --props="{\"id\":\"$id\",\"variant\":\"platform\"}" --frame=$frame --scale=0.5 </dev/null; done < /tmp/frames.txt; cd ..
```

Look at every still beside the layout sheets (`python3 scripts/video-layout.py $IDS --sheet /tmp/sheets`). Check for: text over text, anything cut off or under the captions, a chart whose labels touch something, and these in particular.

- eval-statistics part 3 (the ±11, ±5.5 and ±2.8 labels sit just above their bars), part 5 (the outer bars turn amber on "Add up both tails").
- eval-set-design part 3 (the climbing line, with "true: 71%" to its right).
- online-experiments part 1 (the lead falls to the dashed "no difference" line), part 2 (the last bar turns red).
- One frame at 60 of any video: the title card must read "explainer · expert".

A layout fix is a YAML edit and costs nothing; run `npm run video:voice` again to rebuild the timing file (it re-voices only changed narration).

**Render, then upload.**

```bash
cd video && for id in $IDS; do REMOTION_CHROME=/opt/pw-browsers/chromium_headless_shell npx remotion render Explainer out/$id-platform.mp4 --props="{\"id\":\"$id\",\"variant\":\"platform\"}" </dev/null; done; cd ..
python3 scripts/video-delivery.py                  # only after every render has finished
npx tsx scripts/video-upload.ts $IDS               # uploads, and writes each script's video block
npm run content:validate
```

Watch each video once at normal speed, sound on, before saying it is ready: the voice reads every number correctly, each picture arrives on its word, and nothing sits still for long.

**Then publish.** Commit the `video` blocks (message starts `VID-1:`). The owner asked on 24 Dec for finished batches to go live without waiting for him, so open one pull request for what is finished, about one merge a day to save builds, and merge it once every check passes, with the PRD row, the docs/decisions.md note and docs/HANDOVER.md brought up to date in it.

## Stills to look at, by batch

**Batch 2.** Ids: `retrieval-scoring-internals embedding-models-in-depth rerankers-in-depth index-freshness-and-versioning retrieval-evaluation-in-depth llm-inference-performance quantisation-in-depth serving-capacity-planning self-hosting-economics`

- Bars marked `format: decimal` with a `max` now print value x max to two places (retrieval-evaluation-in-depth part 6 must read 0.95 and 0.68, serving-capacity-planning part 8 must read 0.41, 0.75 and 1.82).
- Value labels that sit just above chart bars: retrieval-evaluation-in-depth part 5, llm-inference-performance part 7, rerankers-in-depth part 3.
- Line charts with two lines and names at their right end: retrieval-scoring-internals part 5, self-hosting-economics parts 4 and 5.
- serving-capacity-planning part 2 (240 dots) and part 3 (five blocks of 48): the dots should be countable, not a solid block.
- The quantisation-in-depth number rows (parts 2 to 4) must line up column by column.

**Corrected in the lessons on 25 Dec, on the owner's word; kept here as the reason.** Two lessons needed a small correction beside their videos. **serving-capacity-planning** says 22 GPUs all day average 30% use and cost about $1.38 a million tokens; from its own figures (240 requests in flight on 22 x 48 places) it is 23% and $1.82, which is what the video says. **self-hosting-economics** says break-even is at about half the volume; with whole GPUs the API is cheaper again between about 75% and 81% of today's volume, which the video shows.

**Batch 3.** Ids: `preference-tuning fine-tuning-data-quality distillation-in-depth reasoning-model-training attention-mechanics transformer-block-in-depth tokenisation-in-depth long-context-in-depth`

- Two charts laid over each other on purpose, one line each: preference-tuning part 8 and long-context-in-depth part 4. Their baselines and end labels must not clash.
- Tall code blocks close to the title: fine-tuning-data-quality part 3, attention-mechanics part 4, tokenisation-in-depth part 4.
- attention-mechanics part 6: the two turned arrows and the angle between them on a small plane.
- long-context-in-depth part 5: the two rulers, and the "never seen" label under the empty part of the first.
- Letters are written apart in the narration so they are read as letters: R L H F, D P O, G R P O, K V, A P I, e s t.

**Corrected in the lessons on 25 Dec, on the owner's word; kept here as the reason.** Three lessons needed a small correction beside their videos. **distillation-in-depth** leaves out the student's cost on the 10% it passes on: it reads every email to know its own confidence, so the bill is $5,400 a month, not $5,220. **reasoning-model-training** counts 7 more errors caught per 100 invoices, but its test measured 7 more per 100 *errors*; the saving of $28,000 holds only if every invoice has an error, and the reasoning model pays for itself above about 11% of invoices, which is what the video says. **fine-tuning-data-quality** ends at "about 30,000 examples" after adding 15% general data; its own steps give about 30,000 chats before that is added, and about 35,000 with it.

## When the OpenAI credit runs out: the free voice (24 Dec 2026)

Owner, 24 Dec: if the OpenAI voice credit runs out, "use 'the best' option in any free version and note it", so the voice can be swapped once credit is bought. The free narrator is **Kokoro-82M** (Apache-2.0, `hexgrad/Kokoro-82M`), voice `af_heart`, a warm female voice close to Marin; word timings come from **faster-whisper** (MIT) with Whisper `small.en` (MIT). Both run on the session's CPU; nothing is paid. Set it up once per session (Python 3.12, because Kokoro's text front end needs spaCy wheels):

```bash
uv venv -p 3.12 /tmp/tts && VIRTUAL_ENV=/tmp/tts uv pip install --index-url https://download.pytorch.org/whl/cpu --index-strategy unsafe-best-match --extra-index-url https://pypi.org/simple "torch==2.7.1+cpu" kokoro soundfile faster-whisper "en_core_web_sm @ https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl"
apt-get install -y espeak-ng
VOICE_ENGINE=kokoro FREE_VOICE_PYTHON=/tmp/tts/bin/python npm run video:voice -- <ids>
```

A lesson switched to the free voice is re-voiced whole (the clip stamp names the engine), so no video mixes two narrators; the shared YouTube end-card clip stays in Marin's voice. Mark every free-voiced lesson in progress.md. To swap a lesson back to Marin later, run video:voice without VOICE_ENGINE, render and upload again. Check what was said against the script: on the first lessons, 1 to 1.5% of words differed, sound-alikes such as "cache" and "cash", no wrong numbers.

**Batch 5.** Ids: `ai-unit-economics capacity-and-pricing-plans ai-spend-forecasting process-mining-for-discovery value-models-with-ranges estimating-uncertain-work statistical-acceptance-tests`

- Rulers (`scale`): value-models-with-ranges parts 2, 7 and 8, one with a negative start (-60 to 120); statistical-acceptance-tests part 4, where a second ruler replaces the first in the same place.
- Two lines on one chart: ai-spend-forecasting part 6 ("same prices" and "prices fall" end close together).
- Histograms with a coloured part that lights up on a cue: value-models-with-ranges part 4, estimating-uncertain-work part 3, statistical-acceptance-tests part 2.
- A bar at zero: value-models-with-ranges part 6 (complaints, 0.00).

**Corrected in the lesson, on the owner's word of 25 Dec to correct wrong numbers as they are found:** ai-spend-forecasting started next year from the old $48,000 budget; from the actual month ($60,113), month 12 is about $140,200 (or $112,200 with falling prices) and the 12 months about $1,140,800 (or $1,004,700).

**Batch 6.** Ids: `change-data-capture-in-depth acting-as-the-user-across-systems legacy-system-integration testing-and-cutover customer-cloud-architectures air-gapped-releases one-codebase-many-customers supporting-systems-you-cannot-see`

- A chip that moves along a time line: change-data-capture-in-depth part 3 (the marker passes the import).
- Many small dots: acting-as-the-user-across-systems part 6 (240 in 24 columns).
- Tall code blocks that come close to the title: change-data-capture-in-depth part 6, legacy-system-integration part 6, air-gapped-releases part 5, supporting-systems-you-cannot-see part 4.
- Two lines drawn on the same chart: customer-cloud-architectures part 6, one-codebase-many-customers part 2.
- One tall bar that lights up: testing-and-cutover part 4.
- Rulers: change-data-capture-in-depth part 7, supporting-systems-you-cannot-see part 7 (9:10 to 11:15).

**Corrected in the lesson:** testing-and-cutover gave "more than 2% of the orders need correction by hand" as the limit for turning back, but its first Monday has 3 of 88 (3.4%) and goes on. The limit is now 5%.

**For the human review, not changed:** acting-as-the-user-across-systems tells learners never to link people by email, but its code uses the email address as the key. legacy-system-integration explains one extra character a line as a new tax number field, which would need more than one.

**Batch 7.** Ids: `golden-sets-with-experts weekly-error-analysis customer-incidents-in-depth adoption-and-renewal ai-metric-trees cost-of-errors-and-thresholds measuring-trust-and-reliance`

- Rulers that change in place (a second `scale` replaces the first): golden-sets-with-experts part 3, cost-of-errors-and-thresholds part 1. Other rulers: golden-sets part 6, weekly-error-analysis part 5, cost-of-errors part 8.
- Three lines on one chart: adoption-and-renewal part 3.
- Short bar charts under other things: weekly-error-analysis part 6, ai-metric-trees part 7.
- Dot groups swapped on a cue: golden-sets part 2, measuring-trust-and-reliance parts 2 and 4, cost-of-errors part 7.

**Corrected in the lesson:** customer-incidents-in-depth showed the first message, sent at 14:15, saying that fee answers "are switched off since 14:25". It now says they "will be switched off by 14:25".

**Batch 8.** Ids: `writing-eval-first-specs rubrics-and-error-taxonomies quality-bars-and-launch-thresholds choosing-models-as-a-pm vendor-and-model-lock-in build-or-buy-as-staged-bets roadmaps-when-models-change`

- Rulers: rubrics-and-error-taxonomies part 8, quality-bars-and-launch-thresholds parts 3 and 5, choosing-models-as-a-pm part 4 (two side by side).
- Chat windows: quality-bars-and-launch-thresholds part 5, vendor-and-model-lock-in part 1.
- Tall code blocks that come close to the title: choosing-models-as-a-pm part 3, build-or-buy-as-staged-bets part 4.
- Nodes close together: choosing-models-as-a-pm part 6 (two models on the right), vendor-and-model-lock-in part 3 (two providers).
- Dot groups swapped on a cue: vendor-and-model-lock-in part 3, build-or-buy-as-staged-bets part 3.
- A line and a bar chart above cards: roadmaps-when-models-change parts 7 and 8.
- choosing-models-as-a-pm: the lesson's language example is told as "one of the languages", for viewers everywhere.

**Corrected in the lesson:** vendor-and-model-lock-in finished its change "in week seven, four months before the date", but the date was five months away, so about 15 weeks were left. It now says "more than three months before the date".

**Batch 9.** Ids: `confidence-and-citations-in-depth correction-and-undo waiting-and-streaming delegating-to-agents ai-launch-reviews staged-launches post-launch-quality-loop`. Written in the making session on 25 Dec, after the script session was archived; figures in batch-9-numbers.py.

- Bars that shrink on a cue (`move` and `tone`): correction-and-undo part 4 (notice and repair fall), waiting-and-streaming part 4 (the first line falls to 2 s), post-launch-quality-loop part 7 (23 to 6 days).
- A ruler replaced by a filled one: correction-and-undo part 7 (guess above 87%).
- Five nodes in one row: ai-launch-reviews part 3, staged-launches part 3.
- Many dots: delegating-to-agents part 8 (214), staged-launches part 1 (200).
- A line chart above two bars: post-launch-quality-loop part 4.

**For the human review, not changed:** waiting-and-streaming's budget section says putting places first "saves four seconds", but its worked example goes from 5.2 s to about 2 s, so the video says about three. post-launch-quality-loop shows seven weekly numbers (93 to 89) and then "93% to 88%" from four-week averages; those seven weeks alone average 92.25 and 90.25, so the video says the 88% compares launch with the latest four weeks, months later.

**Batch 10.** Ids: `agent-reliability-maths plan-graphs-and-search verifiers-and-self-correction agent-stopping-and-escalation tool-selection-at-scale tool-contracts code-as-tool-caller mcp-in-production`. Written in the making session on 25 Dec; figures in batch-10-numbers.py.

- Bar charts with a dashed rule or a lit bar: agent-reliability-maths part 5, agent-stopping-and-escalation part 2 (the 15-cent line).
- Rows of five nodes or chips: plan-graphs-and-search parts 1 to 3, agent-reliability-maths part 4.
- Bars that move on a cue: tool-contracts part 3 (the mask doubles "full"), part 7 (the refund left falls to $240); tool-selection-at-scale part 4.
- A code card: code-as-tool-caller part 3.
- Count bars with long numbers (tokens, dollars): plan-graphs-and-search part 5, tool-selection-at-scale part 8, code-as-tool-caller part 2.

**Batch 11.** Ids: `memory-recall-scoring memory-extraction-updates context-compaction-in-depth memory-evaluation agent-run-statistics agent-test-environments failure-attribution simulated-users-in-depth`. Written in the making session on 25 Dec; figures in batch-11-numbers.py.

- Decimal bars with a `max` for scores and margins: memory-recall-scoring parts 3 and 4 (max 2.5), agent-run-statistics parts 3 and 5 (max 15), context-compaction-in-depth part 6 (max 20).
- Bars that move on a cue: context-compaction-in-depth part 8 (three probes rise), failure-attribution part 8 (22% to 9%), simulated-users-in-depth parts 4 and 8.
- Rulers with a negative minimum: agent-run-statistics part 8 (a difference that crosses zero). Check these on the render.
- `strike` takes the id alone (`{ strike: f5 }`); cues must appear in narration order, so a beat for a later phrase cannot come first.
- Percent bars show whole numbers: 78.5% shows as 78. memory-evaluation uses count bars out of 200 instead, and failure-attribution says "just over half" for 53.5%.

**Review notes, not changed:** agent-run-statistics uses the population variance (divide by 50), as the lesson does; the sample variance gives 12.8/10.2/9.7 rather than 12.7/10.1/9.6. simulated-users-in-depth's cooperative mix is 83.15%, which the lesson rounds to 83.2% and the video shows as 83%. Its ranking part shows the order of versions only, because the lesson gives no scores for them.


**Batch 12.** Ids: `when-more-agents-help shared-state-for-agents agent-voting-and-debate agents-across-organisations workflow-states-and-patterns idempotency-in-depth recovery-and-reconciliation changing-live-workflows`. Written in the making session on 25 Dec; figures in batch-12-numbers.py.

- A bar chart with one lit bar: when-more-agents-help part 3. `hot` takes a range of bar indices, so `[[3, 3]]` lights the fourth bar only; `[[0, 3]]` lights the first four.
- Count bars with dollar totals: idempotency-in-depth part 3 (max 2,200), recovery-and-reconciliation part 8 (634 and 633 of 640).
- Decimal bars for small percentages that would round to whole numbers: changing-live-workflows part 5 (3.00, 1.00, 0.30 with max 4).
- Dot grids of 240 to 400: agents-across-organisations part 8, workflow-states-and-patterns part 5, changing-live-workflows part 4. `cols` is at most 50; leave about 1.7 units of height for 8 rows.
- A bar that moves and changes colour on one cue: when-more-agents-help part 8 (`move`, then `tone` with `tone:` as the key).

**Review notes, not changed:** agent-voting-and-debate's table gives 76.9% for five voters with half the answers shared; the arithmetic gives 76.8%. The video shows only the nine-voter column. Its 68.5% (all three agree, half shared) is said as "just over two thirds", because a percent bar shows 68.

**Batch 13.** Ids: `rate-limits-and-backfills webhooks-in-production matching-and-master-records running-n8n-at-scale rules-model-or-agent confidence-and-review-queues extraction-accuracy-in-depth safe-ai-steps-in-workflows`. Written in the making session on 25 Dec; figures in batch-13-numbers.py.

- Count bars for dollar sums: rules-model-or-agent part 4 (max 6,500), confidence-and-review-queues part 4 (max 2,200).
- Count bars that move on a cue: running-n8n-at-scale part 8 (21 to 8 places), confidence-and-review-queues part 8 (15 to 6 to 5 hours).
- Decimal bars with `max: 1` for similarity scores: matching-and-master-records part 4.
- A ruler for a likely range: extraction-accuracy-in-depth part 7 (80 to 90%).
- Four nodes in a square, so arrows have room: running-n8n-at-scale part 5.
- No invented figures: matching-and-master-records part 2 first had bars for "strength" that the lesson never measured; they became labelled cards.

**Review notes, not changed:** running-n8n-at-scale's planned places (4, 16, 39) round 65% up (3.1, 15.4, 38.5); the video uses the lesson's numbers. rate-limits-and-backfills says "about five minutes" for 100 records per call at 60% of the speed limit (5 minutes); the real run took 9 minutes, as the lesson says.

**Batch 14.** Ids: `roi-measurement-in-depth automation-portfolios governing-citizen-automations finding-silent-failures ai-act-scope-and-roles ai-act-risk-classes ai-act-high-risk-duties ai-act-general-purpose-and-transparency`. Written in the making session on 25 Dec; figures in batch-14-numbers.py.

- The four EU AI Act videos say "teaching material, not legal advice" in part 1, follow the lessons' facts as checked on 22 December 2026 (dates as moved in 2026), and show article numbers on chips. No figures beyond the lessons'.
- Count bars that shrink in steps: roi-measurement-in-depth part 5 (190 → 120 → 88 → 53 hours), automation-portfolios part 8 (210 → 120 care hours).
- Rulers for normal ranges: finding-silent-failures part 4 (Monday 169–251, Sunday 17–47), roi-measurement-in-depth part 7 (weekly effect).
- Decimal bars for percentages with a decimal: finding-silent-failures part 5 (6.00 and 15.25 with max 16).

**Review notes, not changed:** ai-act-risk-classes' worked example says "the rest: 21 tools" in step 7 but ends with "20 free" in step 8 (1 + 4 + 1 + 4 + 20 = 30), so 21 looks like a slip; the video uses the final count. ai-act-high-risk-duties' backwards plan is shown with its steps numbered from January 2027 up.

**Batch 15.** Ids: `iso-42001-in-depth nist-ai-rmf-in-practice one-control-set ai-inventory-and-tiering model-risk-management-in-depth independent-validation fairness-testing-in-depth risk-limits-and-monitoring`. Written in the making session on 26 Dec; figures in batch-15-numbers.py.

- Governance videos keep to the lessons' facts as checked on 22 December 2026 (SR 26-2 replacing SR 11-7, RBI final guidance, the NIST SI RMF 2.0 draft, EN 18286:2026). Standards are named, never quoted.
- Point numbers go up to 9 only: iso-42001-in-depth part 3 numbers clauses 1–7 and writes the clause number in the text.
- Decimal bars for percentages with a decimal or for limits: independent-validation part 4 (8.00, 10.50, 12.00, 19.00 with max 20), risk-limits-and-monitoring part 2 (3.00, 5.00 with max 5).
- Rulers for uncertainty: fairness-testing-in-depth part 5 (30 people at 30%: about 17–48%).
- A bar that moves to a later month must not keep an earlier month's label: risk-limits-and-monitoring part 8 and one-control-set part 8 label the change, not one end of it.

**Review notes, not changed:** fairness-testing-in-depth's 36.8% approval is said as "about thirty seven" because the bar shows 37%. risk-limits-and-monitoring's alarm figures were recomputed from the binomial distribution and match the lesson (red at 7: 39%, at 11: 4% and 66%).

**Batch 16.** Ids: `ai-impact-assessments auditing-ai-systems documentation-that-holds-up assessing-ai-vendors serious-incident-reporting dpdp-act-in-depth personal-data-in-models automated-decisions-and-explanations`. Written in the making session on 26 Dec; figures in batch-16-numbers.py.

- Governance and data-law videos say "teaching material, not legal advice" and keep to the lessons' facts as checked on 22 December 2026 (GDPR Articles 22 and 35, AI Act Articles 27, 73 and 86, DPDP dates, CERT-In six hours, EDPB Opinion 28/2024, SCHUFA and Dun & Bradstreet rulings).
- Percentages with a decimal on a bar use the decimal format with max 100 (automated-decisions-and-explanations part 3: 99.40); a figure said with a decimal but shown on a chip stays on a chip (auditing-ai-systems part 8: 14.6%).
- Count bars for hours and days (serious-incident-reporting parts 3 and 5) and crore rupees (dpdp-act-in-depth part 7) use exact values on a shared max.
- Watch the pans: down, right, left after down returns to an earlier screen; auditing-ai-systems part 9 was changed to down.
- Hooks frame a supposed starting point where the lesson gives none ("Suppose one tick at sign up", "Someone on the team says"), never a new figure.

**Review notes, not changed:** auditing-ai-systems says "about six hundred" for 584 (the lesson's own rounding). automated-decisions-and-explanations says nineteen percent for 212 of 1,140 (18.6%, as the lesson). assessing-ai-vendors' retention bar shows months, so 30 days shows as 1.

**Batch 17.** Ids: `optimisers-in-depth learning-rate-and-batch-size signal-flow-and-initialisation debugging-training-runs boosting-objective-maths histogram-boosting-internals categories-and-missing-values-in-boosting boosting-custom-objectives`. Written in the making session on 26 Dec; figures in batch-17-numbers.py.

- Machine-learning videos say formulas in words and show them on cards ("g = p − y", "factor = √(n × variance ÷ 2)"); a superscript minus does not render in chips, so chips avoid it ("layer 20: almost 0").
- `dots` needs `w`, `cols` and `groups: [{ n, tone }]`; `node` takes no `w` and wants an icon; lottie size is at least 1.
- Steps, rows and minutes are count bars on a shared max; small decimals (gains, factors, NDCG changes, learning rates in 10,000ths) are decimal bars whose max is chosen so value × max prints the lesson's figure.
- A number that moves through several fixes is one bar moved step by step (histogram-boosting-internals part 8: 95 → 84 → 55 → 31 → 20 minutes).

**Review notes, not changed:** optimisers-in-depth shows the uncorrected first Adam step as 3.20 (exactly 3.16; the lesson says 3.2). learning-rate-and-batch-size says "about eight thousand" for 8,192 and "about four thousand" for a critical batch of 4,096. categories-and-missing-values-in-boosting says "over five hundred trillion" for 2^49 − 1 = 562,949,953,421,311.

**Batch 18.** Ids: `data-parallel-training-in-depth training-memory-in-depth input-pipelines-and-gpu-use fault-tolerant-training two-tower-retrieval-in-depth ranking-models-in-depth learning-from-biased-clicks exploration-and-feedback-loops`. Written in the making session on 26 Dec; figures in batch-18-numbers.py.

**Batch 19.** Ids: `causal-graphs-and-confounding propensity-weighting-in-depth natural-experiments uplift-modelling experiments-with-interference probabilistic-forecasting global-forecasting-models hierarchies-and-slow-sellers forecasts-in-production`. Written in the making session on 26 Dec; figures in batch-19-numbers.py (global-forecasting-models uses the lesson's table as given; the interference margin of ±1.7 is the lesson's, an exact recompute from its rounded inputs gives 1.8). Negative figures go in chips as a plain hyphen (-0.16), never a superscript minus. Hooks end on more than three words ("Decide before we look at the costs.") so the layout check stays quiet.

- Tiny percentages (0.1% against 0.9%, 1.9% against 14.3%) need a small bar max, or the bars are invisible: ranking-models-in-depth uses max 2 and max 20.
- Two cues that overlap ("from fourteen percent to five", "falls from fourteen") fire in the wrong order; pick cues that do not share words.
- Prices are illustrations and say so (fault-tolerant-training part 7: "check current prices").

**Review notes, not changed:** input-pipelines-and-gpu-use says nine thousand one hundred for 9,091 (the lesson's figure). two-tower-retrieval-in-depth says "about four hundred times" for 410. fault-tolerant-training's 12 hours for 4,096 GPUs is 12.2.

**Batch 20.** Ids: `model-test-suites model-promotion-gates progressive-model-rollouts retraining-policies drift-tests-in-depth drift-in-text-and-embeddings estimating-quality-without-labels monitoring-alerts-that-hold`. Written in the making session on 26 Dec; figures in batch-20-numbers.py. The rollout sample size (6,340 per arm) uses 95% power, as the lesson does; an 80% power formula gives about 3,800.

- A `percent` bar shows value × 100 whatever its max, so a share like 1.1% needs `decimal` with max 10 and "(%)" in the label (drift-in-text-and-embeddings part 7).
- Scripts below 600 words: add a sentence from the lesson's failure list rather than padding (drift-in-text, monitoring-alerts).

**Review notes, not changed:** retraining-policies says forty cents for going from 12.6 to 14 days (the lesson's figure; exact is 33 cents) and four hundred and three for daily (402.5). drift-tests-in-depth says half an SD gives 0.24 (the lesson's simulated value; d² is 0.25) and 0.050 for 50 buckets (0.049).

**Batch 21.** Ids: `point-in-time-features online-offline-consistency streaming-features feature-platform-operations gpu-autoscaling-in-depth gpu-sharing-and-scheduling ml-finops ml-platform-design`. Written in the making session on 26 Dec; figures in batch-21-numbers.py (AUCs, policy tables and server hours are the lessons' simulation output, used as given). ml-finops says its prices are examples and to check current ones.

- A share the lesson only describes ("distance differs in nearly every row") goes in a chip, not a bar: a bar would print a number the lesson never gave.
- `count` bars take a `unit` ("weeks", "k$") for sums that are not percentages (ml-platform-design).

**Review notes, not changed:** feature-platform-operations says 183 hours for a year of 30-minute jobs (182.5) and 77 GB (76.8). ml-platform-design says about $860,000 (864,000) and four minutes a month for 99.99% (4.3).

**Batch 22.** Ids: `ai-attack-trees injection-detection-in-depth information-flow-control exfiltration-and-egress attack-success-statistics automated-red-teaming red-team-scope-and-findings guardrail-tuning`. Written in the making session on 26 Dec; figures in batch-22-numbers.py (attack-tree chances, CaMeL's task rates and the layer simulation are used as the lessons give them). ml-style prices in automated-red-teaming are examples.

- The schema caps chip and card text at 32 characters, formulas included: write `s·harm > (1-s)·refusal`, not the full sentence.
- A cue must match the spoken words exactly: "Good and Turing's" does not match the cue "Good and Turing" (automated-red-teaming).
- Small rates such as 2.7% or 0.7% go in `decimal` bars with max 10 or 100 and "(%)" in the label, or the bar rounds them to whole percent.

**Review notes, not changed:** guardrail-tuning says three independent layers miss 0.1% (0.11³ is 0.13%; the lesson's simulation) and about $13,000 a month (13,667). red-team-scope-and-findings derives "in nine days" from two weeks minus day five.

**Batch 23.** Ids: `model-file-security signing-and-provenance poisoning-and-backdoors-in-depth third-party-model-and-tool-risk membership-inference-in-depth differential-privacy-in-depth memorisation-and-extraction embedding-and-model-theft`. Written in the making session on 26 Dec; figures in batch-23-numbers.py (study results, simulation ranks and audit counts are used as the lessons give them).

- The transcriber can invent closing lines that were never spoken ("thanks for watching", "for more information visit www.fema.gov"); wer.py shows them as extra words at the end of a part, and they are cut from that part's words.json before rendering.
- The first beat's cue must fall within the first three words of part 1 (signing-and-provenance first had "software for harbour cranes").
- When a lesson says "more than half", use a chip, not a bar that would print 50% (embedding-and-model-theft).

**Review notes, not changed:** differential-privacy-in-depth shows the suspicion bar with two decimals (97.00). poisoning-and-backdoors-in-depth is 642 words, near the 650 limit.

**Batch 24.** Ids: `agent-credentials-in-depth sandboxes-in-depth detecting-hijacked-agents agent-containment-and-forensics`. Written in the making session on 26 Dec; figures in batch-24-numbers.py. With this batch every one of the 182 expert lessons has a script.

**Review notes, not changed:** sandboxes-in-depth quotes the lesson's example price (about $20 a month for 1.8 million runs, which matches 60,000 runs a day).

