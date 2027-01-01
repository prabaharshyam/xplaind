"""Drawing kit for xplaind's long lesson videos (engine 2): the engineer's-notebook look, drawn with Skia one frame at a time.
Scenes don't pass time around: G.t is now, G.c is the canvas. A cue is text: "b04:first words" is the moment those words are said in clip b04,
"b04" its start, "b04<" the end of its speech, "b04>" the end of its silence; "+0.3" shifts it and "#2" means the second time they are said."""
import json, math, os, re
import numpy as np, skia
import timeline as TL

W, H = 1920, 1080
HERE = os.path.dirname(os.path.abspath(__file__)); FONTS = os.environ.get("FILM_FONTS", "/tmp/fonts")
PAPER, INK, SOFT, HAIR, WHITE = 0xFFFBFCFA, 0xFF101C1E, 0xFF5D6B6C, 0xFFD3DBDA, 0xFFFFFFFF
DEEP, TEAL, TEALF = 0xFF0F4B50, 0xFF0E7C74, 0xFFDDF0EC
AMBER, AMBERF, INDIGO, INDIGOF = 0xFFB36B05, 0xFFFFE9BC, 0xFF524BA6, 0xFFE8E6F8
MARK, MARKD, RED, REDF, GOLD, GOLDD = 0xFFFFE566, 0xFFE2B800, 0xFFC63D2B, 0xFFFBE2DD, 0xFFF0BD4F, 0xFFA97312
NIGHT, NIGHT2, NTEXT, NDIM = 0xFF10262A, 0xFF1B363B, 0xFFE8F1EF, 0xFF86A3A3
TONES = {"w": (INK, WHITE), "t": (TEAL, TEALF), "a": (AMBER, AMBERF), "i": (INDIGO, INDIGOF), "y": (INK, MARK), "r": (RED, REDF), "d": (SOFT, 0xFFEEF2F1), "n": (NTEXT, NIGHT), "g": (WHITE, DEEP)}
_tf = {k: skia.Typeface.MakeFromFile(os.path.join(FONTS, f)) for k, f in dict(sans="Geist-Medium.ttf", semi="Geist-SemiBold.ttf", bold="Geist-Bold.ttf", mono="GeistMono-Medium.ttf",
    monob="GeistMono-SemiBold.ttf", head="cabinet-grotesk-800.ttf", pen="caveat.ttf").items()}
class G: t = 0.0; c = None; log = None; drift = True
_fc = {}
def font(name, size):
    k = (name, round(size, 1))
    if k not in _fc: f = skia.Font(_tf[name], size); f.setSubpixel(True); f.setEdging(skia.Font.Edging.kAntiAlias); f.setHinting(skia.FontHinting.kNone); _fc[k] = f
    return _fc[k]
def nice(s, f): return s if "mono" in f else s.replace("'", "’").replace("-", "−") if re.fullmatch(r"-\d+(\.\d+)?", s) else s if "mono" in f else s.replace("'", "’")
def tw(s, size, f="sans"): return font(f, size).measureText(nice(s, f))

# ---- time
def clamp(x, a=0.0, b=1.0): return a if x < a else b if x > b else x
def out3(x): x = clamp(x); return 1 - (1 - x) ** 3
def out5(x): x = clamp(x); return 1 - (1 - x) ** 5
def io(x): x = clamp(x); return x * x * x * (x * (6 * x - 15) + 10)
def back(x): x = clamp(x); return 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2          # arrives a little past its place, then settles
def lerp(a, b, p): return a + (b - a) * p
_cue = {}; EARLY = {}          # a scene's own first cue comes a little early, so the camera never arrives at an empty page
def at(cue):
    if isinstance(cue, (int, float)): return cue
    if cue in _cue: return _cue[cue]
    m = re.match(r"^([a-z]\d\d)([<>])?(?::(.*?))?(?:#(\d+))?([+-]\d*\.?\d+)?$", cue); assert m, cue
    c, e, ph, n, sh = m.groups(); s = float(sh or 0)
    t = TL.E(c) if e == "<" else TL.clips[c].t1 if e == ">" else TL.T(c, ph, int(n or 1)) if ph else TL.clips[c].t0 - EARLY.get(c, 0)
    _cue[cue] = t + s; return t + s
def P(cue, d=0.5, f=out3): return f((G.t - at(cue)) / d)
def V(a, b=None, d=0.5, o=0.32): return P(a, d) * (1 if b is None else 1 - io((G.t - at(b) + .28) / o))          # gone just before its replacement comes
def K(v0, *keys):
    """A value that moves: K(start, (cue, value, seconds), ...). Values are numbers or tuples; every move eases in and out."""
    v = v0
    for k in keys:
        p = io((G.t - at(k[0])) / (k[2] if len(k) > 2 else 0.8))
        if p > 0: v = tuple(lerp(a, b, p) for a, b in zip(v, k[1])) if isinstance(v, tuple) else lerp(v, k[1], p)
    return v
