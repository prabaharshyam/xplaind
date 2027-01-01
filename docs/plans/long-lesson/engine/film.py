"""Renders one lesson. FILM_LESSON=<folder> python film.py still <seconds|cue> out.png | sheet <parts> out.png [step] | chunk a b out.mp4 | check | info"""
import importlib.util, os, subprocess, sys
import numpy as np, skia
from kit import *
import kit, timeline as TL
FPS = int(os.environ.get("FILM_FPS", 60))
sys.path.insert(0, HERE); sp = importlib.util.spec_from_file_location("scenes", os.path.join(TL.DIR, "scenes.py")); L = importlib.util.module_from_spec(sp); sp.loader.exec_module(L)
def title_page(): title()
SC = [("a01", title_page, "r")] + L.SCENES                                  # [(first cue, function, direction it comes from)]
START = [at(s[0]) - (0.55 if i else 9) for i, s in enumerate(SC)]; POS = [(-2060, 0)]          # the first page after the title sits at 0, 0
kit.EARLY.update({s[0]: .55 if i else 1.6 for i, s in enumerate(SC)}); kit._cue.clear()
for _, _, d in SC[1:]: x, y = POS[-1]; gx, gy = {"r": (2060, 0), "d": (0, 1220), "u": (0, -1220), "l": (-2060, 0)}[d]; POS.append((x + gx, y + gy))
TR = 1.05                                      # seconds of camera travel, ending just after the new scene's first words
PARTS = sorted({c.id[0] for c in TL.order}); PSTART = {p: next(c.t0 for c in TL.order if c.id[0] == p) - .5 for p in PARTS}; PSTART["a"] = TL.TITLE
LOGO = skia.Image.open(os.path.join(HERE, "../../../../public/brand/xplaind-wordmark.png")); URL = "xplaind.app"
def logo(x, y, h, a=1.0): w = LOGO.width() / LOGO.height() * h; G.c.drawImageRect(LOGO, rect(x, y, w, h), skia.SamplingOptions(skia.CubicResampler.Mitchell()), skia.Paint(Alphaf=clamp(a))); return w
# ---- the camera: it frames what is on the page, comes in close when there is little and pulls back as more arrives
CAMDT, ZMAX, SAFE = .2, 1.9, (120, 150, 1800, 988)
def camera():
    """Per scene: the time it starts and rows of (centre x, centre y, zoom), one every CAMDT seconds. Kept in /tmp/cam until a drawing or the voice changes."""
    import hashlib
    h = hashlib.md5("".join(open(os.path.join(d, f)).read() for d, f in ((HERE, "kit.py"), (HERE, "common.py"), (TL.DIR, "scenes.py"))).encode() + repr([(c.id, round(c.t0, 3), c.times[::9]) for c in TL.order] + [CAMDT, ZMAX, SAFE, 8]).encode()).hexdigest()[:12]
    p = f"/tmp/cam/{os.path.basename(TL.DIR)}-{h}.npz"
    if os.path.exists(p): z = np.load(p); return [(float(z[f"t{k}"]), z[f"c{k}"], z[f"e{k}"]) for k in range(len(SC))]
    s = skia.Surface(W // 8, H // 8); c = s.getCanvas(); out = []; sx = W / 8 / W
    for k in range(len(SC)):
        if k == 0: out.append((0.0, np.tile([960, 569, 1.0], (int((START[1] + TR) / CAMDT) + 2, 1)), np.zeros((0, 2)))); continue          # the title stays where it was drawn
        a = max(START[k], 0); b = (START[k + 1] + TR if k + 1 < len(SC) else TL.END + .4); n = int((b - a) / CAMDT) + 2; B = np.full((n, 4), np.nan)
        for i in range(n):
            t = a + i * CAMDT
            if t > (START[k + 1] if k + 1 < len(SC) else TL.END) - .1: break
            G.c, G.t, G.alpha = c, t, 1.0; c.resetMatrix(); c.clear(0); c.scale(sx, sx); SC[k][1](); m = s.toarray()[:, :, 3] > 60; ys, xs = np.where(m.any(1))[0], np.where(m.any(0))[0]
            if len(ys): B[i] = xs[0] * 8, ys[0] * 8, xs[-1] * 8 + 8, ys[-1] * 8 + 8
        ok = np.where(~np.isnan(B[:, 0]))[0]
        last = int(((START[k + 1] if k + 1 < len(SC) else TL.END) - a) / CAMDT); no = np.isnan(B[:last, 0]); E_ = []; i = 0          # moments with nothing at all on the page
        while i < last:
            j = i
            while j < last and no[j]: j += 1
            if j > i: E_.append((a + i * CAMDT + (.1 if i else 0), a + j * CAMDT))
            i = j + 1
        E_ = np.array(E_).reshape(-1, 2)
        if len(ok) == 0: out.append((a, np.tile([960, 569, 1.0], (n, 1)), E_)); continue
        idx = np.arange(n); near = ok[np.abs(idx[:, None] - ok[None]).argmin(1)]; B = B[near]; f, q = int(1.55 / CAMDT), int(1.9 / CAMDT); U = np.array([[B[max(0, i - q):i + f + 1, 0].min(), B[max(0, i - q):i + f + 1, 1].min(), B[max(0, i - q):i + f + 1, 2].max(), B[max(0, i - q):i + f + 1, 3].max()] for i in range(n)])
        ww, hh = U[:, 2] - U[:, 0] + 60, U[:, 3] - U[:, 1] + 50; z = np.clip(np.minimum((SAFE[2] - SAFE[0]) / ww, (SAFE[3] - SAFE[1]) / hh), .93, ZMAX); x, y = (U[:, 0] + U[:, 2]) / 2, (U[:, 1] + U[:, 3]) / 2
        # with no zoom the page stays as it was drawn, unless there is room to centre it
        rx, ry = (SAFE[2] - SAFE[0]) / z, (SAFE[3] - SAFE[1]) / z; 
        r = int(1.8 / CAMDT); g = np.exp(-.5 * (np.arange(-r, r + 1) * CAMDT / .45) ** 2); g /= g.sum(); sm = lambda v: np.convolve(np.pad(v, r, "edge"), g, "valid"); lz = np.exp(sm(np.log(z))); out.append((a, np.stack([sm(x), sm(y), lz], 1), E_))
    os.makedirs("/tmp/cam", exist_ok=True); tmp = p + f".{os.getpid()}.npz"; np.savez(tmp, **{f"t{k}": o[0] for k, o in enumerate(out)}, **{f"c{k}": o[1] for k, o in enumerate(out)}, **{f"e{k}": o[2] for k, o in enumerate(out)}); os.replace(tmp, p); return out
CAM = None
def cam(k, t):
    global CAM
    if CAM is None: o = (G.c, G.t, G.log); G.log = None; CAM = camera(); G.c, G.t, G.log = o; G.alpha = 1.0
    a, c, _ = CAM[k]; u = clamp((t - a) / CAMDT, 0, len(c) - 1.001); i = int(u); j = [max(0, min(len(c) - 1, i + d)) for d in (-1, 0, 1, 2)]; f = u - i; p0, p1, p2, p3 = (c[q] for q in j)
    return .5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f ** 3)          # a smooth curve through the rows
