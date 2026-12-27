# Launch video (MKT-1)

36 seconds at 128 beats a minute, every cut on the beat. 9:16 and 16:9 from one page. Made with free tools only.

1. `python say.py lines.json vo` (from the folder above) records the voice.
2. `node cap.cjs` takes phone screenshots of the live site. The roadmap page shows a loading screen first; wait for it to finish.
3. `python music.py` makes the music and mixes the voice.
4. `node v.cjs tall` and `node v.cjs wide` draw the frames; `node v.cjs still 4 12 30` draws chosen seconds. Then join them with ffmpeg.

Numbers shown, read from the live site on 27 December 2026: 420 lessons, 11 AI roles, 27 projects. Check them again before reusing the video. The score comes from our sample report and is labelled. The resume lines are an example we wrote.