def wob(seed=0, amp=4, sp=1.0): return amp * math.sin(G.t * 1.1 * sp + seed * 2.1), amp * math.cos(G.t * 0.87 * sp + seed * 1.3)
def pulse(cue, d=0.9): x = (G.t - at(cue)) / d; return math.sin(math.pi * x) if 0 < x < 1 else 0.0

# ---- paint
def col(c, a=1.0): return skia.Color((c >> 16) & 255, (c >> 8) & 255, c & 255, int(clamp(a) * (c >> 24)))
def mix(c1, c2, p): f = lambda s: int(lerp((c1 >> s) & 255, (c2 >> s) & 255, clamp(p))); return 0xFF000000 | f(16) << 16 | f(8) << 8 | f(0)
def fill(c, a=1.0): return skia.Paint(AntiAlias=True, Color=col(c, a))
def stroke(c, w, a=1.0, dash=None, phase=0):
    p = skia.Paint(AntiAlias=True, Color=col(c, a), Style=skia.Paint.kStroke_Style, StrokeWidth=w, StrokeCap=skia.Paint.kRound_Cap, StrokeJoin=skia.Paint.kRound_Join)
    if dash: p.setPathEffect(skia.DashPathEffect.Make(dash, phase))
    return p
def rect(x, y, w, h): return skia.Rect.MakeXYWH(x, y, w, h)
class grp:
    """Move, scale, turn or fade a group about a point."""
    def __init__(s, x=0, y=0, dx=0, dy=0, z=1.0, r=0.0, a=1.0): s.v = (x, y, dx, dy, z, r, a)
    def __enter__(s):
        x, y, dx, dy, z, r, a = s.v; c = G.c; s.n = c.save() if a > 0.996 else c.saveLayerAlpha(None, int(255 * clamp(a))); c.translate(x + dx, y + dy)
        if r: c.rotate(r)
        if z != 1: c.scale(z, z)
        c.translate(-x, -y); s.old = getattr(G, "alpha", 1.0); G.alpha = s.old * clamp(a)
    def __exit__(s, *_): G.c.restoreToCount(s.n); G.alpha = s.old
class clip:
    def __init__(s, x, y, w, h, r=0): s.v = (x, y, w, h, r)
    def __enter__(s): x, y, w, h, r = s.v; s.n = G.c.save(); G.c.clipRRect(skia.RRect.MakeRectXY(rect(x, y, w, h), r, r), True) if r else G.c.clipRect(rect(x, y, w, h), True)
    def __exit__(s, *_): G.c.restoreToCount(s.n)
def pop(x, y, a, k=0.12, dy=18): return grp(x, y, 0, dy * (1 - a), 1 - k * (1 - back(a)))
def log(kind, x, y, w, h, a, s=""):
    if G.log is not None and a * getattr(G, "alpha", 1.0) > 0.6:
        m = G.c.getTotalMatrix(); r = m.mapRect(rect(x, y, w, h)); cb = G.c.getDeviceClipBounds() if hasattr(G.c, "getDeviceClipBounds") else None
        G.log.append((kind, r.left(), r.top(), r.right(), r.bottom(), s))

# ---- words
def txt(s, x, y, size=40, color=INK, f="sans", al="l", a=1.0, rise=14):
    if a <= 0.004: return 0
    s = nice(s, f); F = font(f, size); w = F.measureText(s); x0 = x if al == "l" else x - w / 2 if al == "c" else x - w
    G.c.drawString(s, x0, y + rise * (1 - a), F, fill(color, a)); log("t", x0, y - size * 0.72, w, size * 0.9, a, s); return w
def head(s, x, y, size=84, color=INK, al="l", cue=None, a=None, f="head", stag=0.05):
    """A headline whose words slide up into place one after another."""
    if a is not None and a <= 0: return
    F = font(f, size); s = nice(s, f); W_ = F.measureText(s); x0 = x if al == "l" else x - W_ / 2 if al == "c" else x - W_; sp = F.measureText(" ")
    t0 = at(cue) if cue is not None else -9; X = x0
    for i, w in enumerate(s.split(" ")):
        p = out5((G.t - t0 - i * stag) / 0.6); ww = F.measureText(w)
        if p > 0:
            with clip(X - size * .1, y - size * 1.0, ww + size * .2, size * 1.34): G.c.drawString(w, X, y + size * 1.1 * (1 - p), F, fill(color, 1 if a is None else a))
            if p > .95: log("t", X, y - size * .72, ww, size * .9, 1 if a is None else a, w)
        X += ww + sp
    return W_
