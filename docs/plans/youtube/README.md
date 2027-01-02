# YouTube versions of the long lessons (VID-5)

What the owner asked for, the final copy and what is open: `docs/HANDOVER.md`, section 16. This folder makes one upload-ready file per lesson: opening, intro, the lesson with the Subscribe card on top of its middle, outro, and captions that fit the joined film.

- `openings.txt`: the spoken opening of all 71 videos. `parts/front/script.txt` (intro) and `parts/back/script.txt` (outro) are the same in every video.
- `lessons/<id>/opening.py` and `opening.txt`: the drawings and words of one opening. `openings.py` writes `opening.txt` from the list that was recorded. `lessons/<id>/meta.json`: title, description, chapter names, tags.
- `parts/front/scenes.py`, `parts/back/scenes.py`: the drawings of the intro and outro. `yt.py` renders them with the kit of `docs/plans/long-lesson/engine`; `join.py` joins; `describe.py` writes the title, description with chapter times, and tags.
- `thumb.py` and `lessons/<id>/thumb.json`: a first thumbnail layout, left here as a start for the owner's own thumbnail session.

## Make one
1. Set up the long-lesson engine (its README: Python with skia-python, numpy, scipy, soundfile, ffmpeg, fonts in `/tmp/fonts`). `export YT_ENGINE=<long-lesson>/engine`.
2. The recordings stay outside this repo: one folder with `a01…` (opening), `b01…` (intro) and `o01…` (outro), each a FLAC or WAV with a JSON of word times. `export FILM_VOICE=<that folder>`. Without it, everything is drawn on guessed timing. A piece recorded in one go is cut into these clips with `split.py`; it accepts "AI" where the script has "A I".
3. `./make.sh <lesson id> <lesson film.mp4> <lesson captions.vtt> <out folder> [second for the Subscribe card]`. The second can also be set once as `subscribe_at` in `meta.json`: look at the picture under the card, and move the card if it covers a face or a moving picture. About two minutes on four cores.

The lesson's pictures are copied, not encoded again, except under the card and in the last second. The lesson's own end card is cut, because the outro takes its place. Without a set second, the card comes in where its corner of the picture stays emptiest, near the middle, never in a pause left for thinking. Look at it all the same. `YT_PHOTO` and `YT_CROP` change the owner's photo (now the one from the site's About page).

**The film that is handed over is the 4K one** (owner, 2 Jan 2027; the 1080p join is only a working step). After `make.sh`, run `./make4k.sh <lesson id> <folder with the lesson's own recordings> <out.mp4>`. `lesson.py` draws the lesson again at 3840x2160 with the card on top, `yt.py` the sides (`YT_SCALE=2`), and the sound, timing and captions are the 1080p film's. The page is copied into each frame and not drawn, which makes a frame two to three times quicker to draw than in the first version. Keep the machine's four cores for it: a second heavy job beside it slows both down. A 13-minute film is about 260 MB. The recordings must be the trimmed ones the lesson's film was made from: it stops if they would give a film of another length.

Look at it: `YT_LESSON=what-is-ai YT_SIDE=front python yt.py sheet out.png 1`.
