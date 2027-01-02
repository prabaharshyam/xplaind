"""Cuts a recorded piece into one clip per sentence, so the pauses between sentences are ours to set.
python split.py <piece.flac> <piece.json> <letter> <script.txt> <out folder>: word times are moved to where the sound really begins."""
import json, os, re, sys
import numpy as np, soundfile as sf
P, J, L, S, O = sys.argv[1:6]; x, sr = sf.read(P); W = json.load(open(J)); W = W["words"] if isinstance(W, dict) else W; h = sr // 100; db = 20 * np.log10(np.sqrt(np.convolve(x ** 2, np.ones(h) / h, "same")) + 1e-6); loud = db > -42
on = lambda t: float(np.argmax(loud[int(t * sr):]) / sr + t) if loud[int(t * sr):].any() else t
lines = [(l.split()[0], l.split(" | ", 1)[1].split()) for l in open(S, encoding="utf8") if re.match(rf"{L}\d\d .* \| ", l)]; cl = lambda s: re.sub(r"[^a-z0-9]", "", s.lower()); os.makedirs(O, exist_ok=True); k = 0
# the recorder may write "AI" where the script has "A I": the letters must be the same, and its words are regrouped with the script's commas and stops
q = 0
for i, (d, ws) in enumerate(lines):
    left = "".join(map(cl, ws)); ends = {}; n = 0
    for w in ws: n += len(cl(w)); ends[n] = (re.search(r"[^\w]*$", w) or [""])[0]
    got = []; n = 0
    while n < len(left):
        c = cl(W[q]["word"]); assert left.startswith(c, n), f"{d}: the recording says {W[q]['word']!r} where the script has {left[n:n + 20]!r}"; n += len(c); got.append(re.sub(r"[^\w]*$", "", W[q]["word"]) + ends.get(n, "")); q += 1
    lines[i] = (d, got)
assert q == len(W), "the recording goes on after the script's last word"
def quiet(a, b):          # the middle of the longest silence between two words
    i, j = int(a * sr), int(b * sr); best = (0, (i + j) // 2); n = 0
    for q in range(i, j):
        n = 0 if loud[q] else n + 1
        if n > best[0]: best = (n, q - n // 2)
    return best
for i, (d, ws) in enumerate(lines):
    w = W[k:k + len(ws)]; k += len(ws); a = 0 if i == 0 else cut; n = len(x)
    if k < len(W): gap, cut = quiet(w[-1]["start"] + .1, W[k]["end"]); print(d, "silence after it", round(gap / sr, 2), "s"); assert gap > .2 * sr; n = cut
    s = np.nonzero(loud[a:n])[0]; A = max(a, a + s[0] - int(.06 * sr)); B = min(n, a + s[-1] + int(.16 * sr)); y = x[A:B].copy(); f = int(.02 * sr); y[:f] *= np.linspace(0, 1, f); y[-f:] *= np.linspace(1, 0, f); sf.write(f"{O}/{d}.flac", y, sr); T = []; last = 0
    for q, t in zip(w, ws): st = max(on(max(q["start"], A / sr)), last) if q["end"] - q["start"] > .25 or not T else q["start"]; st = min(st, q["end"] - .05); last = q["end"]; T.append({"word": t, "start": round(max(st - A / sr, 0), 3), "end": round(min(q["end"], B / sr) - A / sr, 3)})
    T[0]["start"] = max(T[0]["start"], .05); [w.update(end=max(w["end"], w["start"] + .02)) for w in T]; T[-1]["end"] = round((B - A) / sr - .14, 3); json.dump(T, open(f"{O}/{d}.json", "w")); print("  ", round((B - A) / sr, 2), "s", T[0], T[-1])
