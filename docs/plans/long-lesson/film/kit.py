"""Drawing kit for the long lesson videos: xplaind's engineer's-notebook look, drawn with Skia, one frame at a time.
Every helper takes `a` (0 to 1), how far the thing has arrived. Colour has one meaning throughout:
amber = query (a note), teal = key (a badge), indigo = value (a parcel), yellow marker = score or share."""
import json, math, os, re, sys
import numpy as np, skia

W, H, FPS = 1920, 1080, 30
HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.environ.get("FILM_FONTS", "/tmp/fonts")
PAPER, INK, SOFT, HAIR = 0xFFFBFCFA, 0xFF101C1E, 0xFF5D6B6C, 0xFFD3DBDA
DEEP, TEAL, TEALF = 0xFF0F4B50, 0xFF0E7C74, 0xFFDDF0EC
AMBER, AMBERF, INDIGO, INDIGOF = 0xFFB36B05, 0xFFFFE9BC, 0xFF524BA6, 0xFFE8E6F8
MARK, MARKD, RED, REDF, GOLD, GOLDD = 0xFFFFE566, 0xFFE2B800, 0xFFC63D2B, 0xFFFBE2DD, 0xFFF0BD4F, 0xFFA97312
TONES = {"q": (AMBER, AMBERF), "k": (TEAL, TEALF), "v": (INDIGO, INDIGOF), "s": (INK, MARK), "w": (INK, 0xFFFFFFFF), "r": (RED, REDF), "d": (SOFT, 0xFFEEF2F1)}
_tf = {k: skia.Typeface.MakeFromFile(os.path.join(FONTS, f)) for k, f in dict(
    sans="Geist-Medium.ttf", semi="Geist-SemiBold.ttf", bold="Geist-Bold.ttf", mono="GeistMono-Medium.ttf", monob="GeistMono-SemiBold.ttf",
    head="cabinet-grotesk-800.ttf", pen="caveat.ttf").items()}
_fc = {}
def font(name, size):
    k = (name, round(size, 1))
    if k not in _fc:
        f = skia.Font(_tf[name], size); f.setSubpixel(True); f.setEdging(skia.Font.Edging.kAntiAlias); f.setHinting(skia.FontHinting.kNone); _fc[k] = f
    return _fc[k]
def tw(s, size, f="sans"):
    if "mono" not in f: s = s.replace("'", "’")
    return font(f, size).measureText(s)

# ---- time
def clamp(x, a=0.0, b=1.0): return a if x < a else b if x > b else x
def ease(x): x = clamp(x); return 1 - (1 - x) ** 3
def io(x): x = clamp(x); return x * x * (3 - 2 * x)
def on(t, t0, d=0.38): return ease((t - t0) / d)
def vis(t, t0, t1=None, d=0.38): return on(t, t0, d) * (1 if t1 is None else 1 - io((t - t1) / 0.3))
def lerp(a, b, p): return a + (b - a) * p

# ---- paint
def col(c, a=1.0): return skia.Color((c >> 16) & 255, (c >> 8) & 255, c & 255, int(clamp(a) * (c >> 24)))
def mix(c1, c2, p):
    f = lambda s: int(lerp((c1 >> s) & 255, (c2 >> s) & 255, p)); return 0xFF000000 | f(16) << 16 | f(8) << 8 | f(0)
def fill(c, a=1.0): return skia.Paint(AntiAlias=True, Color=col(c, a))
def pen_(c, w, a=1.0, dash=None):
    p = skia.Paint(AntiAlias=True, Color=col(c, a), Style=skia.Paint.kStroke_Style, StrokeWidth=w, StrokeCap=skia.Paint.kRound_Cap, StrokeJoin=skia.Paint.kRound_Join)
    if dash: p.setPathEffect(skia.DashPathEffect.Make(dash, 0))
    return p

class pop:
    """Scale a little and rise a little around a centre while arriving."""
    def __init__(s, c, x, y, a, k=0.08, dy=14): s.c, s.x, s.y, s.a, s.k, s.dy = c, x, y, a, k, dy
    def __enter__(s):
        s.c.save(); z = 1 - s.k * (1 - s.a); s.c.translate(s.x, s.y + s.dy * (1 - s.a)); s.c.scale(z, z); s.c.translate(-s.x, -s.y)
    def __exit__(s, *_): s.c.restore()

