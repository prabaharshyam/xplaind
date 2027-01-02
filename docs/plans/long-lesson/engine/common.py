"""Scenes every lesson shares: the short quiz and the interview answer."""
from kit import *
def quiz(items, title="Your turn"):
    """items: (question cue, number, [question lines], answer cue, "answer", [why lines], right?). One question at a time, each on its own card."""
    y0 = 240; k0 = items[0][0][:1] + "01"; o = 1 - P(items[0][0] + "-0.3", .3, io)
    if o > 0:
        with grp(960, 540, dy=-60 * (1 - o), a=o):
            for i in range(len(items)): d = (i - (len(items) - 1) / 2); q = P(k0 + f"+{.12 * i:.2f}", .7); w = wob(i, 6)
            for i in range(len(items)):
                d = i - (len(items) - 1) / 2; q = P(k0 + f"+{.15 * i:.2f}", .7); w = wob(i, 6)
                with grp(960 + 330 * d, 690, dx=w[0], dy=w[1], r=5 * d): card(960 + 330 * d - 140, 560, 280, 300, "w", q, 24, hard=DEEP); num("?", 960 + 330 * d, 710, "g", q, 130, 130, 84, r=65)
            head(title, 960, 420, 170, INK, "c", k0)
    for i, (q, n, ql, ac, ans, why, ok) in enumerate(items):
        nx = items[i + 1][0] + "+0.05" if i + 1 < len(items) else None; a = V(q, nx); dx = 160 * (1 - P(q, .8, out5)) - (200 * io((G.t - at(nx)) / .4) if nx else 0)
        if a <= 0: continue
        up = P(ac, .7); h = lerp(480, 640, io((G.t - at(ac)) / .7))
        with grp(dx=dx, a=a):
            card(170, y0, 1580, h, "w", 1, 28, hard=DEEP, spring=False); num(str(n), 280, y0 + 118, "g", P(q + "+0.15"), 108, 108, 62, r=54)
            for j, l in enumerate(ql): txt(l, 380, y0 + 138 + j * 82, 60, INK, "semi", a=P(q + f"+{.3 + .25 * j:.2f}"))
            if up > 0:
                b = y0 + 138 + 82 * len(ql) - 14; line(230, b, 1690, b, up, HAIR, 3); mark(284, b + 100, ok, P(ac, .5), 46); head(ans, 380, b + 130, 88, TEAL if ok else RED, cue=ac)
                for j, l in enumerate(why): c_, l = l if isinstance(l, tuple) else (ac + f"+{.7 + .35 * j:.2f}", l); q_ = V(c_, at(c_) + 2.6); txt(l, 380, b + 210 + j * 60, 44, mix(SOFT, INK, q_), "sans", a=P(c_))
        spark(284, y0 + 124 + 82 * len(ql) + 100, ac, 100); guess(q, 1480, y0 + 390)
def interview(q, rows, who="new", tail=None, y0=165):
    """rows: (cue, [rich parts]). The question in a bubble, then the answer line by line."""
    k0 = rows[0][0][:1] + "01"; person(who, 215, y0 + 105, 176, P(k0), look=.6, talk=at(k0) < G.t < at(k0) + 1.6)
    w = tw(q, 54, "semi") + 100; bubble(330, y0 + 34, w, 122, "t", P(k0 + "+0.35")); txt(q, 380, y0 + 114, 54, DEEP, "semi", a=P(k0 + "+0.45"))
    st = 100 if len(rows) < 6 else 88; h = 84 + st * len(rows); c0 = P(k0 + "+0.7", .6); card(330, y0 + 215, 1460, h, "w", c0, 24, hard=DEEP)
    for i, (c, parts) in enumerate(rows):
        a = P(c, .55); y = y0 + 310 + st * i; cur = V(c, rows[i + 1][0] if i + 1 < len(rows) else None); g = c0 * (1 - P(c, .25)); sh = .5 + .5 * math.sin(G.t * 2.2 - i * .7)
        G.c.drawCircle(395, y - 15, 11 + 4 * cur, fill(TEAL if a > 0 else HAIR, max(a, g)))
        if g > 0: bar(440, y - 28, [980, 860, 1050, 760, 900, 820][i % 6], 24, 1, "d", g * (.55 + .45 * sh), 12, edge=False)
        rich([(p[0], p[1], p[2]) for p in parts], 440, y, 45, a=a)
    if tail: hand(tail[1], 1790, y0 + 118, 60, RED, "r", P(tail[0], 1.0))