_say = {}
def say(k):
    """While a page is still empty, the words being said, big, one by one, until the first drawing arrives."""
    for a, b in CAM[k][2]:
        a, b = float(a), float(b)
        if b - max(a, START[k] + .5) < .7 or not a <= G.t < b + .3: continue
        if (k, a) not in _say:
            al = TL.readable([w for c in TL.order for w in c.words]); i0 = next((i for i, w in enumerate(al) if w[1] >= a - .1), len(al))
            while 0 < i0 < len(al) and al[i0 - 1][0][-1] not in ".?!" and al[i0 - 1][1] > a - 1.3: i0 -= 1          # from the start of the sentence
            ws = [w for w in al[i0:] if w[1] < b - .5]; size = 118; rows = []; wd = 9e9; sp = tw(" ", size, "head"); q = 0; n = 0; S_ = [[]]
            for w in ws:
                S_[-1].append(w)
                if w[0][-1] in ".?!": S_.append([])
            if S_[-1]:          # a sentence that the drawing takes over: up to its last comma, or not at all
                j = max((i for i, w in enumerate(S_[-1]) if w[0][-1] == ","), default=-1)
                if j >= 1: S_[-1] = S_[-1][:j] + [(S_[-1][j][0][:-1], *S_[-1][j][1:])]
                else: S_.pop()
            if os.environ.get("FILM_SAY"): print(f"{a:.1f}-{b:.1f}", " ".join(w[0] for x in S_ for w in x))
            for q, sn in enumerate(x for x in S_ if x):
                wd = 9e9
                for w in sn:
                    x = tw(w[0], size, "head")
                    if wd + x > 1480: rows.append([]); wd = 0
                    rows[-1].append((w[0], w[1], wd, q)); wd += x + sp
            _say[k, a] = rows if len(ws) > 1 else []
        rows = _say[k, a]; o = 1 - io((G.t - b + .5) / .32); y = 575 + 40 - 70 * (len(rows) - 1)
        for i, r in enumerate(rows):
            w = r[-1][2] + tw(r[-1][0], 118, "head")
            for s, t0, x, q in r:
                t0 = max(t0, a + .15 + .05 * x / 200) if a > START[k] + 1 else t0
                p = back(clamp((G.t - t0 + .12) / .4))
                if G.t > t0 - .12:
                    with grp(960 - w / 2 + x, y + 140 * i, dy=26 * (1 - p), a=o * clamp(p)): txt(s, 960 - w / 2 + x, y + 140 * i, 118, INK if q % 2 == 0 else TEAL, "head", rise=0)
