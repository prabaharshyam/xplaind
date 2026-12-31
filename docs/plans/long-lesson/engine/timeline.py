"""When everything is said in one lesson. Uses the recorded clips' word times when they exist and an estimate until then. FILM_LESSON is the lesson's folder."""
import json, os, re
from script import load
DIR = os.path.abspath(os.environ["FILM_LESSON"]); VOICE = os.environ.get("FILM_VOICE", os.path.join(DIR, "voice"))
INTRO, TITLE, OUTRO = 0.7, 3.4, 5.0          # a breath, the title card after the opening, the end card
clean = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
class Clip: pass
clips, order, t = {}, [], INTRO
for s in load(DIR):
    c = Clip(); c.id, c.say, c.gap = s["id"], s["say"], s["gap"]
    if order and order[-1].id[0] != c.id[0]:
        if order[-1].id[0] == "a": TITLE_AT = t; t += TITLE
        else: t += 0.55
    p = os.path.join(VOICE, c.id + ".json"); c.real = os.path.exists(p)
    if c.real:
        import soundfile as sf
        c.audio = next(os.path.join(VOICE, c.id + e) for e in (".flac", ".wav") if os.path.exists(os.path.join(VOICE, c.id + e))); i = sf.info(c.audio); c.dur = i.frames / i.samplerate; words = json.load(open(p))
    else:
        c.audio, words, u = None, [], 0.12
        for w in c.say.split(): d = 0.13 + 0.045 * len(w); words.append({"word": w, "start": u, "end": u + d}); u += d + (0.32 if w[-1] in ".?!" else 0.14 if w[-1] == "," else 0.02)
        c.dur = u
    c.t0, c.chars, c.times = t, "", []
    for w in words: k = clean(w["word"]); c.chars += k; c.times += [t + w["start"]] * len(k)
    c.end = t + (words[-1]["end"] if words else c.dur); t += c.dur + c.gap; c.t1 = t; clips[c.id] = c; order.append(c)
END, TOTAL = t, t + OUTRO
def T(cid, phrase, n=1, lead=0.12):
    """When a phrase starts to be said (its nth time in that clip), a touch early so the picture lands with the word."""
    c = clips[cid]; i, k = -1, clean(phrase)
    for _ in range(n):
        i = c.chars.find(k, i + 1)
        if i < 0: raise KeyError(f"{cid}: '{phrase}' #{n} is not said")
    return c.times[i] - lead
def E(cid): return clips[cid].end
