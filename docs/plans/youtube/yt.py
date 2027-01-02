"""The parts around a lesson on YouTube: opening + intro before it, outro after it, and the Subscribe animation on top of its middle.
It uses the drawing kit and the timing of docs/plans/long-lesson/engine (YT_ENGINE points at it). How to run it: README.md.
  YT_LESSON=<id> YT_SIDE=front|back python yt.py at out.png t1 t2 ... | sheet out.png step | still t out.png | piece i folder | pieces | sound out.wav | captions out.vtt | info
  YT_LESSON=<id> python yt.py subscribe <lesson film> <from s> <out folder>"""
import glob, importlib.util, json, math, os, re, subprocess, sys, tempfile, types
YTD = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(YTD, "../../..")); ENGINE = os.environ.get("YT_ENGINE", os.path.join(YTD, "../long-lesson/engine")); LESSON = os.environ["YT_LESSON"]; SIDE = os.environ.get("YT_SIDE", "front")
LEAD, TAIL = (.12, .95) if SIDE == "front" else (.4, 9.0)
# the lesson's folder as the timing code wants it: one script, one folder of recordings
SET = tempfile.mkdtemp(prefix="yt-"); own = open(os.path.join(YTD, "lessons", LESSON, "opening.txt"), encoding="utf8").read() if SIDE == "front" else ""
open(os.path.join(SET, "script.txt"), "w", encoding="utf8").write(own + "\n" + open(os.path.join(YTD, "parts", SIDE, "script.txt"), encoding="utf8").read())
os.environ["FILM_LESSON"] = SET; os.environ.setdefault("FILM_VOICE", os.path.join(SET, "voice")); sys.path.insert(0, ENGINE)
TL = types.ModuleType("timeline"); src = open(os.path.join(ENGINE, "timeline.py"), encoding="utf8").read().replace("TITLE, OUTRO = 3.0, 5.0", f"TITLE, OUTRO = {LEAD - .55}, {TAIL}"); exec(compile(src, "timeline.py", "exec"), TL.__dict__); sys.modules["timeline"] = TL
TL.SPELT = {("x", "plain", "d", "dot", "app"): "xplaind.app", ("xplaind", "dot", "app"): "xplaind.app", ("explained", "dot", "app"): "xplaind.app", ("g", "p", "t"): "GPT", ("chat", "g", "p", "t"): "ChatGPT", **TL.SPELT}
import numpy as np, skia
sys.path.insert(0, YTD)
from clicksound import clicks
from kit import *
from common import *
FPS = int(os.environ.get("FILM_FPS", 60)); SCALE = int(os.environ.get("YT_SCALE", 1)); BRAND = os.path.join(ROOT, "public")
def info(lesson):
    """The lesson's own title, line, signs and next lesson, read from its drawings file without running it."""
    s = open(os.path.join(ENGINE, "../lessons", lesson, "scenes.py"), encoding="utf8").read(); f = lambda k: re.search(rf"\b{k} = (\[.*?\]|\".*?\")(?=;|$)", s, re.M)[1]
    return types.SimpleNamespace(TITLE=json.loads(f("TITLE")), SUB=json.loads(f("SUB")), SIGNS=eval(f("SIGNS"), {"__builtins__": {}, "kit": sys.modules["kit"]}), NEXT=json.loads(f("NEXT")))
I = info(LESSON); load_ = lambda p: skia.Image.open(p); LOGO = load_(f"{BRAND}/brand/xplaind-wordmark.png"); PHOTO = load_(os.environ.get("YT_PHOTO", f"{BRAND}/founder/shyam-prabahar.webp")); PCROP = tuple(float(v) for v in os.environ.get("YT_CROP", "165,15,330").split(","))
CUB = skia.SamplingOptions(skia.FilterMode.kLinear, skia.MipmapMode.kLinear); YRED = 0xFFE62117
def pic(im, x, y, w, h, r=12, src=None, a=1.0):
    """A picture in a rounded frame, filling it. src = (x, y, width) of the part to show."""
    if a <= .004: return
    sx, sy, sw = src or (0, 0, im.width()); sh = sw * h / w
    with clip(x, y, w, h, r): G.c.drawImageRect(im, rect(sx, sy, sw, sh), rect(x, y, w, h), CUB, fill(INK, a))
