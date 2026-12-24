# Voice, check, render and upload a batch (VID-1)

For a session on the "xplaind" environment (or one that already reaches api.openai.com, assets-v2.lottiefiles.com and blob.vercel-storage.com). Never read, print or paste a key: the network adds the real ones. This file stands alone; read CLAUDE.md and the VID-1 notes in docs/HANDOVER.md as well.

**Batch 1:** branch `claude/project-thread-b64h53`, ids `eval-statistics judge-calibration eval-set-design online-experiments`. The owner approved the voice cost for this batch only, on a figure of under US$1; expect about US$0.35. Stop and tell him if it heads past US$1.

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

**Then stop.** Commit the `video` blocks to the same branch (message starts `VID-1:`) and push. Open no pull request and merge nothing: the owner watches the batch first. Report the four video links, each length, what the voice cost and anything changed in a script. On his yes, one pull request for the batch, with the PRD row, the docs/decisions.md note and docs/HANDOVER.md brought up to date in it.