def hand(s, x, y, size=58, color=DEEP, al="l", a=1.0, fade=1.0, r=0):
    """Handwriting, written from left to right."""
    if a <= 0.004 or fade <= 0.004: return 0
    w = tw(s, size, "pen"); x0 = x if al == "l" else x - w / 2 if al == "c" else x - w
    with grp(x0, y, r=r):
        with clip(x0 - 12, y - size * 1.2, (w + 34) * a, size * 1.9): G.c.drawString(nice(s, "pen"), x0, y, font("pen", size), fill(color, fade))
        if a > .97: log("t", x0, y - size * .6, w, size * .75, fade, s)
    return w
def rich(parts, x, y, size=40, al="l", a=1.0, rise=14):
    """parts: (text, colour, font)"""
    ws = [tw(p[0], size, p[2]) for p in parts]; X = x if al == "l" else x - sum(ws) / 2 if al == "c" else x - sum(ws); xs = []
    for p, w in zip(parts, ws): txt(p[0], X, y, size, p[1], p[2], a=a, rise=rise); xs.append((X, w)); X += w
    return xs
def typed(s, x, y, size=40, color=INK, f="mono", cue=0, cps=26, caret=True, a=1.0, hold=1.2, lead=.4):
    """Text typed letter by letter, with a caret."""
    n = int(clamp((G.t - at(cue)) * cps, 0, len(s))); w = font(f, size).measureText(s[:n])
    if n: G.c.drawString(s[:n], x, y, font(f, size), fill(color, a)); log("t", x, y - size * .72, w, size * .9, a, s[:n])
    if caret and at(cue) - lead < G.t < at(cue) + len(s) / cps + hold and (n < len(s) or int(G.t * 1.9) % 2 == 0): G.c.drawRect(rect(x + w + 3, y - size * .78, max(3, size * .09), size), fill(color, a))
    return w
def lines(ls, x, y, size=40, lh=1.35, **k):
    for i, l in enumerate(ls): txt(l, x, y + i * size * lh, size, **k)
def count(v, digits=0): return f"{v:,.{digits}f}"

# ---- surfaces
def card(x, y, w, h, tone="w", a=1.0, r=16, sw=3, hard=None, soft=True, fillc=None, edge=None, spring=True):
    """A panel. hard = colour of the notebook-tab shadow; soft = a faint shadow under it."""
    if a <= 0.004: return
    st, fl = TONES[tone]; st = edge or (st if tone not in "ng" else fl); fl = fillc or fl
    with (pop(x + w / 2, y + h / 2, a) if spring else grp()):
        if soft:
            for i, (d, k) in enumerate(((22, .018), (15, .022), (9, .026), (4, .03))): G.c.drawRoundRect(rect(x - d * .5, y + 8 - d * .2, w + d, h + d), r + d * .5, r + d * .5, fill(DEEP, a * k))
        lay = a < .995          # a fading card fades as one picture, so its dark edge never shows through it
        if lay: G.c.saveLayerAlpha(rect(x - 8, y - 8, w + 28, h + 28), int(255 * a))
        if hard: G.c.drawRoundRect(rect(x + 9, y + 9, w, h), r, r, fill(hard))
        G.c.drawRoundRect(rect(x, y, w, h), r, r, fill(fl))
        if sw: G.c.drawRoundRect(rect(x, y, w, h), r, r, stroke(st, sw))
        if lay: G.c.restore()
        log("b", x, y, w, h, a)
def chip(s, cx, cy, size=40, tone="w", a=1.0, w=None, hard=None, f="semi", icon=None, h=None, r=14):
    """A word on a tab. Returns its width."""
    if w: size = min(size, (w - 30) / (tw(s, 1, f) + (1.5 if icon else 0)))
    iw = size * 1.5 if icon else 0; w = w or tw(s, size, f) + size * 1.3 + iw; h = h or size * 1.9
    if a <= 0.004: return w
    if hard is None and tone == "w": hard = DEEP
    with pop(cx, cy, a):
        card(cx - w / 2, cy - h / 2, w, h, tone, min(1, a * 1.3), r, hard=hard, soft=False, spring=False)
        if icon: ic(icon, cx - w / 2 + size * 1.15, cy, size * 1.1, min(1, a), TONES[tone][0])
        txt(s, cx + iw / 2, cy + size * .35, size, TONES[tone][0], f, "c", min(1, a), rise=0)
    return w
def num(s, cx, cy, tone="y", a=1.0, w=112, h=80, size=44, f="bold", r=12):
    if a <= 0.004: return
    with pop(cx, cy, a): card(cx - w / 2, cy - h / 2, w, h, tone, min(1, a * 1.3), r, soft=False, spring=False); txt(s, cx, cy + size * .35, size, TONES[tone][0], f, "c", a, rise=0)
