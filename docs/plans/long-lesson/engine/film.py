"""Renders one lesson. FILM_LESSON=<folder> python film.py still <seconds|cue> out.png | sheet <parts> out.png [step] | chunk a b out.mp4 | check | info"""
import importlib.util, os, subprocess, sys
import numpy as np, skia
from kit import *
import kit, timeline as TL
FPS = int(os.environ.get("FILM_FPS", 60))
sys.path.insert(0, HERE); sp = importlib.util.spec_from_file_location("scenes", os.path.join(TL.DIR, "scenes.py")); L = importlib.util.module_from_spec(sp); sp.loader.exec_module(L)
SC = L.SCENES                                  # [(first cue, function, direction it comes from)]
START = [at(s[0]) - (0.55 if i else 9) for i, s in enumerate(SC)]; POS = [(0, 0)]
for _, _, d in SC[1:]: x, y = POS[-1]; gx, gy = {"r": (2060, 0), "d": (0, 1220), "u": (0, -1220), "l": (-2060, 0)}[d]; POS.append((x + gx, y + gy))
TR = 1.05                                      # seconds of camera travel, ending just after the new scene's first words
PARTS = sorted({c.id[0] for c in TL.order}); PSTART = {p: next(c.t0 for c in TL.order if c.id[0] == p) - .5 for p in PARTS}; PSTART["a"] = 0.0
LOGO = skia.Image.open(os.path.join(HERE, "../../../../public/brand/xplaind-wordmark.png")); URL = "xplaind.app"
def logo(x, y, h, a=1.0): w = LOGO.width() / LOGO.height() * h; G.c.drawImageRect(LOGO, rect(x, y, w, h), skia.SamplingOptions(skia.CubicResampler.Mitchell()), skia.Paint(Alphaf=clamp(a))); return w
_bg = None
def paper(cx, cy):
    global _bg
    if _bg is None:
        s = skia.Surface(W + 96, H + 96); b = s.getCanvas(); b.clear(col(PAPER))
        for x in range(0, W + 96, 48): b.drawRect(rect(x, 0, 1, H + 96), fill(DEEP, .055))
        for y in range(12, H + 96, 48): b.drawRect(rect(0, y, W + 96, 1), fill(DEEP, .055))
        _bg = s.makeImageSnapshot()
    G.c.drawImage(_bg, -round(cx) % 48 - 48, -round(cy) % 48 - 48)
def title(t):
    a = TL.TITLE_AT; o = 1 - io((t - a - TL.TITLE + .5) / .45); y = -40 * (1 - o)
    with grp(0, 0, 0, y, a=o):
        logo(960 - 122, 236, 40, out3((t - a - .15) / .5)); G.t = t; n = len(L.TITLE); y0 = 540 if n == 1 else 480
        for i, s in enumerate(L.TITLE): head(s, 960, y0 + 160 * i, 150, INK, "c", a + .25 + .22 * i)
        under(960 - 330, y0 + 160 * n - 100, 660, out3((t - a - .95) / .7), GOLD, 12); txt(L.SUB, 960, y0 + 160 * n + 0, 46, SOFT, "sans", "c", out3((t - a - 1.1) / .6))
def endcard(t):
    a = TL.END; logo(960 - 214, 400, 70, out3((t - a - .1) / .6)); txt("Learn it, practise it, talk about it.", 960, 590, 52, INK, "semi", "c", out3((t - a - .5) / .6)); 
    if L.NEXT: chip("Next:  " + L.NEXT, 960, 710, 42, "w", back((t - a - 1.0) / .6))