# ---- code and terminal
_KW = r"\b(?:def|return|for|in|if|elif|else|while|and|or|not|import|from|True|False|None|break)\b"
def tokens(s):
    out, i = [], 0
    for m in re.finditer(r"(#.*$)|(f?\"[^\"]*\"|f?'[^']*')|(" + _KW + r")|(\b\d+(?:\.\d+)?\b)|(\b(?:print|int|range|input|len|str)\b)", s):
        if m.start() > i: out.append((s[i:m.start()], 0))
        out.append((m[0], next(k for k in range(1, 6) if m[k]))); i = m.end()
    if i < len(s): out.append((s[i:], 0))
    return out
CC = {0: NTEXT, 1: NDIM, 2: 0xFFF3C78B, 3: 0xFF7FD6C6, 4: 0xFFFFE566, 5: 0xFFB9B4F2}
def codeline(s, x, y, size=40, a=1.0, fade=1.0, n=None):
    """One line of code with its colours; n letters of it."""
    k = len(s) if n is None else int(n); X = x; cw = font("mono", size).measureText("m")
    if a <= .004: return
    if s[:k].strip(): log("t", x + cw * (len(s) - len(s.lstrip())), y - size * .72, cw * len(s[:k].strip()), size * .9, a * fade, s[:k])
    for t, c in tokens(s):
        q = t[:max(0, k)]; k -= len(t)
        if q: G.c.drawString(q, X, y + 10 * (1 - a), font("mono", size), fill(CC[c], a * fade))
        X += cw * len(t)
        if k <= 0: break
def editor(x, y, w, h, title, a=1.0): window(x, y, w, h, title, a, dark=True)
def code(x, y, rows, size=40, lh=1.5, hl=None, ha=1.0, nums=True, hw=4000):
    """rows: (text, cue or arrival 0..1[, fade]). hl: index of a line to light up."""
    st = size * lh
    if hl is not None and hl >= 0 and ha > 0: G.c.drawRoundRect(rect(x - 14, y - size * 1.02 + hl * st, hw, st * .94), 8, 8, fill(0xFF2C5A5E, ha))
    for i, r in enumerate(rows):
        a = r[1] if isinstance(r[1], float) else P(r[1], .4); codeline(r[0], x, y + i * st, size, a, r[2] if len(r) > 2 else 1.0)
def term(x, y, w, h, rows, title="terminal", a=1.0, size=36, lh=1.48, cps=22, scroll=True):
    """A terminal. rows: (cue, text, kind) with kind "$" typed after a prompt, "o" output, "r" red, "g" green, "y" marked."""
    if a <= 0: return []
    window(x, y, w, h, title, a, dark=True); st = size * lh; Y = []; shown = sum(1 for r in rows if G.t >= at(r[0])); room = int((h - 64 - size * .9) / st); off = 0.0
    if scroll:
        for i, r in enumerate(rows):
            if i >= room: off += io((G.t - at(r[0]) + .1) / .35)
    with clip(x, y + 66, w, h - 74, 0):
        if rows and not shown and len(rows[0]) > 2 and rows[0][2] in "$>c":          # a prompt that waits, so that the window is never just black
            pr = {"$": "$", ">": ">>>", "c": ">"}[rows[0][2]]; G.c.drawString(pr, x + 36, y + 64 + size * 1.35, font("monob", size), fill(0xFF7FD6C6, a)); typed("", x + 36 + size * (2.4 if rows[0][2] == ">" else 1.25), y + 64 + size * 1.35, size, NTEXT, "mono", G.t - .1, 9, a=a, hold=1e9) if int(G.t * 1.9) % 2 == 0 else None
        a0 = a
        for i, r in enumerate(rows):
            yy = y + 64 + size * 1.35 + (i - off) * st; Y.append(yy); t0 = at(r[0])
            if G.t < t0 or yy < y + 40: continue
            k = r[2] if len(r) > 2 else "o"; a = a0 * clamp((yy - y - 64 - size * .45) / (size * .5))          # a row that scrolls out fades, so no leftover dots stay at the top
            if a <= .004: continue
            if k in "$>c":
                pr = {"$": "$", ">": ">>>", "c": ">"}[k]; G.c.drawString(pr, x + 36, yy, font("monob", size), fill(0xFF7FD6C6, a)); typed(r[1], x + 36 + size * (2.4 if k == ">" else 1.25), yy, size, NTEXT, "mono", t0 + .1, cps, i == shown - 1, a, hold=1e9)
            else:
                p = P(t0, .3); 
                if k == "y": marker(x + 36, yy - size * .86, tw(r[1], size, "mono"), size * 1.2, p, MARK, 1)
                txt(r[1], x + 36, yy, size, {"o": 0xFFBFD0CF, "r": 0xFFFF9C8C, "g": 0xFF8FE0B5, "y": INK, "d": NDIM}[k], "mono", a=p * a)
    return Y

