"""When everything is said. Uses the recorded clips' word times when they exist, and an estimate until then."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
VOICE = os.environ.get("FILM_VOICE", os.path.join(ROOT, "voice"))
sys.path.insert(0, ROOT); sys.dont_write_bytecode = True
from script import SEGMENTS
INTRO, OUTRO = 4.2, 4.5
clean = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())

class Clip: pass
clips, t = {}, INTRO
order = []
for s in SEGMENTS:
    c = Clip(); c.id, c.say, c.gap = s["id"], s["say"], s["gap"]
    if order and order[-1].id[0] != c.id[0]: t += 0.5          # a breath between parts
    p = os.path.join(VOICE, c.id + ".json"); c.real = os.path.exists(p)
    if c.real:
        import soundfile as sf
        c.audio = next(os.path.join(VOICE, c.id + e) for e in (".flac", ".wav") if os.path.exists(os.path.join(VOICE, c.id + e)))
        info = sf.info(c.audio); c.dur = info.frames / info.samplerate; words = json.load(open(p))
    else:
        c.audio, words, u = None, [], 0.12
        for w in c.say.split():
            d = 0.13 + 0.045 * len(w); words.append({"word": w, "start": u, "end": u + d}); u += d + (0.32 if w[-1] in ".?!" else 0.14 if w[-1] == "," else 0.02)
        c.dur = u
    c.t0 = t; c.chars, c.times = "", []
    for w in words:
        k = clean(w["word"]); c.chars += k; c.times += [t + w["start"]] * len(k)
    c.end = t + (words[-1]["end"] if words else c.dur)
    t += max(c.dur, 0) + c.gap; c.t1 = t; clips[c.id] = c; order.append(c)
TOTAL = t + OUTRO
END = t

def T(cid, phrase=None, n=1, lead=0.12):
    """When a phrase starts to be said (its nth time in that clip), a touch early so the picture lands with the word."""
    c = clips[cid]
    if phrase is None: return c.t0
    i, k = -1, clean(phrase)
    for _ in range(n):
        i = c.chars.find(k, i + 1)
        if i < 0: raise KeyError(f"{cid}: '{phrase}' #{n} is not said")
    return c.times[i] - lead
def E(cid): return clips[cid].end
def S(cid): return clips[cid].t0