_bg = None
def paper(cx, cy):
    global _bg
    if _bg is None:
        s = skia.Surface(W + 96, H + 96); b = s.getCanvas(); b.clear(col(PAPER))
        for x in range(0, W + 96, 48): b.drawRect(rect(x, 0, 1, H + 96), fill(DEEP, .055))
        for y in range(12, H + 96, 48): b.drawRect(rect(0, y, W + 96, 1), fill(DEEP, .055))
        _bg = s.makeImageSnapshot()
    G.c.drawImage(_bg, -round(cx) % 48 - 48, -round(cy) % 48 - 48)
def title():
    """The lesson's own title, all there in the first frame (it is also the picture people see before they press play). Only the small signs under it move."""
    n = len(L.TITLE); size = min(150, 150 * 1560 / max(tw(s, 150, "head") for s in L.TITLE)); lh = size * 1.08; y0 = 470 - lh * (n - 1) / 2 + size * .3; b = y0 + lh * (n - 1)
    logo(960 - 122, y0 - size - 96, 40)
    for i, s in enumerate(L.TITLE): txt(s, 960, y0 + lh * i, size, INK, "head", "c")
    under(960 - 330, b + 52, 660, 1, GOLD, 12); txt(L.SUB, 960, b + 140, 48, SOFT, "sans", "c"); m = len(L.SIGNS); y = b + 262
    for i in range(m - 1): x = 960 + 190 * (i - (m - 1) / 2); line(x + 74, y, x + 116, y, 1, HAIR, 4); u = clamp((G.t - .5 - .42 * i) / .42); G.c.drawCircle(lerp(x + 74, x + 116, io(u)), y, 7, fill(TEAL, math.sin(math.pi * u))) if 0 < u < 1 else None
    for i, q in enumerate(L.SIGNS): h = pulse(.2 + .42 * i, .7); disc(q, 960 + 190 * (i - (m - 1) / 2), y - 26 * h, 56 + 5 * h, 1, "tiyav"[i])
def endcard(t):
    a = TL.END - .4; logo(960 - 214, 400, 70, out3((t - a - .1) / .6)); txt("Learn it, practise it, talk about it.", 960, 590, 52, INK, "semi", "c", out3((t - a - .5) / .6)); 
    if L.NEXT: chip("Next:  " + L.NEXT, 960, 710, 42, "w", back((t - a - 1.0) / .6))
