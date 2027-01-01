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
def code(x, y, rows, size=40, lh=1.5, hl=None, ha=1.0, nums=True):
    """rows: (text, cue or arrival 0..1[, fade]). hl: index of a line to light up."""
    st = size * lh
    if hl is not None and hl >= 0 and ha > 0: G.c.drawRoundRect(rect(x - 14, y - size * 1.02 + hl * st, 4000, st * .94), 8, 8, fill(0xFF2C5A5E, ha))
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
        for i, r in enumerate(rows):
            yy = y + 64 + size * 1.35 + (i - off) * st; Y.append(yy); t0 = at(r[0])
            if G.t < t0 or yy < y + 40: continue
            k = r[2] if len(r) > 2 else "o"
            if k in "$>":
                pr = "$" if k == "$" else ">>>"; G.c.drawString(pr, x + 36, yy, font("monob", size), fill(0xFF7FD6C6, a)); typed(r[1], x + 36 + size * (1.25 if k == "$" else 2.4), yy, size, NTEXT, "mono", t0 + .1, cps, i == shown - 1, a, hold=1e9)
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
    if title: txt(title, x + 30, y + 56, tsize, INK, "semi", a=a)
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
