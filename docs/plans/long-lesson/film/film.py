"""Renders the lesson. python film.py still <seconds> out.png | sheet <part> out.png | render out.mp4"""
import os, subprocess, sys
import numpy as np, skia
from kit import *
import timeline as TL
from timeline import S, E, clips, INTRO, END, TOTAL, order
import lesson as L
KEYSP = list(L.CHAPTERS); START = {k: next(x.t0 for x in order if x.id[0] == k) - 0.35 for k in KEYSP}; START["a"] = INTRO - 0.1
STOP = {k: START[KEYSP[i + 1]] if i + 1 < len(KEYSP) else END for i, k in enumerate(KEYSP)}
LOGO = skia.Image.open(os.path.join(HERE, "../../../../public/brand/xplaind-wordmark.png"))
def logo(c, x, y, h, a=1.0):
    w = LOGO.width() / LOGO.height() * h; c.drawImageRect(LOGO, skia.Rect.MakeXYWH(x, y, w, h), skia.SamplingOptions(skia.CubicResampler.Mitchell()), skia.Paint(Alphaf=a)); return w
_bg = None
def paper(c):
    global _bg
    if _bg is None:
        s = skia.Surface(W, H); b = s.getCanvas(); b.clear(col(PAPER))
        for x in range(0, W, 48): b.drawLine(x, 0, x, H, fill(DEEP, .055))
        for y in range(12, H, 48): b.drawLine(0, y, W, y, fill(DEEP, .055))
        _bg = s.makeImageSnapshot()
    c.drawImage(_bg, 0, 0)
def frame(c, t):
    paper(c)
    if t < INTRO:
        o = 1 - io((t - INTRO + .35) / .35); logo(c, 960 - 158, 300, 50, on(t, .1) * o); text(c, "Attention,", 960, 520, 150, INK, "head", "c", on(t, .5, .5) * o); text(c, "worked out by hand", 960, 670, 150, INK, "head", "c", on(t, .75, .5) * o)
        marker(c, 0, 0, 0, 0, 0); text(c, "how one word can mean two things", 960, 780, 50, SOFT, "sans", "c", on(t, 1.4) * o); return
    if t >= END:
        a = on(t, END); logo(c, 960 - 220, 420, 70, a); text(c, "xplaind.app", 960, 610, 54, DEEP, "monob", "c", on(t, END + .3)); text(c, "short lessons, explained simply", 960, 690, 42, SOFT, "sans", "c", on(t, END + .5)); return
    k = next(k for k in KEYSP if START[k] <= t < STOP[k]); i = KEYSP.index(k); out = 1 - io((t - STOP[k] + .32) / .3)
    if out < 1: c.saveLayerAlpha(None, int(255 * out))
    L.PARTS[k](c, t)
    if out < 1: c.restore()
    line(c, 130, 104, 1790, 104, 1, HAIR, 2); logo(c, 130, 54, 26); text(c, f"{i + 1}  {L.CHAPTERS[k]}", 1790, 76, 30, SOFT, "mono", "r", 1)
    n = len(KEYSP); g = 8; w = (W - 260 - g * (n - 1)) / n
    for j, q in enumerate(KEYSP):
        x = 130 + j * (w + g); p = clamp((t - START[q]) / (STOP[q] - START[q])); c.drawRect(skia.Rect.MakeXYWH(x, 1052, w, 5), fill(HAIR)); c.drawRect(skia.Rect.MakeXYWH(x, 1052, w * p, 5), fill(DEEP))
def image(t, scale=1.0):
    s = skia.Surface(int(W * scale), int(H * scale)); c = s.getCanvas(); c.scale(scale, scale); frame(c, t); return s
def chunk(a, b, out):
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-threads", "1", out], stdin=subprocess.PIPE)
    s = skia.Surface(W, H)
    for f in range(a, b): c = s.getCanvas(); c.resetMatrix(); frame(c, f / FPS); p.stdin.write(s.toarray(colorType=skia.kRGBA_8888_ColorType).tobytes())
    p.stdin.close(); assert p.wait() == 0
if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "still": image(float(sys.argv[2])).makeImageSnapshot().save(sys.argv[3])
    elif cmd == "sheet":   # the end of every clip of some parts, side by side
        ids = [x for x in order if x.id[0] in sys.argv[2]]; ts = [(x.id, x.t1 - .45 if x.gap < 2 else x.end + .8) for x in ids]; n = 3; sc = .34
        w, h = int(W * sc), int(H * sc); rows = -(-len(ts) // n); s = skia.Surface(w * n, h * rows); c = s.getCanvas(); c.clear(skia.ColorWHITE)
        for i, (d, t) in enumerate(ts): x, y = (i % n) * w, (i // n) * h; c.drawImage(image(t, sc).makeImageSnapshot(), x, y); text(c, d, x + 6, y + 18, 16, RED, "bold"); c.drawRect(skia.Rect.MakeXYWH(x, y, w, h), pen_(INK, 1))
        s.makeImageSnapshot().save(sys.argv[3])
    elif cmd == "chunk": chunk(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
    elif cmd == "info": print(round(TOTAL, 1), "s", {k: round(STOP[k] - START[k]) for k in KEYSP}, "recorded", sum(x.real for x in order), "of", len(order))
