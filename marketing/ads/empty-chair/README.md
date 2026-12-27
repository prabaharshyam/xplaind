# The empty chair, free version (MKT-1)

A 28-second film made without paying for anything: a 3D scene in Blender (free, the `bpy` package on Python 3.13), the Kokoro voice, and our own sound. The idea and the paid version are in `docs/strategy/ad-film-empty-chair.md`.

Nobody is on screen. The chair turns to face the viewer, so the missing person is them.

1. Voice: `python say.py voice.json vo` from the folder above.
2. `node scr.cjs` draws what the monitor shows. `node cap.cjs` draws the captions and the end card.
3. `bash run.sh` renders the frames (about 75 minutes on 4 processors, no graphics card). It carries on where it stopped.
4. `python audio.py` makes the sound, then `python edit.py` writes the 9:16 and 4:5 films. `python edit.py still out.png 2 5 14` shows chosen seconds.

The folder paths inside the scripts point to the session where it was made; change them first. Only frames that change are rendered: in still shots the slow push is added in `edit.py`, and the two monitor close-ups are one picture with a sharp screen placed on it.