def text(c, s, x, y, size=40, color=INK, f="sans", al="l", a=1.0, rise=True):
    if "mono" not in f: s = s.replace("'", "’")
    if a <= 0.004: return 0
    F = font(f, size); w = F.measureText(s)
    x0 = x if al == "l" else x - w / 2 if al == "c" else x - w
    c.drawString(s, x0, y + (10 * (1 - a) if rise else 0), F, fill(color, a)); return w
def rich(c, parts, x, y, size=40, al="l", a=1.0):
    """parts: (text, colour, font[, scale, lift])"""
    ws = [tw(p[0], size * (p[3] if len(p) > 3 else 1), p[2]) for p in parts]
    x0 = x if al == "l" else x - sum(ws) / 2 if al == "c" else x - sum(ws)
    for p, w in zip(parts, ws):
        z = p[3] if len(p) > 3 else 1
        text(c, p[0], x0, y - (p[4] * size if len(p) > 4 else 0), size * z, p[1], p[2], a=a); x0 += w
def pen(c, s, x, y, size=58, color=DEEP, al="l", a=1.0):
    """Handwriting, written from left to right."""
    if a <= 0.004: return
    w = tw(s, size, "pen"); x0 = x if al == "l" else x - w / 2 if al == "c" else x - w
    c.save(); c.clipRect(skia.Rect(x0 - 10, y - size * 1.2, x0 - 10 + (w + 30) * a, y + size * 0.6)); text(c, s, x0, y, size, color, "pen", rise=False); c.restore()
def marker(c, x, y, w, h, a, color=MARK):
    if a > 0:
        p = skia.Path(); r = w * a; p.moveTo(x - 6, y + 4); p.lineTo(x + r + 6, y - 2); p.lineTo(x + r + 2, y + h - 2); p.lineTo(x - 9, y + h + 3); p.close(); c.drawPath(p, fill(color, 0.85))

def box(c, x, y, w, h, tone="w", a=1.0, r=14, sw=3, shadow=None, stroke=None, fillc=None):
    if a <= 0.004: return
    st, fl = TONES[tone]; st = stroke or st; fl = fillc or fl
    with pop(c, x + w / 2, y + h / 2, a):
        R = skia.Rect.MakeXYWH(x, y, w, h)
        if shadow: c.drawRoundRect(skia.Rect.MakeXYWH(x + 9, y + 9, w, h), r, r, fill(shadow, a))
        c.drawRoundRect(R, r, r, fill(fl, a)); c.drawRoundRect(R, r, r, pen_(st, sw, a))
def tab(c, s, cx, cy, a=1.0, size=40, tone="w", w=None, shadow=DEEP, h=None):
    """A word, as a notebook tab. Returns its width."""
    w = w or tw(s, size, "semi") + 52; h = h or size * 1.85
    box(c, cx - w / 2, cy - h / 2, w, h, tone, a, shadow=shadow)
    text(c, s, cx, cy + size * 0.35, size, TONES[tone][0], "semi", "c", a); return w
def num(v):
    s = ("%g" % v) if not isinstance(v, str) else v; return s.replace("-", "−")
def cells(c, x, y, vals, tone, a=1.0, cw=104, ch=78, size=42, each=None, hot=None):
    """A short list of numbers. each: arrival of each number; hot: strength of a highlight per cell. (x, y) is top left."""
    st, fl = TONES[tone]
    if a <= 0.004: return
    with pop(c, x + cw * len(vals) / 2, y + ch / 2, a):
        c.drawRoundRect(skia.Rect.MakeXYWH(x, y, cw * len(vals), ch), 10, 10, fill(fl, a))
        for i, v in enumerate(vals):
            if hot and hot[i] > 0: c.drawRect(skia.Rect.MakeXYWH(x + i * cw + 2, y + 2, cw - 4, ch - 4), fill(MARK, a * hot[i]))
            if i: c.drawLine(x + i * cw, y, x + i * cw, y + ch, pen_(st, 2.5, a))
            e = a if each is None else a * each[i]
            text(c, num(v), x + (i + 0.5) * cw, y + ch / 2 + size * 0.35, size, st, "semi", "c", e)
        c.drawRoundRect(skia.Rect.MakeXYWH(x, y, cw * len(vals), ch), 10, 10, pen_(st, 3, a))