def logo(x, y, h, a=1.0): w = LOGO.width() / LOGO.height() * h; G.c.drawImageRect(LOGO, rect(x, y, w, h), skia.SamplingOptions(skia.CubicResampler.Mitchell()), skia.Paint(Alphaf=clamp(a))); return w
def me(cx, cy, r, a=1.0, ring=DEEP):
    """The owner's own photo in a round window, never changed: only cut round."""
    if a <= .004: return
    with pop(cx, cy, a, .2, 16):
        G.c.drawCircle(cx + 9, cy + 9, r + 3, fill(ring, a)); p = skia.Path(); p.addCircle(cx, cy, r); n = G.c.save(); G.c.clipPath(p, True); G.c.drawImageRect(PHOTO, rect(PCROP[0], PCROP[1], PCROP[2], PCROP[2]), rect(cx - r, cy - r, 2 * r, 2 * r), CUB, fill(INK, a)); G.c.restoreToCount(n); G.c.drawCircle(cx, cy, r, stroke(INK, 4, a))
def cursor(x, y, s=1.0, a=1.0):
    if a <= .004: return
    p = skia.Path(); [(p.moveTo if i == 0 else p.lineTo)(x + u * s, y + v * s) for i, (u, v) in enumerate(((0, 0), (0, 62), (15, 48), (26, 74), (38, 69), (27, 44), (47, 43)))]; p.close(); G.c.drawPath(p, fill(INK, a)); G.c.drawPath(p, stroke(WHITE, 4 * s, a))
def subscribe(cx, cy, click, size=54, a=1.0):
    """The Subscribe button: pressed at `click`, then it says Subscribed and its bell rings. Returns its width."""
    t = G.t - click; u = io((t - .08) / .3); w = lerp(tw("Subscribe", size, "bold"), tw("Subscribed", size, "bold") + size * 1.35, u) + size * 1.9; h = size * 2.05; dn = 1 - .07 * math.sin(math.pi * clamp((t + .09) / .26))
    if a <= .004: return w
    with pop(cx, cy, a, .2, 20):
        with grp(cx, cy, z=dn):
            G.c.drawRoundRect(rect(cx - w / 2 + 7, cy - h / 2 + 8, w, h), h / 2, h / 2, fill(DEEP, a)); G.c.drawRoundRect(rect(cx - w / 2, cy - h / 2, w, h), h / 2, h / 2, fill(mix(YRED, 0xFFFFFFFF, u), a)); G.c.drawRoundRect(rect(cx - w / 2, cy - h / 2, w, h), h / 2, h / 2, stroke(mix(YRED, INK, u), 4, a))
            if u < .5: txt("Subscribe", cx, cy + size * .35, size, WHITE, "bold", "c", a * (1 - 2 * u), rise=0)
            else:
                r = 24 * math.exp(-max(t - .35, 0) * 1.5) * math.sin(max(t - .35, 0) * 21); x0 = cx - w / 2 + size * 1.5
                with grp(x0, cy - size * .5, r=r): ic("bell-ring", x0, cy, size * 1.15, a * (2 * u - 1), INK, 2.2)
                txt("Subscribed", x0 + size * .95, cy + size * .35, size, INK, "bold", "l", a * (2 * u - 1), rise=0)
    x = t / .55
    if 0 < x < 1:
        for i in range(12): q = 2 * math.pi * i / 12 + .2; e = lambda d: (cx + (w / 2 + d) * math.cos(q), cy + (h / 2 + d) * math.sin(q)); p0, p1 = e(14 + 46 * out3(x)), e(14 + 46 * out3(x) + 26 * (1 - x)); G.c.drawLine(*p0, *p1, stroke(GOLDD if i % 2 else TEAL, 7, 1 - x))
    return w
def reach(x0, y0, x1, y1, click, s=1.0, a=1.0):
    """The pointer on its way to the button, and off again after the click."""
    p = io((G.t - click + .85) / .75); q = io((G.t - click - .55) / .6); cursor(lerp(x0, x1, p) + 130 * q, lerp(y0, y1, p) + 170 * q, s, a * clamp((G.t - click + .9) / .2) * (1 - q))