# ---- things on a desk, used by several lessons
def doc(x, y, w, h, a, title="", tone=None, seed=0, n=None, tsize=36, fade=1.0, top=None):
    """A page with a title and grey lines of text."""
    if a <= .004: return
    card(x, y, w, h, "w", a, 14, hard=tone or mix(DEEP, PAPER, .5)); r = np.random.default_rng(seed + 1); y0 = y + (top or (84 if title else 44)); st = 36
    if title: txt(title, x + 30, y + max(56, tsize * 1.25), tsize, INK, "semi", a=a)
    for i in range(n if n is not None else int((h - (y0 - y) - 24) / st)): bar(x + 30, y0 + st * i, (w - 60) * (.62 + .38 * r.random()), 13, 1, "d", a * fade, 6, edge=False)
def clockface(cx, cy, r, h, m, a=1.0, color=INK):
    """A clock showing h:m; both may be fractions, so the hands can sweep."""
    if a <= .004: return
    with pop(cx, cy, a):
        G.c.drawCircle(cx, cy, r, fill(WHITE, a)); G.c.drawCircle(cx, cy, r, stroke(color, max(5, r * .06), a))
        for k in range(12): u = k * math.pi / 6; G.c.drawLine(cx + r * .8 * math.sin(u), cy - r * .8 * math.cos(u), cx + r * .88 * math.sin(u), cy - r * .88 * math.cos(u), stroke(SOFT, max(3, r * .03), a))
        for u, l, k, w in (((h + m / 60) * math.pi / 6, .5, INK, .085), (m * math.pi / 30, .7, TEAL, .055)): G.c.drawLine(cx, cy, cx + r * l * math.sin(u), cy - r * l * math.cos(u), stroke(k, r * w, a))
def toggle(x, y, on, a=1.0, s=1.0):
    """A switch; on runs from 0 to 1."""
    if a > .004: G.c.drawRoundRect(rect(x, y - 30 * s, 110 * s, 60 * s), 30 * s, 30 * s, fill(mix(HAIR, TEAL, on), a)); G.c.drawCircle(x + lerp(30, 80, on) * s, y, 23 * s, fill(WHITE, a))

# ---- small building blocks, from batch 3 on
def on(a, b=None):
    """for _ in on("b02", "b04"): what is drawn inside is on the page from cue a until just before cue b, and costs nothing at other times."""
    if G.t < at(a) - .02: return
    k = 1.0 if b is None else 1 - io((G.t - at(b) + .3) / .32)
    if k > .004:
        with grp(960, 560, dy=-24 * (1 - k), a=k): yield k
def thing(icon, s, x, y, cue, tone="t", r=84, size=50, color=INK, gap=1.0):
    """An icon on a spot with its name under it. s may be a list of lines."""
    p = P(cue)
    if p <= 0: return
    disc(icon, x, y, r, p, tone)
    for i, l in enumerate([s] if isinstance(s, str) else s): txt(l, x, y + r + size * (1.12 * gap + 1.2 * i), size, color, "semi", "c", p)
