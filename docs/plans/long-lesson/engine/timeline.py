"""When everything is said in one lesson. Uses the recorded clips' word times when they exist and an estimate until then. FILM_LESSON is the lesson's folder."""
import json, os, re
from script import load
DIR = os.path.abspath(os.environ["FILM_LESSON"]); VOICE = os.environ.get("FILM_VOICE", os.path.join(DIR, "voice"))
TITLE, OUTRO = 3.0, 5.0          # the lesson's title, whole from the very first frame; the end card
clean = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
class Clip: pass
clips, order, t = {}, [], TITLE + .55
for s in load(DIR):
    c = Clip(); c.id, c.say, c.gap = s["id"], s["say"], s["gap"]
    if order and order[-1].id[0] != c.id[0]:
        t += 0.55
    p = os.path.join(VOICE, c.id + ".json"); c.real = os.path.exists(p)
    if c.real:
        import soundfile as sf
        c.audio = next(os.path.join(VOICE, c.id + e) for e in (".flac", ".wav") if os.path.exists(os.path.join(VOICE, c.id + e))); i = sf.info(c.audio); c.dur = i.frames / i.samplerate; words = json.load(open(p))
    else:
        c.audio, words, u = None, [], 0.12
        for w in c.say.split(): d = 0.13 + 0.045 * len(w); words.append({"word": w, "start": u, "end": u + d}); u += d + (0.32 if w[-1] in ".?!" else 0.14 if w[-1] == "," else 0.02)
        c.dur = u
    sw = c.say.split(); 
    if [clean(x) for x in sw] == [clean(w["word"]) for w in words]: words = [dict(w, word=x) for w, x in zip(words, sw)]          # the script's own punctuation
    c.punct = not words or words[-1]["word"][-1] in ".?!"; c.words = [(w["word"], t + w["start"], t + w["end"]) for w in words]; c.t0, c.chars, c.times = t, "", []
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
SPELT = {("o", "of", "n", "squared"): "O(n²)", ("o", "of", "log", "n"): "O(log n)", ("o", "of", "one"): "O(1)", ("o", "of", "n"): "O(n)", ("meer",): "mir", ("num", "pie"): "NumPy", ("pie", "dantic"): "Pydantic", ("my", "pie"): "mypy", ("pie", "project"): "pyproject", ("ref", "log"): "reflog", ("u", "t", "c"): "UTC", ("c", "i"): "CI", ("p", "l", "t"): "plt", ("data", "class"): "dataclass", ("s", "r", "c"): "src", ("dot", "env", "dot", "example"): ".env.example", ("dot", "env"): ".env", ("hello", "dot", "p", "y", "dot", "t", "x", "t"): "hello.py.txt", ("hello", "dot", "p", "y"): "hello.py", ("python", "dot", "org"): "python.org", ("claude", "dot", "m", "d"): "CLAUDE.md", ("pie", "test"): "pytest", ("s", "q", "l"): "SQL", ("v", "s", "code"): "VS Code", ("p", "d", "f"): "PDF", ("p", "d"): "pd", ("d", "f"): "df", ("e", "r", "r"): "ERR", ("d", "i", "r"): "dir", ("i", "d"): "ID", ("dollar", "jason"): "$json", ("get", "jason"): "get_json", ("open", "a", "q"): "OpenAQ", ("s", "a", "t"): "SAT", ("u", "t", "f", "eight"): "UTF-8", ("n", "a"): "NA", ("a", "i"): "AI", ("a", "p", "i"): "API", ("r", "p", "a"): "RPA", ("n", "eight", "n"): "n8n", ("p", "w", "d"): "pwd", ("l", "s"): "ls", ("c", "d"): "cd", ("g", "h"): "gh", ("o", "t", "p"): "OTP", ("pie", "p", "i"): "PyPI", ("jason",): "JSON", ("c", "s", "v"): "CSV", ("u", "v"): "uv", ("u", "r", "l"): "URL", ("h", "r"): "HR", ("c", "v"): "CV", ("config", "dot", "p", "y"): "config.py", ("a", "four", "e", "four"): "a4e4", ("b", "one", "eight", "two"): "b182", ("A", "one"): "A1", ("B", "two"): "B2"}
def readable(words):
    """[(word, start, end)] with what the voice spells out written the way people read it: "A I" becomes "AI"."""
    out, i = [], 0; k = [clean(w[0]) for w in words]
    while i < len(words):
        for q, r in SPELT.items():
            if tuple(k[i:i + len(q)]) == tuple(x.lower() for x in q) and (q != ("a", "i") and not q[0].isupper() or words[i][0][0].isupper()):
                j = i + len(q); tail = re.search(r"[^\w]*$", words[j - 1][0])[0]; out.append((r + tail, words[i][1], words[j - 1][2])); i = j; break
        else: out.append(tuple(words[i])); i += 1
    return out