sp = importlib.util.spec_from_file_location("scenes_yt", os.path.join(YTD, "parts", SIDE, "scenes.py")); L = importlib.util.module_from_spec(sp); L.__dict__.update({k: v for k, v in globals().items() if not k.startswith("__")})
if SIDE == "front": o_ = importlib.util.spec_from_file_location("opening", os.path.join(YTD, "lessons", LESSON, "opening.py")); O = importlib.util.module_from_spec(o_); O.__dict__.update({k: v for k, v in L.__dict__.items() if not k.startswith("__")}); o_.loader.exec_module(O); L.OPEN = O.SCENES
sp.loader.exec_module(L); SC = L.SCENES; TR = .95
START = [at(s[0]) - (.5 if i else 9) for i, s in enumerate(SC)]; POS = [(0, 0)]
for s in SC[1:]: x, y = POS[-1]; gx, gy = {"r": (1920, 0), "d": (0, 1152), "u": (0, -1152), "l": (-1920, 0)}[s[2]]; POS.append((x + gx, y + gy))
LAND = TL.TOTAL          # the camera reaches the lesson's title, or the end screen stays
_bg = _Z = _B = None
def paper(cx, cy):
    global _bg, _B
    if _bg is None:
        s = skia.Surface((W + 96) * SCALE, (H + 96) * SCALE); b = s.getCanvas(); b.scale(SCALE, SCALE); b.clear(col(PAPER))
        for x in range(0, W + 96, 48): b.drawRect(rect(x, 0, 1, H + 96), fill(DEEP, .055))
        for y in range(12, H + 96, 48): b.drawRect(rect(0, y, W + 96, 1), fill(DEEP, .055))
        _bg = s.makeImageSnapshot()
    if _Z is not None:          # a whole film piece: copied in, which is far quicker than drawing it
        if _B is None: _B = _bg.toarray(colorType=skia.kRGBA_8888_ColorType)
        q = 48 * SCALE; x, y = q - (-round(cx * SCALE) % q), q - (-round(cy * SCALE) % q); _Z[:] = _B[y:y + H * SCALE, x:x + W * SCALE]; return
    n = G.c.save(); G.c.scale(1 / SCALE, 1 / SCALE); G.c.drawImage(_bg, -round(cx * SCALE) % (48 * SCALE) - 48 * SCALE, -round(cy * SCALE) % (48 * SCALE) - 48 * SCALE); G.c.restoreToCount(n)
def title():
    """The lesson's title page, exactly as the lesson draws it in its first frame (engine/film.py), so the intro hands over without a jump."""
    n = len(I.TITLE); size = min(150, 150 * 1560 / max(tw(s, 150, "head") for s in I.TITLE)); lh = size * 1.08; y0 = 470 - lh * (n - 1) / 2 + size * .3; b = y0 + lh * (n - 1); logo(960 - 122, y0 - size - 96, 40)
    for i, s in enumerate(I.TITLE): txt(s, 960, y0 + lh * i, size, INK, "head", "c")
    under(960 - 330, b + 52, 660, 1, GOLD, 12); txt(I.SUB, 960, b + 140, 48, SOFT, "sans", "c"); m = len(I.SIGNS); y = b + 262
    for i in range(m - 1): x = 960 + 190 * (i - (m - 1) / 2); line(x + 74, y, x + 116, y, 1, HAIR, 4)
    for i, q in enumerate(I.SIGNS): disc(q, 960 + 190 * (i - (m - 1) / 2), y, 56, 1, "tiyav"[i])
def frame(c, t):
    G.c, G.t, G.alpha = c, t, 1.0; i = max(k for k in range(len(SC)) if START[k] <= t); p = io((t - START[i]) / TR) if i else 1.0; A, B = POS[max(i - 1, 0)], POS[i]; cx, cy = lerp(A[0], B[0], p), lerp(A[1], B[1], p); q = io((t - LAND + .85) / .85) if SIDE == "front" else 0
    if q > 0: cx += 1920 * q
    ox, oy = (0, 0) if SIDE == "front" else tuple(float(v) for v in os.environ.get("YT_GRID", "0,0").split(",")); paper(cx + ox, cy + oy)
    for k in ([i - 1, i] if p < 1 else [i]):
        if k < 0: continue
        dx, dy = POS[k][0] - cx, POS[k][1] - cy
        if abs(dx) >= W or abs(dy) >= H + 60: continue
        with grp(960, 540, dx, dy, 1 - .03 * math.sin(math.pi * p) if p < 1 else 1.0): SC[k][1]()
    if q > 0:
        with grp(0, 0, 1920 * (1 - q), 0): title()
    txt("xplaind.app", 1790, 1040, 26, mix(SOFT, PAPER, .15), "monob", "r", 1, 0)
