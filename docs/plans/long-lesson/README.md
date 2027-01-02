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

## The free lessons (engine 2, from 31 Dec 2026)
The owner asked for a long video for each of the 71 free lessons (B1 to B3), five at a time, so that he can sample each batch. The scripts, drawings and voice of each lesson are in `lessons/<lesson id>/`; what they share is in `engine/`.

- `lessons/<id>/script.txt`: the words, one line per thought (`id gap | words`). `python engine/script.py lessons/<id>` writes `script.json` for the voice. The film opens on the lesson's title, complete in the very first frame (`TITLE` in `scenes.py` is the lesson's exact title on the site, `SUB` the line under it, `SIGNS` three or four icons). Part a then shows the puzzle, before any teaching. Then the ideas one by one, a two-question quiz, an interview answer and something to try.
- `lessons/<id>/numbers.py` or `session.sh`: every number, program and terminal the video shows, run for real.
- `lessons/<id>/voice/`: a recording per line with the time of every word, and `heard.txt`.
- `lessons/<id>/scenes.py`: the drawings, one function per scene, with `SCENES` giving the first line of each and the side the camera comes from. Cues are words: `"b04:look at this"` is the moment those words are said, so a new voice re-times everything.
- `engine/film.py`: one big notebook page and a camera that travels between scenes. Inside a scene the camera frames whatever is on the page: close when there is little, back as more arrives. If a page is empty while the voice talks, the words being said fill it. The address stays in the bottom right corner on every frame.
- `engine/kit.py`, `common.py`, `icons.json`: people, cards, code, terminals, quiz, interview and 352 lucide icons (ISC licence).

### Making one
1. Python 3 with skia-python, numpy, scipy and soundfile, ffmpeg, and the fonts in `/tmp/fonts` (Geist, Geist Mono, Caveat, Cabinet Grotesk).
2. Before the voice exists the timing is estimated, so drawings can be made first: `engine/walk.sh <id> /tmp/w 0 700 3` shows the film as sheets, `engine/try.sh <id> still b04:look /tmp/x.png` one moment.
3. `engine/check.sh <id>` looks for words off the page, words on words, words cut by a panel, anything on the corner address, nearly empty pages and stretches longer than 5 seconds where nothing moves.
4. `engine/make.sh <id> <folder>` renders 1920x1080 at 60 frames a second on four cores with captions beside it. Pieces that would look the same are not drawn again.

It costs nothing: no Vercel build, no paid voice, no paid tool.

### Checking a finished film

- `python engine/allcues.py` with `FILM_LESSON` set to the lesson folder: every cue is really said.
- `engine/bare.py`: moments with almost nothing drawn, read from the drawings in about 20 seconds, before a film is made.
- `engine/measure.sh <lesson>` runs the next two, the loudness and the captions on /tmp/out/<lesson>.mp4.
- `python engine/finished.py film.mp4 <lesson>`: size, lengths, and the corner address on two frames a second.
- `python engine/blank.py film.mp4`: moments of almost bare paper, and pictures that hold still for over 4 seconds.
- Then look at sheets cut from the finished file, not only from the drawings.