def marker(x, y, w, h, a, color=MARK, al=.85):
    if a > 0:
        p = skia.Path(); r = w * a; p.moveTo(x - 7, y + 4); p.lineTo(x + r + 7, y - 2); p.lineTo(x + r + 3, y + h - 2); p.lineTo(x - 10, y + h + 3); p.close(); G.c.drawPath(p, fill(color, al))
def bar(x, y, w, h, p=1.0, tone="y", a=1.0, r=6, edge=True):
    if a <= .004 or p <= 0: return
    st, fl = TONES[tone]; G.c.drawRoundRect(rect(x, y, max(w * p, 2), h), r, r, fill(fl, a)); 
    if edge: G.c.drawRoundRect(rect(x, y, max(w * p, 2), h), r, r, stroke(st, 3, a))
def vbar(x, base, w, h, p=1.0, tone="y", a=1.0, r=6):
    if a <= .004 or p <= 0: return
    st, fl = TONES[tone]; hh = max(h * p, 2); G.c.drawRoundRect(rect(x, base - hh, w, hh), r, r, fill(fl, a)); G.c.drawRoundRect(rect(x, base - hh, w, hh), r, r, stroke(st, 3, a))
def window(x, y, w, h, title="", a=1.0, dark=False, icon=None):
    """An app window; dark for a terminal or an editor."""
    if a <= .004: return
    tone = "n" if dark else "w"
    card(x, y, w, h, tone, a, 20, sw=0 if dark else 3, edge=INK)
    with pop(x + w / 2, y + h / 2, a):
        G.c.drawLine(x, y + 64, x + w, y + 64, stroke(NIGHT2 if dark else HAIR, 3, a))
        for i, k in enumerate((0xFFE58A7B, 0xFFF0C766, 0xFF7CC0A8)): G.c.drawCircle(x + 36 + 32 * i, y + 32, 9, fill(k, a))
        txt(title, x + w / 2, y + 43, 30, NDIM if dark else SOFT, "sans", "c", a, rise=0)
def bubble(x, y, w, h, tone="w", a=1.0, side="l", spring=True):
    """A chat bubble with a small tail."""
    if a <= .004: return
    st, fl = TONES[tone]; st = fl if tone in "ng" else st
    with (pop(x if side == "l" else x + w, y + h, a, .2) if spring else grp()):
        G.c.drawRoundRect(rect(x + 5, y + 8, w, h), 30, 30, fill(DEEP, .07 * a)); p = skia.Path(); tx = x + 34 if side == "l" else x + w - 34; s = -1 if side == "l" else 1
        p.moveTo(tx - 16, y + h - 3); p.quadTo(tx + s * 8, y + h + 14, tx + s * 32, y + h + 24); p.quadTo(tx + s * 26, y + h + 4, tx + 20, y + h - 3); p.close()
        G.c.drawRoundRect(rect(x, y, w, h), 30, 30, fill(fl, a)); G.c.drawRoundRect(rect(x, y, w, h), 30, 30, stroke(st, 3, a)); G.c.drawPath(p, fill(fl, a))
        q = skia.Path(); q.moveTo(tx - 16, y + h); q.quadTo(tx + s * 8, y + h + 14, tx + s * 32, y + h + 24); q.quadTo(tx + s * 26, y + h + 4, tx + 20, y + h); G.c.drawPath(q, stroke(st, 3, a)); log("b", x, y, w, h, a)

# ---- lines
def trim(path, a, color, w, fade=1.0, dash=None, phase=0):
    if a <= .004: return None
    m = skia.PathMeasure(path, False); L = m.getLength(); s = skia.Path(); m.getSegment(0, max(L * clamp(a), .1), s, True); G.c.drawPath(s, stroke(color, w, fade, dash, phase)); return m, L * clamp(a)
def curve(x0, y0, x1, y1, bend=0.0):
    p = skia.Path(); p.moveTo(x0, y0); p.quadTo((x0 + x1) / 2 - (y1 - y0) * bend, (y0 + y1) / 2 + (x1 - x0) * bend, x1, y1); return p
def _pt(m, d): p, t = m.getPosTan(d); g = lambda v, n: getattr(v, n)() if callable(getattr(v, n)) else getattr(v, n); return g(p, "x"), g(p, "y"), math.atan2(g(t, "y"), g(t, "x"))
def along(path, p): m = skia.PathMeasure(path, False); return _pt(m, m.getLength() * clamp(p))
def arrow(x0, y0, x1, y1, a=1.0, color=INK, w=5, bend=0.0, hd=17, dash=None, fade=1.0, path=None):
    if a <= .01 or fade <= .01: return
    P_ = path or curve(x0, y0, x1, y1, bend); m = skia.PathMeasure(P_, False); L = m.getLength() * clamp(a); s = skia.Path(); m.getSegment(0, max(L - hd * .7, .1), s, True); G.c.drawPath(s, stroke(color, w, fade, dash))
    px, py, d = _pt(m, L); h = skia.Path(); h.moveTo(px, py)
    for k in (.42, -.42): h.lineTo(px - hd * 1.5 * math.cos(d + k), py - hd * 1.5 * math.sin(d + k))
    h.close(); G.c.drawPath(h, fill(color, fade))