def image(t, scale=1.0): s = skia.Surface(int(W * scale), int(H * scale)); c = s.getCanvas(); c.scale(scale, scale); frame(c, t); return s
def encoder(out): return subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W * SCALE}x{H * SCALE}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-x264-params", "me=dia:subme=1", "-crf", "19", "-tune", "animation", "-g", str(FPS * 4), "-pix_fmt", "yuv420p",
    "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-threads", "1", out], stdin=subprocess.PIPE)          # the lesson's own settings, so the pieces join without a new encode
def piece(i, n, d):
    global _Z
    N = round(TL.TOTAL * FPS); a, b = N * i // n, N * (i + 1) // n; p = encoder(f"{d}/{SIDE}-{i}.mp4"); z = _Z = np.zeros((H * SCALE, W * SCALE, 4), np.uint8); s = skia.Surface.MakeRasterDirect(skia.ImageInfo.Make(W * SCALE, H * SCALE, skia.kRGBA_8888_ColorType, skia.kPremul_AlphaType), z, W * SCALE * 4); c = s.getCanvas()
    for f in range(a, b): c.resetMatrix(); c.scale(SCALE, SCALE); frame(c, f / FPS); p.stdin.write(z.data)
    p.stdin.close(); assert p.wait() == 0
# ---- the Subscribe moment, on top of the lesson
SUBLEN = 6.2
def sub_card(t):
    """t runs from 0 to SUBLEN. A card slides in at the bottom left, the button is pressed, the bell rings, the card leaves."""
    G.t = t; G.alpha = 1.0; p = back(clamp(t / .6)) * (1 - io((t - SUBLEN + .55) / .5)); x, y, w, h = 120, 800, 1080, 176
    with grp(0, 0, dy=round(330 * (1 - p) * SCALE) / SCALE):          # whole pixels: a last creep of half a pixel leaves small breaks in thin lines after encoding
        card(x, y, w, h, "w", 1, 28, hard=DEEP, spring=False); me(x + 102, y + h / 2, 62); txt("Enjoying this?", x + 190, y + 78, 46, INK, "head"); txt("Master AI, one lesson at a time", x + 190, y + 126, 30, SOFT, "sans")
        bw = subscribe(x + w - 215, y + h / 2, 2.3, 42); reach(x + w + 120, y + h + 200, x + w - 200, y + h / 2 + 8, 2.3)