def speak(ls, x, y, cue, tone="w", side="l", size=52, a=None, f="semi", color=None, hl=()):
    """A speech bubble that fits its words. x is its left edge, or its right edge when side is "r". hl: (line, words, cue[, colour]) marked behind the words. Returns (width, height)."""
    ls = [ls] if isinstance(ls, str) else ls; w = max(tw(l, size, f) for l in ls) + size * 1.7; h = size * 1.32 * len(ls) + size * .95; p = P(cue) if a is None else a; X = x if side == "l" else x - w
    if p > 0:
        bubble(X, y, w, h, tone, p, side)
        for i, t, c, *k in hl: x0 = X + size * .85 + tw(ls[i][:ls[i].index(t)], size, f); marker(x0, y + size * (.62 + 1.32 * i), tw(t, size, f), size * 1.1, P(c), k[0] if k else MARK if tone != "g" else GOLDD, .9 if tone != "g" else .75)
        for i, l in enumerate(ls): txt(l, X + size * .85, y + size * (1.485 + 1.32 * i), size, color or (INK if tone in "wy" else TONES[tone][0]), f, a=p)
    return w, h
def who(k, name, x, y, s, cue, mood="calm", look=0.0, talk=None, size=48):
    """A person with a name. talk: (from cue, to cue or seconds)."""
    p = P(cue)
    if p <= 0: return
    tk = False
    if talk: t0 = at(talk[0]); t1 = t0 + talk[1] if isinstance(talk[1], (int, float)) else at(talk[1]); tk = t0 < G.t < t1
    person(k, x, y, s, p, mood, look, tk)
    if name: txt(name, x, y + s * .5 + size * 1.15, size, INK, "semi", "c", p)
def rows(x, y, items, gap=110, size=54, r=42):
    """items: (cue, icon, tone, text): a line for each, with its icon in front."""
    for i, (c, n, k, s) in enumerate(items): p = P(c); disc(n, x, y + gap * i, r, p, k); txt(s, x + r + 30, y + gap * i + size * .35, size, INK, "semi", a=p)
def strike(s, x, y, size, a, color=RED, f="semi", al="l"):
    """A pen line through words that stand at x, y."""
    w = tw(s, size, f); x0 = x if al == "l" else x - w / 2; line(x0 - 8, y - size * .3, x0 + w + 8, y - size * .34, a, color, max(5, size * .12))

# ---- from batch 4 on
def table(x, y, widths, head_, body, a=1.0, size=42, st=68, tone="t", hl=(), f="semi", pad=24, hf=None):
    """A table on a card. body: (cells, arrival 0..1[, fade]); a cell is a string or (string, colour). hl: (row, arrival[, colour]) lit rows. Returns the y of each row's baseline."""
    w = sum(widths); n = len(body); h = (st if head_ else 0) + st * n + 20; Y = []
    if a <= .004: return [y + (st if head_ else 0) + st * (i + .68) for i in range(n)]
    card(x, y, w, h, "w", a, 18, hard=TONES[tone][0])
    if head_:
        G.c.save(); G.c.clipRect(rect(x, y, w, st)); G.c.drawRoundRect(rect(x + 2, y + 2, w - 4, st + 30), 16, 16, fill(TONES[tone][1], a)); G.c.restore(); X = x
        for t, cw in zip(head_, widths): txt(t, X + pad, y + st * .67, size * .86, TONES[tone][0], hf or "monob", a=a, rise=0); X += cw
    for i, p, *k in hl: marker(x + 10, y + (st if head_ else 0) + st * i + 8, w - 24, st - 10, p * a, k[0] if k else MARK, .9)
    for i, r in enumerate(body):
        q = r[1] * a * (r[2] if len(r) > 2 else 1); yy = y + (st if head_ else 0) + st * (i + .68); Y.append(yy); X = x
        for c, cw in zip(r[0], widths): s, k = c if isinstance(c, tuple) else (c, INK); txt(s, X + pad, yy, size, k, f, a=q, rise=8); X += cw
    return Y
def phone(x, y, w, h, a=1.0, title=None):
    """A phone with an empty screen."""
    if a <= .004: return
    card(x, y, w, h, "w", a, 44, sw=8, hard=DEEP, edge=INK); G.c.drawRoundRect(rect(x + w / 2 - 50, y + 24, 100, 16), 8, 8, fill(INK, a))
    if title: txt(title, x + w / 2, y + 100, 46, INK, "semi", "c", a)
