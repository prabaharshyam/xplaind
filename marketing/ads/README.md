# Launch ads (MKT-1)

The copy, the research and how to run them: `docs/strategy/ad-campaign.md`. Everything here is free to run: pictures are web pages photographed by Chromium, the voice is Kokoro, the music is our own (`npm run video:sound`).

1. Set up the free voice (`docs/plans/explainer-videos/make-a-batch.md`), plus `scipy`, and run `npm run video:sound`.
2. `mkdir -p a vo still out/images out/videos`. Fill `a/` with Cabinet Grotesk (`src/fonts`), Geist and Geist Mono (`geist`), Anek Tamil and Devanagari (`@fontsource-variable`), the two wordmarks (`public/brand`), `gsap.min.js`, and `orb.png` (`public/product/call-dark.webp`, cropped to 255,545,525,815).
3. `node img.cjs [names]` makes the images.
4. `python say.py lines.json vo`, then `python plan.py` (timings and sound), then `node vid.cjs render interviewer no-code order quiz lift night eight-years first-job`. `node vid.cjs still <name>` makes check frames first.

9:16 files keep the top 285 px and the bottom 425 px clear, where the apps draw their own buttons.

Pronunciation: the voice reads some words wrongly ("IT" as "it", "resume" as "re-zoom"). `say.py` prints the sounds for every line, so read them before making a video, and add wrong words to `FIX` there.

## Question ads (`questions/`)

Copy and test plan: `docs/strategy/ad-questions.md`. Put `bold.html` and `bold.cjs` beside `base.css` and `a/`, then `node bold.cjs [names]`; it prints a warning when text collides. It needs two folders of pictures, not kept in git:

- `h/`: the 3D objects. `python objects.py <name> 1 32 h` (Blender as the `bpy` package), with `cab.ttf` (Cabinet Grotesk as TTF) beside it. `phones` and `report` also need `p1.png` to `p4.png`: 780 × 1688 screens of /switch, a roadmap, /projects and the sample report.
- `s/`: scenes from the film. Run `python scenes.py <keys|clock|book|morning> <frame> 1 48 s` in the `empty-chair` work folder (frames 0, 0, 32, 48).
