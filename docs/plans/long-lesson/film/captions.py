"""Closed captions from the same timing. python captions.py out.vtt"""
import re, sys
from timeline import order, SEGMENTS
f = lambda t: "%02d:%02d:%06.3f" % (t // 3600, t % 3600 // 60, t % 60)
out = ["WEBVTT", ""]
for c in order:
    words = c.say.split(); chars = 0; times = []
    for w in words: n = len(re.sub(r"[^a-z0-9]", "", w.lower())); times.append(c.times[min(chars, len(c.times) - 1)]); chars += n
    line = []; start = times[0]
    for i, w in enumerate(words):
        line.append(w); s = " ".join(line)
        if i + 1 == len(words) or w[-1] in ".?!" or len(s) > 42 or (w[-1] == "," and len(s) > 24):
            end = times[i + 1] if i + 1 < len(words) else c.end + .2; out += [f"{f(start)} --> {f(end - .02)}", s.replace("A I ", "AI ").replace("K V ", "KV "), ""]; line = []; start = end
open(sys.argv[1], "w").write("\n".join(out))
