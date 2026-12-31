# Long lesson videos

A full-length video lesson (about 17 minutes) at the depth of the best long explainers, with our own story, numbers, drawings and look. The first one is "Attention, worked out by hand" (16:46). It is a sample for the owner: not on the site, not merged.

## What is here
- `script.py`: the words, one segment per thought, with the silence after each. `script.json` is the same for the voice.
- `hand-numbers.py`, `tiny_model.py`, `random-words.py`: every number the video shows, worked out or measured. Results in `model-output.json` and `random-words.json`.
- `voice/`: the recorded segments with the time of every word, and `heard.txt`, what a speech-to-text model heard back.
- `film/`: the drawings (`lesson.py`), drawing helpers (`kit.py`), timing (`timeline.py`), sound (`sound.py`), captions (`captions.py`) and the renderer (`film.py`, `make.sh`).

## How to make the video
1. Python 3.12 with skia-python, numpy, scipy and soundfile (torch only for `tiny_model.py`), and ffmpeg. Fonts in `/tmp/fonts` or `FILM_FONTS`.
2. `film/make.sh <python> <out.mp4>` renders on four cores in about 7 to 10 minutes. Never start two at once: both write to `/tmp/work`.
3. `python film/captions.py <out.vtt>` writes the captions.

Every drawing is tied to a spoken word (`T("e07", "fifty three")`), so a new voice re-times the whole film by itself. A changed word that a drawing waits for stops the render with its name.

It uses no Vercel build, no paid voice and no paid tool.

## Another lesson
New each time: the story and script, the numbers and any small experiment, the voice, and one `part_` function per part in `lesson.py`. Reused: the helpers, timing, sound, captions and renderer. What makes a long lesson easy to follow: one example carried all the way through, one new thing on screen at a time, arithmetic done in full by hand, short sentences, questions with a real pause, and the formula only after every piece of it has been met.