def flow(path, a=1.0, color=TEAL, w=5, n=3, r=8, sp=.35, fade=1.0, dots=True):
    """A connection with small dots travelling along it."""
    if a <= .01 or fade <= .01: return
    trim(path, a, mix(color, PAPER, .45), w, fade); m = skia.PathMeasure(path, False); L = m.getLength()
    if dots and a > .98:
        for i in range(n): u = (G.t * sp + i / n) % 1; x, y, _ = _pt(m, L * u); G.c.drawCircle(x, y, r, fill(color, fade * min(1, 8 * u, 8 * (1 - u))))
def line(x0, y0, x1, y1, a=1.0, color=INK, w=3, dash=None, fade=1.0):
    if a > .004: G.c.drawLine(x0, y0, lerp(x0, x1, a), lerp(y0, y1, a), stroke(color, w, fade, dash))
def cross(cx, cy, r, a, w=9, color=RED): line(cx - r, cy - r, cx + r, cy + r, clamp(a * 2), color, w); line(cx + r, cy - r, cx - r, cy + r, clamp(a * 2 - 1), color, w)
def tick(cx, cy, r, a, color=TEAL, w=9): p = skia.Path(); p.moveTo(cx - r, cy); p.lineTo(cx - r * .25, cy + r * .7); p.lineTo(cx + r, cy - r * .8); trim(p, a, color, w)
def mark(cx, cy, ok, a, r=30):
    """A round yes or no stamp."""
    if a <= .004: return
    k = TEAL if ok else RED
    with pop(cx, cy, a, .5, 0): G.c.drawCircle(cx, cy, r, fill(k, min(1, a * 1.5))); (tick if ok else cross)(cx, cy, r * (.42 if ok else .32), clamp(a * 1.6 - .5), color=WHITE, w=max(4, r * .17))
def loop(cx, cy, rx, ry, a, color=RED, w=5, fade=1.0):
    """A pen loop drawn round something."""
    if a <= 0 or fade <= 0: return
    p = skia.Path(); n = 72
    for i in range(int(n * a) + 1): u = -2.2 + i / n * 6.7; k = 1 + .035 * math.sin(3 * u); x, y = cx + rx * k * math.cos(u), cy + ry * k * math.sin(u); (p.moveTo if i == 0 else p.lineTo)(x, y)
    G.c.drawPath(p, stroke(color, w, fade))
def under(x, y, w, a, color=RED, sw=6):
    """A quick pen line under something."""
    if a <= 0: return
    p = skia.Path(); p.moveTo(x, y); p.cubicTo(x + w * .3, y - 7, x + w * .6, y + 7, x + w, y - 3); trim(p, a, color, sw)
def brace(x0, x1, y, a, h=20, color=INK, up=True, w=4):
    s = -1 if up else 1; m = (x0 + x1) / 2; line(m, y, lerp(m, x0, a), y, 1, color, w); line(m, y, lerp(m, x1, a), y, 1, color, w)
    if a > .95: line(x0, y, x0, y - s * h, 1, color, w); line(x1, y, x1, y - s * h, 1, color, w)
def spark(cx, cy, cue, r=90, color=GOLDD, n=10, w=6):
    x = (G.t - at(cue)) / .7
    if 0 < x < 1:
        for i in range(n): u = 2 * math.pi * i / n + .2; r1 = r * (.55 + .6 * out3(x)); L = r * .28 * (1 - x); G.c.drawLine(cx + r1 * math.cos(u), cy + r1 * math.sin(u), cx + (r1 + L) * math.cos(u), cy + (r1 + L) * math.sin(u), stroke(color, w, 1 - x))

