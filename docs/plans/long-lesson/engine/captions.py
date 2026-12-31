"""Closed captions from the same timing. FILM_LESSON=<folder> python captions.py out.vtt"""
import sys
import timeline as TL
f = lambda t: "%02d:%02d:%06.3f" % (t // 3600, t % 3600 // 60, t % 60)
out = ["WEBVTT", ""]
for c in TL.order:
    ws = TL.readable(c.words); line = []; start = ws[0][1]
    for i, w in enumerate(ws):
        line.append(w[0]); s = " ".join(line)
        if i + 1 == len(ws) or w[0][-1] in ".?!" or len(s) > 42 or (w[0][-1] == "," and len(s) > 24): end = ws[i + 1][1] if i + 1 < len(ws) else c.end + .2; out += [f"{f(start)} --> {f(end - .02)}", s, ""]; line = []; start = end
open(sys.argv[1], "w").write("\n".join(out))