def sub_over(film, t0, d, t1=None):
    """Draws the card over the lesson from t0 on. Writes the changed stretch, cut at key frames, and the two cut points."""
    k = [float(v) for v in subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-skip_frame", "nokey", "-show_entries", "frame=pts_time", "-of", "csv=p=0", film], capture_output=True, text=True).stdout.replace(",", "").split()]
    a = max(v for v in k if v <= t0); b = min(v for v in k if v >= t0 + SUBLEN); r = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-ss", f"{a - .004:.4f}" if a else "0", "-i", film, "-frames:v", str(round((b - a) * FPS)), "-vf", "scale=in_color_matrix=bt709:in_range=tv", "-f", "rawvideo", "-pix_fmt", "rgba", "-"], stdout=subprocess.PIPE); p = encoder(f"{d}/middle.mp4")
    for f in range(round((b - a) * FPS)):
        z = np.frombuffer(r.stdout.read(W * H * 4), np.uint8).reshape(H, W, 4); t = a + f / FPS - t0
        if 0 <= t <= SUBLEN: s = skia.Surface(W, H); c = s.getCanvas(); c.drawImage(skia.Image.fromarray(z, skia.kRGBA_8888_ColorType), 0, 0); G.c = c; sub_card(t); z = s.toarray(colorType=skia.kRGBA_8888_ColorType)
        p.stdin.write(z.tobytes())
    p.stdin.close(); assert p.wait() == 0; json.dump({"from": a, "to": b}, open(f"{d}/middle.json", "w"))
def sub_pictures(d):
    """The card alone on clear pictures, one per frame, for lesson.py to lay over a lesson that is drawn afresh."""
    for f in range(round(SUBLEN * FPS) + 1): s = skia.Surface(W * SCALE, H * SCALE); c = s.getCanvas(); c.clear(0); c.scale(SCALE, SCALE); G.c = c; sub_card(f / FPS); s.makeImageSnapshot().save(f"{d}/sub-{f:03d}.png")
# ---- sound and captions
def sound(out):
    import soundfile as sf
    from scipy.signal import butter, sosfilt, resample_poly
    SR = 48000; r = np.random.default_rng(1); n = round(TL.TOTAL * SR); v = np.zeros(n + SR); fx = np.zeros(n + SR)
    def put(b, x, t, g=1.0): i = int(max(t, 0) * SR); x = x[: max(0, len(b) - i)]; b[i:i + len(x)] += x * g
    env = lambda m, a, d: np.minimum(np.arange(m) / SR / a, 1) * np.exp(-np.arange(m) / SR / d)
    def tone(fs, d, dec, a=.002): m = int(d * SR); t = np.arange(m) / SR; return sum(k * np.sin(2 * np.pi * f * t) for f, k in fs) * env(m, a, dec)
    def whoosh(d=.9): m = int(d * SR); w = r.standard_normal(m); u = np.arange(m) / m; bp = lambda lo, hi: sosfilt(butter(2, [lo, hi], "bandpass", fs=SR, output="sos"), w); return (bp(250, 1400) * (1 - u) + bp(500, 2600) * u) * np.sin(np.pi * u) ** 2.2 * .055
    for c in TL.order:
        if c.real: x, q = sf.read(c.audio, dtype="float64"); x = x if x.ndim == 1 else x[:, 0]; put(v, resample_poly(x, SR, q), c.t0)
    for s in START[1:]: put(fx, whoosh(), s)
    if SIDE == "front": put(fx, whoosh(), LAND - .9)
    else: put(fx, clicks(SR), at(L.CLICK)); put(fx, tone([(392, 1), (587, .6), (784, .5), (988, .3)], 4, 1.1, .02) * .05, at(SC[-1][0]))
    d = tempfile.mkdtemp(); sf.write(f"{d}/v.wav", v, SR)
    if v.any(): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{d}/v.wav", "-af", "highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=9", "-ar", str(SR), f"{d}/n.wav"], check=True); v = sf.read(f"{d}/n.wav")[0]
    v = np.pad(v, (0, max(0, n - len(v)))); sf.write(out, np.clip(v[:n] + fx[:n], -1, 1), SR, subtype="PCM_16")
if __name__ == "__main__":
    cmd, A = sys.argv[1], sys.argv[2:]
    if cmd == "still": image(float(A[0]) if re.fullmatch(r"[\d.]+", A[0]) else at(A[0])).makeImageSnapshot().save(A[1])
    elif cmd in ("at", "sheet"):
        ts = [float(x) for x in A[1:]] if cmd == "at" else list(np.arange(0, TL.TOTAL, float(A[1]))); n = 4; w, h = 480, 270; s = skia.Surface(w * n, h * -(-len(ts) // n)); c = s.getCanvas(); c.clear(skia.ColorWHITE)
        for i, t in enumerate(ts): c.drawImage(image(t, .25).makeImageSnapshot(), i % n * w, i // n * h); c.drawString(f"{t:.1f}", i % n * w + 6, i // n * h + 16, font("bold", 15), fill(RED)); c.drawRect(rect(i % n * w, i // n * h, w, h), stroke(INK, 1))
        s.makeImageSnapshot().save(A[0])
    elif cmd == "piece": piece(int(A[0]), int(A[1]), A[2])
    elif cmd == "sound": sound(A[0])
    elif cmd == "captions": sys.argv = ["captions", A[0]]; exec(compile(open(os.path.join(ENGINE, "captions.py")).read(), "captions.py", "exec"), {"__name__": "captions"})
    elif cmd == "subpictures": sub_pictures(A[0])
    elif cmd == "subscribe": sub_over(A[0], float(A[1]), A[2])
    elif cmd == "sub": s = skia.Surface(W, H); G.c = s.getCanvas(); G.c.clear(col(PAPER)); sub_card(float(A[0])); s.makeImageSnapshot().save(A[1])
    elif cmd == "info": print(json.dumps({"total": round(TL.TOTAL * FPS) / FPS, "recorded": sum(c.real for c in TL.order), "clips": {c.id: [round(c.t0, 2), round(c.end, 2)] for c in TL.order}, "starts": [round(s, 2) for s in START]}))