# ---- icons (lucide, ISC licence; the outlines are in icons.json)
_ij = json.load(open(os.path.join(HERE, "icons.json"))); _ip = {}
def _dpath(d):
    tk = re.findall(r"[a-zA-Z]|[-+]?(?:\d+\.\d*|\.\d+|\d+)(?:e[-+]?\d+)?", d); p = skia.Path(); i = 0; x = y = sx = sy = cx = cy = 0.0; cmd = prev = ""
    # arc flags can be glued together ("0 0 1-2"), so arcs are read from the raw text
    pos = [m for m in re.finditer(r"[a-zA-Z][^a-zA-Z]*", d)]
    for m in pos:
        C = m[0][0]; body = m[0][1:]; rel = C.islower(); K_ = C.upper(); prev = ""
        if K_ == "A":
            v = []
            for q in re.finditer(r"\s*,?\s*([-+]?(?:\d+\.?\d*|\.\d+))[\s,]*([-+]?(?:\d+\.?\d*|\.\d+))[\s,]*([-+]?(?:\d+\.?\d*|\.\d+))[\s,]*([01])[\s,]*([01])[\s,]*([-+]?(?:\d+\.?\d*|\.\d+))[\s,]*([-+]?(?:\d+\.?\d*|\.\d+))", body): v.append([float(z) for z in q.groups()])
            for rx, ry, ro, la, sw, ex, ey in v:
                if rel: ex += x; ey += y
                p.arcTo(rx, ry, ro, skia.Path.kLarge_ArcSize if la else skia.Path.kSmall_ArcSize, skia.PathDirection.kCW if sw else skia.PathDirection.kCCW, ex, ey); x, y = ex, ey
            last = "A"; cx, cy = x, y; continue
        n = [float(z) for z in re.findall(r"[-+]?(?:\d+\.\d*|\.\d+|\d+)", body)]; k = {"M": 2, "L": 2, "H": 1, "V": 1, "C": 6, "S": 4, "Q": 4, "T": 2, "Z": 0}[K_]
        if K_ == "Z": p.close(); x, y = sx, sy; last = "Z"; continue
        for j in range(0, len(n), k):
            q = n[j:j + k]
            if K_ == "H": x = q[0] + (x if rel else 0); p.lineTo(x, y); last = "L"; continue
            if K_ == "V": y = q[0] + (y if rel else 0); p.lineTo(x, y); last = "L"; continue
            if rel: q = [z + (x if h % 2 == 0 else y) for h, z in enumerate(q)]
            if K_ == "M" and j == 0: x, y = q; sx, sy = x, y; p.moveTo(x, y); last = "M"
            elif K_ in "ML": x, y = q; p.lineTo(x, y); last = "L"
            elif K_ == "C": p.cubicTo(*q); cx, cy = q[2:4]; x, y = q[4:]; last = "C"
            elif K_ == "S": a = (2 * x - cx, 2 * y - cy) if last == "C" else (x, y); p.cubicTo(*a, *q); cx, cy = q[:2]; x, y = q[2:]; last = "C"
            elif K_ == "Q": p.quadTo(*q); cx, cy = q[:2]; x, y = q[2:]; last = "Q"
            elif K_ == "T": cx, cy = (2 * x - cx, 2 * y - cy) if last == "Q" else (x, y); p.quadTo(cx, cy, *q); x, y = q; last = "Q"
    return p
def _icon(n):
    if n not in _ip:
        ps = []
        for t, o in _ij[n]:
            g = lambda k, d=0.0: float(o.get(k, d)); p = skia.Path()
            if t == "path": p = _dpath(o["d"])
            elif t == "circle": p.addCircle(g("cx"), g("cy"), g("r"))
            elif t == "ellipse": p.addOval(skia.Rect(g("cx") - g("rx"), g("cy") - g("ry"), g("cx") + g("rx"), g("cy") + g("ry")))
            elif t == "rect": r = g("rx", o.get("ry", 0)); p.addRoundRect(rect(g("x"), g("y"), g("width"), g("height")), r, r)
            elif t == "line": p.moveTo(g("x1"), g("y1")); p.lineTo(g("x2"), g("y2"))
            else:
                z = [float(q) for q in re.findall(r"[-\d.]+", o["points"])]; p.moveTo(z[0], z[1]); [p.lineTo(z[i], z[i + 1]) for i in range(2, len(z), 2)]
                if t == "polygon": p.close()
            ps.append(p)
        _ip[n] = ps
    return _ip[n]
def ic(name, cx, cy, s=64, a=1.0, color=INK, sw=None, fade=1.0):
    """An icon that draws itself as a goes from 0 to 1."""
    if a <= .004 or fade <= .004: return
    n = G.c.save(); G.c.translate(cx - s / 2, cy - s / 2); G.c.scale(s / 24, s / 24)
    for p in _icon(name):
        if a > .985: G.c.drawPath(p, stroke(color, sw or 1.9, fade)); continue
        it = skia.PathMeasure(p, False)
        while True:
            L = it.getLength()
            if L > 0: q = skia.Path(); it.getSegment(0, max(L * a, .01), q, True); G.c.drawPath(q, stroke(color, sw or 1.9, fade))
            if not it.nextContour(): break
    G.c.restoreToCount(n)
def disc(name, cx, cy, r=56, a=1.0, tone="t", color=None):
    """An icon on a round coloured spot."""
    if a <= .004: return
    st, fl = TONES[tone]
    with pop(cx, cy, a, .35, 10): G.c.drawCircle(cx, cy, r, fill(fl, min(1, a * 1.5))); G.c.drawCircle(cx, cy, r, stroke(color or st, 3, a)) if tone != "g" else None; ic(name, cx, cy, r * 1.08, clamp(a * 1.4 - .3), color or st)