def frame(c, t):
    G.c, G.t, G.alpha = c, t, 1.0; i = max(k for k in range(len(SC)) if START[k] <= t); p = io((t - START[i]) / TR) if i else 1.0
    A, B = POS[max(i - 1, 0)], POS[i]; cx, cy = lerp(A[0], B[0], p), lerp(A[1], B[1], p); paper(cx * .55, cy * .55)
    if t < TL.END:
        moving = 0 < p < 1
        if moving: c.saveLayer(None, None)
        for k in ([i - 1, i] if p < 1 else [i]):
            if k < 0: continue
            dx, dy = POS[k][0] - cx, POS[k][1] - cy
            if abs(dx) >= W + 60 or abs(dy) >= H + 60: continue
            e = START[k + 1] if k + 1 < len(SC) else TL.END; s0 = max(START[k], 0); q = clamp((t - s0) / max(e - s0, 1)); z = (1 + .022 * q) if G.drift else 1.0; al = 1.0
            if t > TL.END - .7: al = 1 - io((t - TL.END + .7) / .4)
            if al <= 0: continue
            hop = 1 - .035 * math.sin(math.pi * p) if p < 1 else 1.0
            x, y, Z = cam(k, min(t, e))
            with grp(x, y, 960 - x + dx, 569 - y + dy, Z * z * hop, a=al): SC[k][1]()
            with grp(960, 540, dx, dy, hop, a=al): say(k)
        if moving:          # while a page slides past, it fades out just before the header and the address, so they always stay readable
            m = skia.Paint(BlendMode=skia.BlendMode.kDstOut, Shader=skia.GradientShader.MakeLinear([(0, 108), (0, 150)], [0xFF000000, 0x00000000])); c.drawRect(rect(0, 0, W, 150), m)
            c.drawRoundRect(rect(1612, 1014, 200, 42), 20, 20, skia.Paint(BlendMode=skia.BlendMode.kDstOut, Color=0xFF000000, MaskFilter=skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, 14))); c.restore()
    if t >= TL.END - .4: endcard(t)
    # what stays put: the thin contents line, the part's name, the address
    n = len(PARTS); cur = max(((PSTART[q], q) for q in PARTS if PSTART[q] <= t), default=(0, "a"))[1]; j = PARTS.index(cur); g = 7; w = (W - 260 - g * (n - 1)) / n; sh = clamp((t - TL.TITLE - .25) / .5) if t < TL.END else 1 - clamp((t - TL.END + .3) / .3)
    if sh > 0:
        logo(130, 50, 24, sh); pt = t - PSTART[cur]; txt(L.CHAPTERS[cur], 1790, 71, 28, SOFT, "mono", "r", sh * out3(pt / .5), 10)
        for q, r in enumerate(PARTS):
            x = 130 + q * (w + g); e = PSTART[PARTS[q + 1]] if q + 1 < n else TL.END; pr = clamp((t - PSTART[r]) / (e - PSTART[r])); G.c.drawRoundRect(rect(x, 98, w, 4), 2, 2, fill(HAIR, sh))
            if pr > 0: G.c.drawRoundRect(rect(x, 98, max(w * pr, 3), 4), 2, 2, fill(DEEP, sh))
    txt(URL, 1790, 1040, 26, mix(SOFT, PAPER, .15), "monob", "r", 1, 0)
def image(t, scale=1.0): s = skia.Surface(int(W * scale), int(H * scale)); c = s.getCanvas(); c.scale(scale, scale); frame(c, t); return s
def chunk(a, b, out):
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-tune", "animation", "-g", str(FPS * 4), "-pix_fmt", "yuv420p",
        "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-threads", "1", out], stdin=subprocess.PIPE); s = skia.Surface(W, H)
    for f in range(a, b): c = s.getCanvas(); c.resetMatrix(); frame(c, f / FPS); p.stdin.write(s.toarray(colorType=skia.kRGBA_8888_ColorType).tobytes())
    p.stdin.close(); assert p.wait() == 0