def sbox(c, s, cx, cy, a=1.0, w=112, h=78, size=42, tone="s"):
    box(c, cx - w / 2, cy - h / 2, w, h, tone, a, r=10); text(c, s, cx, cy + size * 0.35, size, TONES[tone][0], "bold", "c", a)

def shade(seed, n): return np.random.default_rng(seed).random(n) * 0.85 + 0.08
def strip(c, x, y, w, h, n, seed, tone="d", a=1.0, wipe=1.0, sw=2.5, vals=None):
    """A long list of numbers as shaded squares."""
    if a <= 0.004: return
    st, fl = {"q": (AMBER, 0xFFFFF3DA), "k": (TEAL, 0xFFEAF6F3), "v": (INDIGO, 0xFFF1F0FB), "d": (0xFF2F4A4D, 0xFFF1F5F4), "s": (MARKD, 0xFFFFFBE3)}[tone]
    v = shade(seed, n) if vals is None else vals; cw = w / n; k = int(round(n * wipe))
    for i in range(k): c.drawRect(skia.Rect.MakeXYWH(x + i * cw, y, cw + 0.6, h), fill(mix(fl, st, float(v[i]) * 0.85), a))
    c.drawRect(skia.Rect.MakeXYWH(x, y, w * k / n, h), pen_(INK, sw, a))
def table(c, x, y, w, h, rows, cols, seed, tone, a=1.0, wipe=1.0):
    for r in range(rows):
        p = clamp(wipe * rows - r); 
        if p > 0: strip(c, x, y + r * h / rows, w, h / rows, cols, seed + r, tone, a * p, sw=0.01)
    c.drawRect(skia.Rect.MakeXYWH(x, y, w, h * clamp(wipe)), pen_(INK, 3, a * min(1, wipe * 5)))

def arrow(c, x0, y0, x1, y1, a=1.0, color=INK, w=5, bend=0.0, head=17, dash=None, fade=1.0):
    if a <= 0.01: return
    mx, my = (x0 + x1) / 2 - (y1 - y0) * bend, (y0 + y1) / 2 + (x1 - x0) * bend
    P = skia.Path(); P.moveTo(x0, y0); P.quadTo(mx, my, x1, y1); m = skia.PathMeasure(P, False); L = m.getLength() * a
    seg = skia.Path(); m.getSegment(0, max(L - head * 0.7, 0.1), seg, True); c.drawPath(seg, pen_(color, w, fade, dash))
    pos, tan = m.getPosTan(L); d = math.atan2(tan.y(), tan.x()) if hasattr(tan, "y") and callable(tan.y) else math.atan2(tan.fY, tan.fX)
    px, py = (pos.x(), pos.y()) if callable(getattr(pos, "x", None)) else (pos.fX, pos.fY)
    h = skia.Path(); h.moveTo(px, py)
    for s in (0.42, -0.42): h.lineTo(px - head * 1.5 * math.cos(d + s), py - head * 1.5 * math.sin(d + s))
    h.close(); c.drawPath(h, fill(color, fade))
def line(c, x0, y0, x1, y1, a=1.0, color=INK, w=3, dash=None, fade=1.0):
    if a > 0.004: c.drawLine(x0, y0, lerp(x0, x1, a), lerp(y0, y1, a), pen_(color, w, fade, dash))
def cross(c, cx, cy, r, a, w=9):
    line(c, cx - r, cy - r, cx + r, cy + r, clamp(a * 2), RED, w); line(c, cx + r, cy - r, cx - r, cy + r, clamp(a * 2 - 1), RED, w)
def tick(c, cx, cy, r, a, color=TEAL, w=9):
    if a <= 0: return
    P = skia.Path(); P.moveTo(cx - r, cy); P.lineTo(cx - r * 0.25, cy + r * 0.7); P.lineTo(cx + r, cy - r * 0.8); m = skia.PathMeasure(P, False)
    s = skia.Path(); m.getSegment(0, m.getLength() * a, s, True); c.drawPath(s, pen_(color, w))
def loop(c, cx, cy, rx, ry, a, color=RED, w=5):
    """A pen loop drawn round something."""
    if a <= 0: return
    P = skia.Path(); n = 60
    for i in range(int(n * a) + 1):
        u = -2.2 + i / n * 6.7; k = 1 + 0.035 * math.sin(3 * u); x, y = cx + rx * k * math.cos(u), cy + ry * k * math.sin(u)
        P.moveTo(x, y) if i == 0 else P.lineTo(x, y)
    c.drawPath(P, pen_(color, w))