# ---- people
PEOPLE = dict(asha=(0xFFC98E68, 0xFF2B2024, TEAL, "bun"), sam=(0xFFE8B690, 0xFF6A4329, 0xFF3E6FA8, "short"), maria=(0xFFDDA57C, 0xFF4A2B1F, 0xFFC9674E, "long"), divya=(0xFFB87A55, 0xFF1E1A1D, 0xFFB36B05, "braid"),
    lucas=(0xFFEDC09C, 0xFF3A2A22, 0xFF0F4B50, "curly"), tom=(0xFFF0C8A6, 0xFFB5793B, 0xFF5D6B6C, "short"), nina=(0xFF8E5B3F, 0xFF201719, INDIGO, "long"), leo=(0xFFA86F4B, 0xFF221A1A, 0xFF2F7F6A, "curly"), sana=(0xFFD49C74, 0xFF2A1C1A, 0xFF8A4B86, "bun"),
    desk=(0xFFCB9470, 0xFF55443A, 0xFF524BA6, "short"), new=(0xFFE3B48E, 0xFF2D2A33, 0xFFE2B800, "curly"),
    meena=(0xFFBE8860, 0xFF1F1719, INDIGO, "long"), ravi=(0xFFA9714C, 0xFF1C1716, 0xFFB36B05, "short"), imran=(0xFFC08A62, 0xFF241A18, 0xFF2F7F6A, "short"), priya=(0xFFB57B54, 0xFF1B1517, 0xFFC9674E, "braid"), jonas=(0xFFF1CBAA, 0xFFC79A4B, 0xFF3E6FA8, "short"), boss=(0xFFB98560, 0xFF8E9496, 0xFF33424A, "short"))
def person(who, cx, cy, s=200, a=1.0, mood="calm", look=0.0, talk=False, ring=True, bg=None, glasses=None, tilt=0):
    """A bust in a round window. mood: calm, glad, oh, sad. look: -1 left to 1 right."""
    if a <= .004: return
    skin, hair, shirt, style = PEOPLE[who]; c = G.c; sd = sum(map(ord, who)); shade = mix(skin, INK, .16)
    with pop(cx, cy, a, .25, 14):
        n = c.save() if a > .98 else c.saveLayerAlpha(None, int(255 * a)); c.translate(cx, cy); c.scale(s / 200, s / 200)
        bgc = bg or mix(shirt, PAPER, .8); c.drawCircle(0, 0, 100, fill(bgc)); pth = skia.Path(); pth.addCircle(0, 0, 100); m = c.save(); c.clipPath(pth, True)
        bob = 1.6 * math.sin(G.t * 1.7 + sd); c.translate(0, bob); hx = look * 5
        if style == "long": c.drawRoundRect(rect(-52 + hx * .4, -52, 104, 118), 46, 46, fill(hair))
        if style == "braid": c.drawRoundRect(rect(28 + hx * .4, -10, 24, 96), 12, 12, fill(hair)); [c.drawLine(30 + hx * .4, 14 + 18 * i, 50 + hx * .4, 22 + 18 * i, stroke(mix(hair, WHITE, .25), 2.5)) for i in range(4)]
        if style == "bun": c.drawCircle(hx * .6, -72, 21, fill(hair))
        b = skia.Path(); b.moveTo(-78, 110); b.cubicTo(-76, 62, -50, 52, -20, 48); b.lineTo(20, 48); b.cubicTo(50, 52, 76, 62, 78, 110); b.close(); c.drawPath(b, fill(shirt))
        c.drawRoundRect(rect(-16, 22, 32, 40), 14, 14, fill(shade)); q = skia.Path(); q.moveTo(-24, 47); q.quadTo(0, 72, 24, 47); q.lineTo(16, 44); q.quadTo(0, 60, -16, 44); q.close(); c.drawPath(q, fill(mix(shirt, WHITE, .35)))
        c.save(); c.rotate(tilt + 1.2 * math.sin(G.t * .9 + sd)); c.drawOval(skia.Rect(-42 + hx * .3, -54, 42 + hx * .3, 42), fill(skin)); [c.drawCircle(k * 42 + hx * .1, -2, 9, fill(skin)) for k in (-1, 1)]
        h = skia.Path()
        if style == "short": h.moveTo(-45, -8); h.cubicTo(-52, -72, 52, -76, 45, -8); h.cubicTo(38, -30, 26, -38, 6 + hx, -36); h.cubicTo(-14, -34, -34, -34, -45, -8)
        elif style in ("bun", "braid"): h.moveTo(-45, 0); h.cubicTo(-54, -74, 54, -74, 45, 0); h.cubicTo(42, -26, 20, -40, 2 + hx, -44); h.cubicTo(-18, -38, -42, -26, -45, 0)
        elif style == "long": h.moveTo(-47, 12); h.cubicTo(-58, -78, 58, -78, 47, 12); h.cubicTo(44, -20, 32, -36, -12 + hx, -40); h.cubicTo(-26, -28, -42, -18, -47, 12)
        else: [c.drawCircle(x, y, r, fill(hair)) for x, y, r in ((-38, -30, 17), (-26, -48, 19), (-4, -57, 20), (18, -53, 19), (35, -38, 17), (43, -20, 12), (-45, -14, 11))]
        h.close(); c.drawPath(h, fill(hair))
        bl = (G.t * .97 + sd * .37) % 3.9; op = .12 if bl < .12 else 1
        for k in (-1, 1):
            ex = k * 16 + hx; c.save(); c.translate(ex, -4); c.scale(1, op); c.drawCircle(0, 0, 5.2 if mood != "oh" else 6.2, fill(INK)); c.drawCircle(1.6, -1.8, 1.6, fill(WHITE)); c.restore()
            by = -19 - (5 if mood == "oh" else 0); q_ = 3 if mood == "sad" else 0; c.drawLine(ex - 8, by - k * q_, ex + 8, by + k * q_, stroke(hair, 3.4))
        c.drawLine(hx + 2, 3, hx + 4, 12, stroke(shade, 3)); mth = skia.Path(); my = 23; o = .5 + .5 * math.sin(G.t * 15) * math.sin(G.t * 6.1 + 1) if talk else 0
        if talk: c.drawOval(skia.Rect(-9 + hx, my - 2 - 3 * o, 9 + hx, my + 3 + 6 * o), fill(0xFF7A2E2A))
        elif mood == "oh": c.drawOval(skia.Rect(-6 + hx, my - 4, 6 + hx, my + 9), fill(0xFF7A2E2A))
        else: d = {"calm": 5, "glad": 12, "sad": -6}[mood]; mth.moveTo(-11 + hx, my - d * .3); mth.quadTo(hx, my + d, 11 + hx, my - d * .3); c.drawPath(mth, stroke(0xFF7A2E2A, 3.6))
        if glasses or (glasses is None and who == "sam"): [c.drawRoundRect(rect(k * 16 + hx - 12, -15, 24, 21), 8, 8, stroke(INK, 2.8)) for k in (-1, 1)]; c.drawLine(hx - 4, -6, hx + 4, -6, stroke(INK, 2.8))
        c.restore(); c.restoreToCount(m)
        if ring: c.drawCircle(0, 0, 100, stroke(INK, 3))
        c.restoreToCount(n)