def frame(c, t):
    G.c, G.t, G.alpha = c, t, 1.0; ta, tb = TL.TITLE_AT, TL.TITLE_AT + TL.TITLE; i = max(k for k in range(len(SC)) if START[k] <= t); p = io((t - START[i]) / TR) if i else 1.0
    if ta <= t < tb: i = next(k for k in range(len(SC)) if START[k] >= tb - .6) - 1; p = 1.0
    A, B = POS[max(i - 1, 0)], POS[i]; cx, cy = lerp(A[0], B[0], p), lerp(A[1], B[1], p); paper(cx * .55, cy * .55)
    if t < TL.END:
        for k in ([i - 1, i] if p < 1 else [i]):
            if k < 0: continue
            dx, dy = POS[k][0] - cx, POS[k][1] - cy
            if abs(dx) >= W + 60 or abs(dy) >= H + 60: continue
            e = START[k + 1] if k + 1 < len(SC) else TL.END; s0 = max(START[k], 0); q = clamp((t - s0) / max(e - s0, 1)); z = (1 + .022 * q) if G.drift else 1.0; al = 1.0
            if ta - .35 < t < tb: al = 1 - io((t - ta + .35) / .35)
            if t > TL.END - .4: al = 1 - io((t - TL.END + .4) / .38)
            if al <= 0: continue
            hop = 1 - .035 * math.sin(math.pi * p) if p < 1 else 1.0
            with grp(960, 540, dx, dy, z * hop, a=al): SC[k][1]()
    if ta <= t < tb: title(t); G.t = t
    if t >= TL.END: endcard(t)
    # what stays put: the thin contents line, the part's name, the address
    n = len(PARTS); cur = max((PSTART[q], q) for q in PARTS if PSTART[q] <= t)[1]; j = PARTS.index(cur); g = 7; w = (W - 260 - g * (n - 1)) / n; sh = 1 - clamp((t - ta) / .3) * (1 - clamp((t - tb + .2) / .3)) if t < TL.END else 1 - clamp((t - TL.END + .3) / .3); sh = min(sh, clamp((t - .1) / .5))
    if sh > 0:
        logo(130, 50, 24, sh); pt = t - PSTART[cur]; txt(L.CHAPTERS[cur], 1790, 71, 28, SOFT, "mono", "r", sh * out3(pt / .5), 10)
        for q, r in enumerate(PARTS):
            x = 130 + q * (w + g); e = PSTART[PARTS[q + 1]] if q + 1 < n else TL.END; pr = clamp((t - PSTART[r]) / (e - PSTART[r])); G.c.drawRoundRect(rect(x, 98, w, 4), 2, 2, fill(HAIR, sh))
            if pr > 0: G.c.drawRoundRect(rect(x, 98, max(w * pr, 3), 4), 2, 2, fill(DEEP, sh))
    txt(URL, 1790, 1040, 26, mix(SOFT, PAPER, .15), "monob", "r", 1, 0)
def image(t, scale=1.0): s = skia.Surface(int(W * scale), int(H * scale)); c = s.getCanvas(); c.scale(scale, scale); frame(c, t); return s
def chunk(a, b, out):
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-tune", "animation", "-g", str(FPS * 4), "-pix_fmt", "yuv420p",
        "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-threads", "1", out], stdin=subprocess.PIPE); s = skia.Surface(W, H)
    for f in range(a, b): c = s.getCanvas(); c.resetMatrix(); frame(c, f / FPS); p.stdin.write(s.toarray(colorType=skia.kRGBA_8888_ColorType).tobytes())
    p.stdin.close(); assert p.wait() == 0