def big(s, y, cue, size=150, color=TEAL, x=960, b=None): head(s, x, y, size, color, "c", a=None if b is None else V(cue, b), cue=cue if b is None else None)
def grey(x, y, w, n, a, st=60, h=18, seed=0):
    """Grey lines where words will come: a page that isn't empty while the voice leads up to them."""
    r = np.random.default_rng(seed + 3)
    for i in range(n): bar(x, y + st * i, w * (.55 + .45 * r.random()), h, 1, "d", a * (.75 + .25 * math.sin(G.t * 2 - i * .7)), h / 2, edge=False)

# ---- for the last lessons: text that always fits its place, and cards that are never empty while the voice is on its way
def fit(s, x, y, w, size=52, color=INK, f="semi", al="c", a=1.0): txt(s, x, y, min(size, size * w / max(1, tw(s, size, f))), color, f, al, a)
def tile(x, y, w, h, show, cue, icon, tone, title, sub=None, scue=None, size=52, ssize=42, scolor=None, until=None):
    """A standing card: a dashed place with a pale icon from `show`, then the card with icon, title and a line under it from `cue`."""
    n = 0 if not sub else 1 if isinstance(sub, str) else len(sub); need = h * (.33 if sub else .42) + min(w, h) * (.18 if sub else .2) + 22; k = min(1, (h - need) / max(1, size * 1.45 + n * ssize * 1.45)); size *= k; ssize *= k
    f = 1 if until is None else 1 - P(until, .3, io); p = P(cue) * f; q = P(show, .6) * (1 - P(cue, .2)) * f; r = min(w, h) * (.18 if sub else .2); cy = y + h * (.33 if sub else .42); ghost(x, y, w, h, q, 24); ic(icon, x + w / 2, cy, r * 1.1, q, HAIR)
    if p > 0: card(x, y, w, h, "w", p, 24, hard=TONES[tone][0]); disc(icon, x + w / 2, cy, r, p, tone); fit(title, x + w / 2, cy + r + size * 1.45, w - 50, size, a=p)
    if sub: [fit(s, x + w / 2, cy + r + size * 1.45 + ssize * 1.45 + i * ssize * 1.3, w - 50, ssize, scolor or TONES[tone][0], a=P(scue or cue) * f) for i, s in enumerate([sub] if isinstance(sub, str) else sub)]
def tiles(items, show, x=190, y=230, w=1540, h=500, gap=40, **k):
    """items: (cue, icon, tone, title[, sub[, its cue]]) side by side."""
    n = len(items); W_ = (w - gap * (n - 1)) / n
    for i, it in enumerate(items): tile(x + i * (W_ + gap), y, W_, h, show, *it, **k)
def strip(x, y, w, h, show, cue, icon, tone, title, right=None, rcue=None, size=56, rcolor=None, until=None):
    """A lying card: icon, words, and a word on the right."""
    f = 1 if until is None else 1 - P(until, .3, io); p = P(cue) * f; q = P(show, .6) * (1 - P(cue, .2)) * f; cy = y + h / 2; r = h * .34; rw = tw(right, size * .86, "bold") + 50 if right else 0; ghost(x, y, w, h, q, 20); ic(icon, x + h * .6, cy, r, q, HAIR)
    if p > 0: card(x, y, w, h, "w", p, 20, hard=TONES[tone][0]); disc(icon, x + h * .6, cy, r, p, tone); fit(title, x + h * 1.15, cy + size * .35, w - h * 1.15 - 40 - rw, size, al="l", a=p)
    if right: txt(right, x + w - 40, cy + size * .3, size * .86, rcolor or TONES[tone][0], "bold", "r", P(rcue or cue) * f)
def strips(items, show, x=190, y=230, w=1540, h=150, gap=28, **k):
    """items: (cue, icon, tone, words[, right[, its cue]]) under each other."""
    for i, it in enumerate(items): strip(x, y + i * (h + gap), w, h, show, *it, **k)
def waiting(x, y, w, h, a, t="?", r=20, size=70):
    """A dashed place with a light mark in it, until the real thing comes. Start it after any big spoken words, or they stay away."""
    ghost(x, y, w, h, a, r); txt(t, x + w / 2, y + h / 2 + size * .36, size, mix(HAIR, SOFT, .35), "semi", "c", a)
def caret(x, y, size=48, a=1.0, color=0xFFDCE9E7):
    """A blinking cursor: a dark window that waits."""
    if math.sin(G.t * 6) > -.6: G.c.drawRect(rect(x, y - size * .78, size * .5, size * .95), fill(color, a))