# ---- the pause to think
def ghost(x, y, w, h, a, r=18):
    """A dashed outline that says: something is coming here."""
    if a > .004: G.c.drawRoundRect(rect(x, y, w, h), r, r, stroke(mix(HAIR, SOFT, .25), 3, a, (14, 14), -G.t * 14))
def soon(x, y, w, h, a, b, r=18):
    """A place kept free from cue a until cue b, so the page never looks empty while the voice is on its way there."""
    ghost(x, y, w, h, P(a, .6) * (1 - P(b, .3)), r)
def guess(cid, x=1640, y=915, label="your guess?"):
    """A quiet countdown while the viewer thinks: from the end of the clip's speech to the end of its silence."""
    a, b = at(cid + "<") + .15, at(cid + ">") - .05
    if not a < G.t < b + .4: return
    k = P(a, .4) * (1 - io((G.t - b + .3) / .3)); p = clamp((G.t - a) / (b - a)); w = tw(label, 54, "pen") + 170; X = x - w / 2
    with pop(x, y, k): 
        G.c.drawRoundRect(rect(X, y - 52, w, 104), 52, 52, fill(WHITE, k)); G.c.drawRoundRect(rect(X, y - 52, w, 104), 52, 52, stroke(HAIR, 3, k)); hand(label, X + 116, y + 17, 54, DEEP, a=1, fade=k)
        G.c.drawCircle(X + 58, y, 29, stroke(HAIR, 8, k)); A = skia.Path(); A.addArc(rect(X + 29, y - 29, 58, 58), -90 + 360 * p, 359.9 * (1 - p)); G.c.drawPath(A, stroke(TEAL, 8, k))
def pill(s, x, y, a=1.0, size=30, tone="d"): chip(s, x + (tw(s, size, "sans") + size * 1.3) / 2, y, size, tone, a, f="sans", r=size)
def example(a=1.0, s="a made-up example", x=1790, y=170):
    if a > 0: txt(s, x, y, 28, SOFT, "sans", "r", a)