def bracket(c, x0, x1, y, a, h=20, color=INK, up=True):
    s = -1 if up else 1; line(c, x0, y, x1, y, a, color, 4); 
    if a > 0.05: line(c, x0, y, x0, y - s * h, 1, color, 4)
    if a > 0.95: line(c, x1, y, x1, y - s * h, 1, color, 4)

def coin(c, x, y, r, a=1.0, half=False):
    if a <= 0.004: return
    with pop(c, x, y, a, 0.5, -20):
        c.save()
        if half: c.clipRect(skia.Rect(x - r * 1.3, y - r * 1.3, x, y + r * 1.3))
        c.drawCircle(x, y, r, fill(GOLD, a)); c.drawCircle(x, y, r, pen_(GOLDD, 3.5, a)); c.drawCircle(x, y, r * 0.66, pen_(GOLDD, 2, a * 0.7)); c.restore()
        if half: c.drawLine(x, y - r, x, y + r, pen_(GOLDD, 3.5, a))

# ---- the three things every word carries
def note(c, cx, cy, w, h, a=1.0):
    """A sticky note with a folded corner (the query)."""
    if a <= 0.004: return
    with pop(c, cx, cy, a):
        x, y, k = cx - w / 2, cy - h / 2, min(w, h) * 0.2
        c.drawRect(skia.Rect.MakeXYWH(x + 9, y + 9, w - k * 0.6, h), fill(AMBER, a * 0.28))
        P = skia.Path(); P.moveTo(x, y); P.lineTo(x + w, y); P.lineTo(x + w, y + h - k); P.lineTo(x + w - k, y + h); P.lineTo(x, y + h); P.close()
        c.drawPath(P, fill(AMBERF, a)); c.drawPath(P, pen_(AMBER, 3.5, a))
        F = skia.Path(); F.moveTo(x + w, y + h - k); F.lineTo(x + w - k, y + h - k); F.lineTo(x + w - k, y + h); F.close(); c.drawPath(F, fill(0xFFF6CF82, a)); c.drawPath(F, pen_(AMBER, 3, a))
def badge(c, cx, cy, w, h, a=1.0):
    """A name badge with a slot (the key)."""
    if a <= 0.004: return
    with pop(c, cx, cy, a):
        x, y = cx - w / 2, cy - h / 2
        line(c, cx - 26, y - 62, cx, y + 12, 1, TEAL, 7, fade=a * 0.55); line(c, cx + 26, y - 62, cx, y + 12, 1, TEAL, 7, fade=a * 0.55)
        c.drawRoundRect(skia.Rect.MakeXYWH(x + 9, y + 9, w, h), 22, 22, fill(TEAL, a * 0.35))
        c.drawRoundRect(skia.Rect.MakeXYWH(x, y, w, h), 22, 22, fill(TEALF, a)); c.drawRoundRect(skia.Rect.MakeXYWH(x, y, w, h), 22, 22, pen_(TEAL, 3.5, a))
        c.drawRoundRect(skia.Rect.MakeXYWH(cx - 34, y + 14, 68, 16), 8, 8, fill(PAPER, a)); c.drawRoundRect(skia.Rect.MakeXYWH(cx - 34, y + 14, 68, 16), 8, 8, pen_(TEAL, 3, a))
def parcel(c, cx, cy, w, h, a=1.0, open_=0.0):
    """A parcel with tape; its flaps lift when it is opened (the value)."""
    if a <= 0.004: return
    with pop(c, cx, cy, a):
        x, y = cx - w / 2, cy - h / 2
        c.drawRect(skia.Rect.MakeXYWH(x + 9, y + 9, w, h), fill(INDIGO, a * 0.3))
        for s in (-1, 1):
            P = skia.Path(); bx = cx + s * w / 2; P.moveTo(bx, y); P.lineTo(cx, y); P.lineTo(cx + s * w * 0.12 * open_, y - 46 * open_ - 1); P.lineTo(bx + s * w * 0.16 * open_, y - 46 * open_ - 1); P.close()
            c.drawPath(P, fill(0xFFD6D2F2, a)); c.drawPath(P, pen_(INDIGO, 3, a))
        c.drawRect(skia.Rect.MakeXYWH(x, y, w, h), fill(INDIGOF, a)); c.drawRect(skia.Rect.MakeXYWH(x, y, w, h), pen_(INDIGO, 3.5, a))
        if open_ < 1: c.drawRect(skia.Rect.MakeXYWH(cx - 17, y, 34, h * 0.3), fill(0xFFC3BDEB, a * (1 - open_)))

