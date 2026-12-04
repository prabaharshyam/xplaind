# Instagram reels pipeline (IG-1)

Season 1 for Xplaind's Instagram: 30 reels, 50 to 60 seconds each, one a day from Mon 7 Dec 2026
(start date confirmed by the owner). Everything is generated from code, so a script
change or a new season is a re-run, not a re-edit. The pipeline is copied from Zaiphr Labs'
season 2 (github.com/prabaharshyam/Zaiphr, `marketing/reels/`) and rebranded for Xplaind.

## Source of truth

| File | What it holds |
| --- | --- |
| `s1/plan.py` | Every reel: 3 to 5 hook options (scored with the ig-reel scorer, best kept, formulas rotated), beats (voice-over, on-screen headline, motif, chapter), the ask, sources and honesty checks. Writes `s1/plan.json`. |
| `s1/post.py` | Captions and hashtags. Run it to lint every caption with `.claude/skills/ig-caption/caption.py`. |
| `s1/make.py` | Kokoro voice-over (voice `af_heart`, speed 1.02, cached per line), gaps, music ducking, -14 LUFS mix, Remotion props. |
| `s1/music.py` + `audio/music.py` | Original synthesised music beds, one per pillar (no licensing). |
| `audio/voice.py` | Silence trim, word timings for captions, pronunciation rules ("Xplaind" is read "explained"). |
| `s1/render.sh` | Renders each reel and its Cover2 still from the bundle at `--concurrency=1`, two reels in parallel, re-encodes anything over 20 MiB, runs QC and retries once. |
| `s1/qc.py` | Checks one render: duration against the props, loudness about -14 LUFS, size under 20 MiB, no dropped stage frames. |
| `s1/package.py` | One folder per reel plus `posts.json` for the delivery page. |
| `s1/delivery/index.html` | The post-ready kit page: video, cover, caption, Copy caption, Save and a Posted tick-box per day. |
| `studio/` | Remotion 4: `src/Reel2.tsx` (timeline: hook card, headline, chapter rail, word-by-word captions, end card), `src/motifs.tsx` + `src/motifs2.tsx` (animated visuals), `src/Stills.tsx` (`Cover2`, `Slide`), `src/theme.ts` (brand, handle, site), `src/ui.tsx`, `src/brand.ts` (the X mark). |

## Build steps

```bash
python3 marketing/reels/s1/plan.py                                   # scores hooks, checks, writes s1/plan.json
python3 marketing/reels/s1/music.py /home/user/reels-build/xs1/music  # 4 beds
TTS_DIR=/home/user/tts python3 marketing/reels/s1/make.py             # voices, mixes, props (all reels, or list numbers)
cd marketing/reels/studio && npm ci
npx remotion bundle src/index.ts --out-dir=build
cd ../../.. && marketing/reels/s1/render.sh $(seq 1 16)            # renders reel + cover, QC, two lanes
python3 marketing/reels/s1/post.py                                    # caption lint
python3 marketing/reels/s1/package.py                                 # package + posts.json
```

Kokoro model files come from the kokoro-onnx GitHub release `model-files-v1.0` (`kokoro-v1.0.onnx`,
`voices-v1.0.bin`). Output: 1080x1920, 30 fps, H.264, audio at -14 LUFS, under 20 MiB per reel.
Rendered audio, video and covers are not committed.

Render at `--concurrency=1`. On the 4-core build container, higher concurrency dropped the animated
stage on some frames (a one-frame flicker: 137 frames at 4, 15 at 2, 0 at 1). Two separate
single-tab renders side by side were clean, so `render.sh` runs two lanes. A batch of 16 reels
takes about an hour; run batches as background jobs because one job is capped at 2 hours. `qc.py`
counts a dip only when the frames either side are about equally bright, so a beat cross-fade is not
mistaken for a dropped frame.

To publish: copy the renders into a folder the artifact tools may read (the session scratchpad),
upload them to the kit page's asset store (about 60 MiB per call), write `$BUILD/xs1/assets.json`
(file name to `/_blob/<id>`), run `package.py`, then publish `delivery/index.html` and
`package/posts.json` to the kit artifact.

## Brand

Deep teal-black ground (#071A1D), sea glass accent (#7FD1C7), brass (#D9B26A) for the end card's
handle, Bricolage Grotesque headlines, Geist body, Geist Mono labels (docs/brand.md, BR-10). The
handle lives in `studio/src/theme.ts` (`HANDLE`) and is `@xplaind.in`, confirmed by the owner.

## Honesty rules

No invented stats, results or testimonials. Named books, papers, courses and tools are real and
listed per reel in `sources`; illustrative numbers carry "eg" and render an "Example numbers" tag.
No prices or free-tier limits in any reel (RM-6). Xplaind itself is never called "free" (SE-8).
Reels with a `check` note need that fact re-checked the day before posting.

## Licences

- Remotion is free for individuals and companies of up to 3 people; above that a company licence is needed (remotion.pro).
- Voice: Kokoro-82M (Apache-2.0), voice `af_heart`.
- Music: synthesised in `audio/music.py`, owned outright.
- Fonts in `studio/public/`: Bricolage Grotesque (The Bricolage Grotesque Project Authors) and Geist, Geist Mono (Vercel), all SIL Open Font License 1.1.
- Skills used (`.claude/skills/ig-*`, `remotion-*`, `short-form-video`, `caption-animation`): see `.claude/skills/THIRD_PARTY.md`.