PIECE = 30          # seconds
def piece(i, d):
    import hashlib
    n = int(TL.TOTAL * FPS); a, b = i * PIECE * FPS, min((i + 1) * PIECE * FPS, n); h = hashlib.md5(f"{FPS} {a} {b} 2".encode()); out = f"{d}/{i:02d}.mp4"
    for f in range(a, b, FPS // 5): h.update(image(f / FPS, .25).toarray().tobytes())
    if os.path.exists(out) and os.path.exists(out + ".sig") and open(out + ".sig").read() == h.hexdigest(): return
    chunk(a, b, out); open(out + ".sig", "w").write(h.hexdigest())
def check(step=.4, t0=0, t1=1e9):
    """Looks for words off the page, words on top of words, words cut by a panel, and still stretches."""
    G.drift = False; seen, run = {}, {}; thin, S2 = None, []; t = max(t0, .3); prev = None; still = t; S = []
    tr = [(START[k], START[k] + TR) for k in range(1, len(SC))]
    while t < min(TL.TOTAL, t1):
        G.log = []; im = image(t, .25); lg, G.log = G.log, None; busy = any(a <= t <= b for a, b in tr) or t < TL.TITLE; q = .25
        now = set(); T_ = [(i, l) for i, l in enumerate(lg) if l[0] == "t" and l[5].strip() not in ("", URL)]
        if not busy:
            for l in lg:
                if l[5] != URL and l[1] < 1794 * q and l[3] > 1612 * q and l[2] < 1046 * q and l[4] > 1016 * q: now.add(("touches the address", l[5] or "a panel"))
                if l[2] < 106 * q and l[4] > 98 * q and l[5] not in L.CHAPTERS.values(): now.add(("touches the contents line", l[5] or "a panel"))
            for a_, (i, l) in enumerate(T_):
                w = (l[3] - l[1])
                if l[3] > 0 and l[1] < 1920 * q and l[4] > 0 and l[2] < 1080 * q and (l[1] < 60 * q or l[3] > 1860 * q or l[4] > 1062 * q or (l[2] < 104 * q and l[1] > 200 * q and l[5] not in L.CHAPTERS.values())): now.add(("off page", l[5], round(l[1])))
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
        cells = np.abs(a[:228] - np.array([250, 251, 251])).max(2)[: 228 // 19 * 19, :480] > 26; occ = (cells.reshape(12, 19, 24, 20).sum((1, 3)) > 6).mean()     # how much of the page has something on it
        if occ < .13 and not busy:
            thin = t if thin is None else thin
        else:
            if thin is not None and t - thin > .7: S2.append((round(thin, 1), round(t - thin, 1)))
            thin = None
        if prev is not None and (np.abs(a - prev).max(2) > 24).sum() > 25: 
            if t - still > 5: S.append((round(still, 1), round(t - still, 1)))
            still = t
        prev = a; t += step
    G.drift = True
    who = lambda t: next((c.id for c in TL.order if c.t0 <= t < c.t1), "-")
    for (k, s), t in sorted(seen.items(), key=lambda z: z[1]): print(f"{t:7.1f} {who(t)} {k}: {s}")
    if S2: print("nearly empty:", [(a, who(a), d) for a, d in S2])
    print("still stretches over 5 s:", [(a, who(a), d) for a, d in S])
if __name__ == "__main__":
    cmd = sys.argv[1]; num_ = lambda s: float(s) if re.fullmatch(r"[\d.]+", s) else at(s)
    if cmd == "still": image(num_(sys.argv[2])).makeImageSnapshot().save(sys.argv[3])
    elif cmd == "sheet":
        cl = [c for c in TL.order if c.id[0] in sys.argv[2]]; st = float(sys.argv[4]) if len(sys.argv) > 4 else 0; ts = [(c.id, c.t1 - .5) for c in cl] if not st else [(next(c.id for c in cl if t < c.t1), t) for t in np.arange(cl[0].t0, cl[-1].t1, st)]
        n = 3; sc = .34; w, h = int(W * sc), int(H * sc); rows = -(-len(ts) // n); s = skia.Surface(w * n, h * rows); c = s.getCanvas(); c.clear(skia.ColorWHITE)
        for i, (d, t) in enumerate(ts): x, y = (i % n) * w, (i // n) * h; im = image(t, sc).makeImageSnapshot(); c.drawImage(im, x, y); c.drawString(f"{d} {t:.1f}", x + 6, y + 16, font("bold", 15), fill(RED)); c.drawRect(rect(x, y, w, h), stroke(INK, 1))
        s.makeImageSnapshot().save(sys.argv[3])
    elif cmd == "at":               # at out.png t1 t2 ...: these moments side by side
        ts = [num_(x) for x in sys.argv[3:]]; n = 4; sc = .25; w, h = 480, 270; s = skia.Surface(w * n, h * -(-len(ts) // n)); c = s.getCanvas(); c.clear(skia.ColorWHITE)
        for i, t in enumerate(ts): c.drawImage(image(t, sc).makeImageSnapshot(), i % n * w, i // n * h); c.drawString(f"{t:.1f}", i % n * w + 6, i // n * h + 16, font("bold", 15), fill(RED)); c.drawRect(rect(i % n * w, i // n * h, w, h), stroke(INK, 1))
        s.makeImageSnapshot().save(sys.argv[2])
    elif cmd == "chunk": chunk(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
    elif cmd == "pieces": print(-(-int(TL.TOTAL * FPS) // (PIECE * FPS)))
    elif cmd == "piece": piece(int(sys.argv[2]), sys.argv[3])
    elif cmd == "check": check(*[float(x) for x in sys.argv[2:]])
    elif cmd == "says":             # the words that fill empty pages, one line per moment
        os.environ["FILM_SAY"] = "1"; s = skia.Surface(480, 270); G.c = s.getCanvas(); G.t = 1; cam(0, 1); G.c = s.getCanvas()
        for k in range(len(SC)):
            for a, b in CAM[k][2]:
                for t in (a + .75, (a + b) / 2, b - .8): G.t = float(max(t, START[k] + .55)); say(k)
    elif cmd == "info": print(round(TL.TOTAL, 1), "s", {k: round(PSTART[k]) for k in PARTS}, "recorded", sum(c.real for c in TL.order), "of", len(TL.order), "scenes", len(SC))