# ---- small pictures
def ic_phone(c, cx, cy, s, a=1.0, color=INK):
    c.drawRoundRect(skia.Rect.MakeXYWH(cx - s * .27, cy - s * .5, s * .54, s), s * .1, s * .1, pen_(color, 4, a)); c.drawLine(cx - s * .07, cy + s * .38, cx + s * .07, cy + s * .38, pen_(color, 4, a))
def ic_card(c, cx, cy, s, a=1.0, color=INK):
    c.drawRoundRect(skia.Rect.MakeXYWH(cx - s * .5, cy - s * .33, s, s * .66), s * .09, s * .09, pen_(color, 4, a)); c.drawRect(skia.Rect.MakeXYWH(cx - s * .5, cy - s * .16, s, s * .13), fill(color, a)); c.drawLine(cx - s * .36, cy + s * .17, cx - s * .1, cy + s * .17, pen_(color, 4, a))
def ic_bolt(c, cx, cy, s, a=1.0, color=AMBER):
    P = skia.Path(); [P.moveTo(cx + x * s, cy + y * s) if i == 0 else P.lineTo(cx + x * s, cy + y * s) for i, (x, y) in enumerate([(.1, -.5), (-.28, .08), (-.02, .08), (-.1, .5), (.28, -.1), (.02, -.1)])]; P.close(); c.drawPath(P, fill(GOLD, a)); c.drawPath(P, pen_(color, 4, a))
def ic_wrench(c, cx, cy, s, a=1.0, color=INK):
    c.save(); c.translate(cx, cy); c.rotate(45); c.drawRoundRect(skia.Rect.MakeXYWH(-s * .09, -s * .2, s * .18, s * .68), s * .09, s * .09, pen_(color, 4, a))
    P = skia.Path(); P.addArc(skia.Rect.MakeXYWH(-s * .24, -s * .56, s * .48, s * .48), -50, 280); c.drawPath(P, pen_(color, 4, a)); c.restore()
def ic_bill(c, cx, cy, s, a=1.0, color=INK):
    x, y, w, h = cx - s * .34, cy - s * .48, s * .68, s * .96; P = skia.Path(); P.moveTo(x, y); P.lineTo(x + w, y); P.lineTo(x + w, y + h)
    for i in range(1, 7): P.lineTo(x + w - i * w / 6, y + h - (s * .1 if i % 2 else 0))
    P.close(); c.drawPath(P, pen_(color, 4, a))
    for i, k in enumerate((.6, .6, .35)): c.drawLine(x + w * .2, y + h * (.24 + .18 * i), x + w * (.2 + k), y + h * (.24 + .18 * i), pen_(color, 4, a))
def desk(c, x, y, name, icon, a=1.0, w=330, h=128):
    box(c, x, y, w, h, "w", a, shadow=DEEP)
    if a > 0.3: icon(c, x + 70, y + h / 2, 66, a)
    text(c, name, x + 128, y + h / 2 + 16, 46, INK, "semi", a=a)
def slip(c, x, y, words, icon, a=1.0, size=52, w=944, h=126, hot=(), hota=0.0, lit=(), lita=0.0):
    """A message on a slip of paper; returns the centre x of each word."""
    box(c, x, y, w, h, "w", a, r=10, shadow=0xFFC9D5D3)
    if icon and a > 0.3: icon(c, x + 66, y + h / 2, 70, a)
    X = x + (130 if icon else 40); xs = []
    for i, wd in enumerate(words):
        ww = tw(wd, size, "semi")
        if i in hot: marker(c, X, y + h / 2 - size * .55, ww, size * 1.15, hota)
        text(c, wd, X, y + h / 2 + size * .34, size, mix(INK, RED, lita) if i in lit else INK, "semi", a=a); xs.append(X + ww / 2); X += ww + size * .27
    return xs