def check(step=.4, t0=0, t1=1e9):
    """Looks for words off the page, words on top of words, words cut by a panel, and still stretches."""
    G.drift = False; seen, run = {}, {}; t = max(t0, .3); prev = None; still = t; S = []
    tr = [(START[k], START[k] + TR) for k in range(1, len(SC))]
    while t < min(TL.TOTAL, t1):
        G.log = []; im = image(t, .25); lg, G.log = G.log, None; busy = any(a <= t <= b for a, b in tr) or TL.TITLE_AT - .4 < t < TL.TITLE_AT + .9; q = .25
        now = set(); T_ = [(i, l) for i, l in enumerate(lg) if l[0] == "t" and l[5].strip() not in ("", URL)]
        if not busy:
            for a_, (i, l) in enumerate(T_):
                w = (l[3] - l[1])
                if l[1] < 60 * q or l[3] > 1860 * q or l[4] > 1062 * q or (l[2] < 104 * q and l[1] > 200 * q and l[5] not in L.CHAPTERS.values()): now.add(("off page", l[5], round(l[1])))
                for j, m in T_[a_ + 1:]:
                    ix, iy = min(l[3], m[3]) - max(l[1], m[1]), min(l[4], m[4]) - max(l[2], m[2])
                    if ix > 1.0 and iy > 1.6 and not any(b[0] == "b" and i < k < j and b[1] <= l[1] + 1 and b[3] >= l[3] - 1 and b[2] <= l[2] + 1 and b[4] >= l[4] - 1 for k, b in enumerate(lg)): now.add(("words overlap", l[5] + " / " + m[5]))
                for k, b in enumerate(lg):
                    if b[0] != "b": continue
                    ix, iy = min(l[3], b[3]) - max(l[1], b[1]), min(l[4], b[4]) - max(l[2], b[2])
                    if ix > .8 and iy > .8:
                        ins = b[1] <= l[1] + .3 and b[3] >= l[3] - .3 and b[2] <= l[2] + .3 and b[4] >= l[4] - .3; mid = b[1] < (l[1] + l[3]) / 2 < b[3] and b[2] < (l[2] + l[4]) / 2 < b[4]
                        if k > i and not ins: now.add(("panel cuts words", l[5]))
                        elif k < i and mid and not ins and (l[1] < b[1] or l[3] > b[3]): now.add(("words spill out of a panel", l[5]))
        run = {k: run.get(k, 0) + 1 for k in now}; [seen.setdefault(k[:2], t) for k, n in run.items() if n == 3]          # it has to last about a second
        a = im.toarray()[27:-12, :, :3].astype(int)
        if prev is not None and (np.abs(a - prev).max(2) > 24).sum() > 25: 
            if t - still > 5: S.append((round(still, 1), round(t - still, 1)))
            still = t
        prev = a; t += step
    G.drift = True
    who = lambda t: next((c.id for c in TL.order if c.t0 <= t < c.t1), "-")
    for (k, s), t in sorted(seen.items(), key=lambda z: z[1]): print(f"{t:7.1f} {who(t)} {k}: {s}")
    print("still stretches over 5 s:", [(a, who(a), d) for a, d in S])
if __name__ == "__main__":
    cmd = sys.argv[1]; num_ = lambda s: float(s) if re.fullmatch(r"[\d.]+", s) else at(s)
    if cmd == "still": image(num_(sys.argv[2])).makeImageSnapshot().save(sys.argv[3])
    elif cmd == "sheet":
        cl = [c for c in TL.order if c.id[0] in sys.argv[2]]; st = float(sys.argv[4]) if len(sys.argv) > 4 else 0; ts = [(c.id, c.t1 - .5) for c in cl] if not st else [(next(c.id for c in cl if t < c.t1), t) for t in np.arange(cl[0].t0, cl[-1].t1, st)]
        n = 3; sc = .34; w, h = int(W * sc), int(H * sc); rows = -(-len(ts) // n); s = skia.Surface(w * n, h * rows); c = s.getCanvas(); c.clear(skia.ColorWHITE)
        for i, (d, t) in enumerate(ts): x, y = (i % n) * w, (i // n) * h; im = image(t, sc).makeImageSnapshot(); c.drawImage(im, x, y); c.drawString(f"{d} {t:.1f}", x + 6, y + 16, font("bold", 15), fill(RED)); c.drawRect(rect(x, y, w, h), stroke(INK, 1))
        s.makeImageSnapshot().save(sys.argv[3])
    elif cmd == "chunk": chunk(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
    elif cmd == "check": check(*[float(x) for x in sys.argv[2:]])
    elif cmd == "info": print(round(TL.TOTAL, 1), "s", {k: round(PSTART[k]) for k in PARTS}, "recorded", sum(c.real for c in TL.order), "of", len(TL.order), "scenes", len(SC))
