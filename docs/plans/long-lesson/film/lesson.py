"""Attention, worked out by hand: the drawings, part by part. Each function draws one part at time t."""
import json, math, os
import numpy as np, skia
from kit import *
from timeline import T, E, S, clips, ROOT, END, TOTAL
D = json.load(open(os.path.join(ROOT, "model-output.json")))
WORDS4, WORDS6 = ["phone", "won't", "take", "charge"], ["my", "phone", "won't", "take", "a", "charge"]
RY = [352, 484, 616, 748]                    # the four rows of the hand example
CHAPTERS = {"a": "same word, two desks", "b": "the row that knows nothing", "c": "a note, a badge, a parcel", "d": "how well do they match?", "e": "from scores to shares", "f": "open the parcels",
            "g": "longer lists", "h": "every word at once", "i": "no looking ahead", "j": "a real grid", "k": "the order of the words", "l": "what it costs", "m": "in code", "n": "your turn", "o": "in an interview", "p": "try it"}

def ring(c, t, cid, x=1700, y=880, label="your guess?"):
    """A quiet countdown while the viewer thinks."""
    a, b = E(cid) + 0.1, clips[cid].t1
    if not a - 0.1 < t < b + 0.3: return
    k = vis(t, a, b); p = clamp((t - a) / (b - a)); R = skia.Rect.MakeXYWH(x - 46, y - 46, 92, 92)
    c.drawCircle(x, y, 46, pen_(HAIR, 9, k)); P = skia.Path(); P.addArc(R, -90 + 360 * p, 359.9 * (1 - p)); c.drawPath(P, pen_(DEEP, 9, k)); pen(c, label, x - 70, y + 16, 54, DEEP, "r", k)

def part_a(c, t):
    w1, w2 = "My phone won't take a charge.".split(), "My card won't take a charge.".split()
    same = on(t, T("a06", "five of the six"), 0.8); red = on(t, T("a06", "charge means"))
    a1, a2 = on(t, T("a02")), on(t, T("a03")); up = -26 * on(t, S("a08"), 0.6)
    tr = vis(t, T("a01", "inbox") - .9, S("a04"), .5)
    box(c, 130, 700, 944, 84, "d", tr, r=12); text(c, "the shop's inbox", 602, 756, 44, SOFT, "semi", "c", tr)
    x1 = slip(c, 130, 236 + up, w1, ic_phone, a1, hot=(0, 2, 3, 4, 5), hota=same, lit=(5,), lita=red)
    x2 = slip(c, 130, 516 + up, w2, ic_card, a2, hot=(0, 2, 3, 4, 5), hota=same, lit=(5,), lita=red)
    desk(c, 1430, 236 + up, "Repairs", ic_wrench, on(t, T("a04", "repairs"))); desk(c, 1430, 516 + up, "Billing", ic_bill, on(t, T("a04", "billing")))
    q = vis(t, T("a04", "where would"), S("a05")); text(c, "?", 1255, 322 + up, 90, RED, "bold", "c", q); text(c, "?", 1255, 602 + up, 90, RED, "bold", "c", q)
    arrow(c, 1100, 299 + up, 1412, 299 + up, on(t, T("a05", "the phone"), 0.6), DEEP, 6); arrow(c, 1100, 579 + up, 1412, 579 + up, on(t, T("a05", "the card"), 0.6), DEEP, 6)
    e1, e2 = on(t, T("a06", "electricity")), on(t, T("a06", "money"))
    if e1: ic_bolt(c, x1[5] - 116, 430 + up, 64, e1); pen(c, "electricity", x1[5] - 74, 446 + up, 60, AMBER, a=e1)
    if e2: coin(c, x2[5] - 116, 708 + up, 30, e2); pen(c, "money", x2[5] - 74, 726 + up, 60, GOLDD, a=e2)
    pen(c, "how does a computer know?", 960, 880, 84, DEEP, "c", vis(t, T("a07", "how does"), S("a08") - 0.1, 0.9))
    ring(c, t, "a04", 1700, 810)
    z = on(t, T("a08", "attention"), 0.6); text(c, "attention", 960, 872, 150, INK, "head", "c", z)
    text(c, "worked out by hand, with small numbers", 960, 950, 44, SOFT, "sans", "c", on(t, T("a08", "work it all" if "workitall" in clips["a08"].chars else "work it out")))

def part_b(c, t):
    v1 = 1 - io((t - S("b02")) / 0.35)
    if v1 > 0:
        a = on(t, T("b01", "every word")); names = ["billing", "card", "charge", "my", "phone", "take", "won't"]
        tab(c, "charge", 300, 560, on(t, S("b01") + 0.2) * v1, 48); pen(c, "it can't read this", 300, 440, 62, RED, "c", vis(t, T("b01", "can't read"), T("b01", "one big table"), 0.7) * v1)
        big = on(t, T("b01", "one big table")) * v1; hit = on(t, T("b01", "looking it up"), 0.5)
        if big > 0:
            box(c, 640, 210, 700, 690, "w", big, shadow=DEEP); text(c, "one big table", 990, 180, 40, SOFT, "sans", "c", big)
            for i, n in enumerate(names):
                y = 236 + i * 92
                if i == 2: marker(c, 656, y, 668, 76, hit * v1)
                text(c, n, 672, y + 50, 38, INK, "semi", a=big); strip(c, 850, y + 14, 456, 48, 12, 40 + i, "d", big)
            text(c, "…", 990, 890, 40, SOFT, "bold", "c", big)
        arrow(c, 440, 560, 630, 470, hit * v1, DEEP, 6, -0.12); arrow(c, 1352, 458, 1452, 458, on(t, T("b01", "looking it up") + 0.5) * v1, DEEP, 6)
        r = on(t, T("b01", "row of numbers")) * v1; o = on(t, T("b01", "looking it up") + 0.8) * v1
        strip(c, 1470, 430, 330, 56, 12, 42, "d", o); text(c, "the row of charge", 1635, 540, 36, SOFT, "sans", "c", o)
        text(c, "a row of numbers", 990, 560, 60, INK, "semi", "c", r * (1 - big))
    v2 = vis(t, S("b02") + 0.2, S("b06") - 0.1)
    if v2 > 0:
        y1, y2 = 300, 560
        a1, a2 = on(t, T("b02", "row for charge")), on(t, T("b02", "row for charge", 2))
        X1 = slip(c, 130, y1 - 63, "My phone won't take a charge.".split(), ic_phone, v2 * on(t, S("b02")), hot=(5,), hota=a1)
        X2 = slip(c, 130, y2 - 63, "My card won't take a charge.".split(), ic_card, v2 * on(t, S("b02")), hot=(5,), hota=a2)
        for y, a in ((y1, a1), (y2, a2)): arrow(c, 1096, y, 1196, y, a * v2, DEEP, 6); strip(c, 1216, y - 34, 560, 68, 12, 42, "d", a * v2, a)
        eq = on(t, T("b03", "same row")) * v2; text(c, "=", 1450, 456, 110, RED, "bold", "c", eq); pen(c, "the same row", 1500, 452, 62, RED, a=eq)
        for s, x, cue in (("phone", 1310, "says phone"), ("card", 1590, "says card")):
            a = on(t, T("b03", cue)) * v2; tab(c, s, x, 760, a, 40, "d", shadow=None); cross(c, x, 760, 34, on(t, T("b03", cue) + 0.35, 0.5) * v2)
        g = on(t, T("b04", "pick something up"), 0.7) * v2
        for i in (0, 1, 2, 3, 4): arrow(c, X1[i], y1 + 70, X1[5] - 20 + i * 8, y1 + 78, g, AMBER, 4, 0.34 - i * 0.03, 13)
        pen(c, "the simplest way?", 460, 800, 80, DEEP, "c", on(t, T("b05", "simplest"), 0.8) * v2); ring(c, t, "b05", 1700, 900)
    v3 = on(t, S("b06"))
    if v3 > 0:
        k7 = on(t, S("b07")); wt = on(t, T("b11", "some words count"), 0.7)
        text(c, "take the average", 130, 196, 64, INK, "head", a=v3); 
        rich(c, [("add up all the rows,  ", SOFT, "sans"), ("÷ how many there are", INK, "semi")], 130, 250, 38, a=on(t, T("b06", "add up")))
        for i, (w, y) in enumerate(zip(WORDS4, RY)):
            y += 20; cue = [T("b08", "phone"), T("b08", "won't"), T("b08", "you can take"), T("b08", "charge")][i]
            say = [T("b08", "ten and zero"), T("b08", "zero and zero"), T("b08", "five and five"), T("b08", "ten and ten")][i]
            tab(c, w, 300, y, on(t, S("b06") + 0.3 + 0.12 * i), 42, w=210)
            cells(c, 520, y - 39, [[10, 0], [0, 0], [5, 5], [10, 10]][i], "v", on(t, cue), 130, each=[on(t, say), on(t, say + 0.45)])
            sh = [64, 3, 24, 9][i]; base = 25
            q = on(t, T("b10", "exactly as loudly")); lit = i in (0, 1)
            L = lerp(100, [230, 14, 90, 36][i], wt); 
            c.drawRoundRect(skia.Rect.MakeXYWH(850, y - 24, L, 48), 6, 6, fill(MARK, q)); c.drawRoundRect(skia.Rect.MakeXYWH(850, y - 24, L, 48), 6, 6, pen_(INK if lit else MARKD, 3, q))
            text(c, "a quarter", 966, y + 14, 38, INK if lit else SOFT, "semi" if lit else "sans", a=q * (1 - wt))
        for j, n in enumerate(("power", "money")): text(c, n, 585 + 130 * j, 316, 34, INDIGO, "semi", "c", on(t, T("b07", n)))
        d = on(t, S("b09")); line(c, 510, 826, 790, 826, d, INK, 4)
        s2 = on(t, T("b09", "divide by four"), 0.3)
        text(c, "÷ 4", 480, 892, 44, SOFT, "semi", "r", d)
        cells(c, 520, 846, ["6.25", "3.75"], "v", d, 130, each=[on(t, T("b09", "six for power")), on(t, T("b09", "four for money"))])
        rx = 1210; f1 = on(t, T("b09", "six for power"), 0.7); f2 = on(t, T("b09", "four for money"), 0.7); hide = 1 - on(t, S("b11"), 0.4)
        for n, v, f, y in (("power", 6.25, f1, 440), ("money", 3.75, f2, 560)):
            text(c, n, rx, y - 14, 36, SOFT, "sans", a=f * hide); c.drawRect(skia.Rect.MakeXYWH(rx, y, 52 * v * f, 54), fill(INDIGOF if n == "money" else 0xFFB9B4E4, hide)); c.drawRect(skia.Rect.MakeXYWH(rx, y, 52 * v * f, 54), pen_(INDIGO, 3, f * hide)); text(c, "about %d" % round(v), rx + 52 * v * f + 20, y + 40, 40, INDIGO, "semi", a=f * hide)
        old = v3 * (1 - on(t, T("b07", "only two numbers"), 0.5))          # the full rows first, before they shrink to two numbers
        for i, y in enumerate(RY): strip(c, 520, y - 14, 560, 68, 12, [44, 46, 45, 42][i], "d", old * on(t, T("b06", "add up") + 0.12 * i))
        av = old * on(t, T("b06", "divide")); line(c, 510, 826, 1090, 826, av, INK, 4); strip(c, 520, 852, 560, 68, 12, 0, "d", av, vals=np.mean([shade(q, 12) for q in (44, 46, 45, 42)], 0)); text(c, "one average row", 1120, 898, 42, SOFT, a=av)
        lo = vis(t, T("b07", "leave out"), S("b08") + 0.4)
        for i, w in enumerate(("my", "a")): tab(c, w, 1300 + 240 * i, 560, lo, 46, "d", shadow=None); cross(c, 1300 + 240 * i, 560, 40, on(t, T("b07", "leave out") + 0.5 + 0.35 * i, 0.4) * lo)
        text(c, "left out, to keep it short", 1420, 680, 42, SOFT, "sans", "c", lo)
        pen(c, "a weak answer", rx, 730, 76, RED, a=on(t, T("b10", "weak answer"), 0.7) * hide)
        z = on(t, T("b11", "a weighted average"), 0.5); text(c, "a weighted", 1180, 470, 104, INK, "head", a=z); text(c, "average", 1180, 572, 104, INK, "head", a=z)
        text(c, "that's all attention is", 1184, 640, 42, SOFT, a=on(t, T("b11", "all attention is")))
        pen(c, "who decides the weights?", 1180, 780, 68, RED, a=on(t, T("b12", "who decides"), 0.9))

def headers(c, x, cw, names, y, tone, a):
    for j, n in enumerate(names): text(c, n, x + cw * (j + 0.5), y, 36 if cw > 125 else 32, TONES[tone][0], "semi", "c", a[j] if isinstance(a, (list, tuple)) else a)
def part_c(c, t):
    X = (420, 960, 1500); v = 1 - io((t - S("c07") + 0.1) / 0.35)
    if v > 0:
        lift = on(t, S("c06"), 0.7); cy = 520 - 90 * lift; top = 190
        tab(c, "charge", 960, top + 10, on(t, S("c01") + 0.2) * v, 56)
        A = [on(t, T("c02", "a note")), on(t, T("c03", "a badge")), on(t, T("c04", "a parcel"))]
        for x, a in zip(X, A): arrow(c, 960 + (x - 960) * 0.17, top + 78, x + (0 if x == 960 else (960 - x) * 0.05), cy - (150 if x != 960 else 170), a * v * (1 - lift), SOFT, 4, 0, 14, fade=1 - lift)
        op = on(t, T("c05", "power"), 0.5)
        for i, x in enumerate(X): c.drawRoundRect(skia.Rect.MakeXYWH(x - 165, cy - 110, 330, 220), 14, 14, pen_(SOFT, 4, on(t, T("c01", "three short lists") + 0.25 * i) * (1 - A[i]) * v, (16, 12)))
        note(c, X[0], cy, 330, 220, A[0] * v); badge(c, X[1], cy, 330, 220, A[1] * v); parcel(c, X[2], cy, 330, 220, A[2] * v, op)
        pen(c, "what am I", X[0], cy - 14, 58, AMBER, "c", on(t, T("c02", "it says"), 0.6) * v); pen(c, "looking for?", X[0], cy + 46, 58, AMBER, "c", on(t, T("c02", "looking for"), 0.6) * v)
        pen(c, "what am I?", X[1], cy + 26, 62, TEAL, "c", on(t, T("c03", "it says"), 0.6) * v)
        pen(c, "what do I", X[2], cy + 6, 56, INDIGO, "c", on(t, T("c04", "it's what"), 0.6) * v * (1 - op)); pen(c, "hand over?", X[2], cy + 64, 56, INDIGO, "c", on(t, T("c04", "hands over"), 0.6) * v * (1 - op))
        cells(c, X[2] - 130, cy - 8, [10, 10], "v", op * v, 130); headers(c, X[2] - 130, 130, ("power", "money"), cy - 26, "v", op * v)
        for x, n, k, cid, tn in zip(X, ("query", "key", "value"), ("the query", "the key", "the value"), ("c02", "c03", "c04"), "qkv"):
            text(c, n, x, cy + 196, 72, TONES[tn][0], "head", "c", on(t, T(cid, "query" if n == "query" else n)) * v)
        tb = on(t, T("c06", "three more tables")) * v
        text(c, "the row of charge", 130, 840, 36, SOFT, a=on(t, T("c06", "multiplies")) * v); strip(c, 130, 860, 260, 44, 10, 42, "d", on(t, T("c06", "multiplies")) * v)
        for i, (x, tn) in enumerate(zip(X, "qkv")):
            x2 = x + (120 if i == 0 else 0); a = clamp(tb * 1.0); table(c, x2 - 62, 770, 124, 124, 8, 8, 200 + 20 * i, tn, a, on(t, T("c06", "three more tables") + 0.15 * i, 0.7))
            arrow(c, x2, 756, x2, cy + 226, on(t, T("c06", "out come"), 0.5) * v, TONES[tn][0], 5)
        text(c, "×", 440, 892, 56, INK, "bold", "c", on(t, T("c06", "with each")) * v)
        pen(c, "nobody types these in: they're learnt in training", 960, 980, 62, DEEP, "c", on(t, T("c06", "nobody"), 1.2) * v)
    b = on(t, S("c07"))
    if b > 0:
        tab(c, "charge", 480, 222, b, 52); note(c, 480, 520, 580, 400, b)
        text(c, "?", 480, 580, 180, AMBER, "head", "c", vis(t, T("c07", "doesn't know"), S("c08")))
        pen(c, "I'm looking for a product", 230, 400, 60, AMBER, a=on(t, T("c08", "looking for"), 0.8)); pen(c, "and a little: how it's used", 230, 466, 60, AMBER, a=on(t, T("c08", "a little"), 0.8))
        h = [on(t, T("c09", "product")), on(t, T("c09", "use"))]; headers(c, 330, 150, ("product", "use"), 566, "q", h)
        cells(c, 330, 588, [3, 1], "q", on(t, T("c09", "in numbers")), 150, 90, 54, each=[on(t, T("c09", "three")), on(t, T("c09", "one"))])
        ring(c, t, "c07", 1500, 520)
        bh = on(t, T("c10", "badges")); headers(c, 1330, 130, ("product", "use"), 262, "k", bh)
        text(c, "the badges", 1090, 262, 40, SOFT, "sans", "c", bh)
        for i, w in enumerate(WORDS4):
            cue = [T("c10", "phone"), T("c10", "won't"), T("c10", "take"), T("c10", "and charge")][i]
            say = [T("c10", "one and zero"), T("c10", "zero and zero"), T("c10", "zero and two"), T("c10", "zero and one")][i]
            y = 340 + 140 * i; tab(c, w, 1090, y, on(t, cue), 42, w=210); cells(c, 1330, y - 40, [[1, 0], [0, 0], [0, 2], [0, 1]][i], "k", on(t, cue + 0.2), 130, 80, each=[on(t, say), on(t, say + 0.4)])

KEYS = [[1, 0], [0, 0], [0, 2], [0, 1]]; SC = [3, 0, 2, 1]
def part_d(c, t):
    b = on(t, S("d01") - 0.2)
    text(c, "charge's note", 300, 236, 42, AMBER, "semi", "c", b); headers(c, 480, 130, ("product", "use"), 166, "q", b)
    hot = lambda j: max([vis(t, T(i, p), T(i, p) + 1.3) for i, p, jj in (("d03", "three times one", 0), ("d03", "one times zero", 1), ("d04", "three times zero", 0), ("d04", "one times zero", 1), ("d06", "one times two", 1)) if jj == j] + [0])
    cells(c, 480, 184, [3, 1], "q", b, 130, 82, 48, hot=[hot(0), hot(1)])
    A = [S("d01") + 0.1 * i for i in range(4)]
    cue = [("d03", "three times one", "one times zero", "together"), ("d04", "three times zero", "one times zero", "that's zero"), ("d06", "take gets", "one times two", "take gets"), ("d06", "charge gets", "charge gets", "charge gets")]
    text(c, "score", 1430, 300, 40, INK, "semi", "c", on(t, T("d03", "together")))
    for i, (w, y) in enumerate(zip(WORDS4, RY)):
        tab(c, w, 300, y, on(t, A[i]), 42, w=210); cid, p1, p2, p3 = cue[i]
        k = KEYS[i]; cells(c, 480, y - 40, k, "k", on(t, A[i] + 0.15), 130, 80, hot=[vis(t, T(cid, p1), T(cid, p1) + 1.4), vis(t, T(cid, p2), T(cid, p2) + 1.4)] if i < 3 else None)
        a1, a2, a3 = on(t, T(cid, p1)), on(t, T(cid, p2) + (0.4 if i > 1 else 0)), on(t, T(cid, p3) + (0.1 if i < 2 else 0))
        if i == 3: a1, a2 = on(t, T(cid, p1)), on(t, T(cid, p1) + 0.2)
        rich(c, [("3", AMBER, "semi"), (" × ", INK, "sans"), (str(k[0]), TEAL, "semi")], 830, y + 16, 46, a=a1); text(c, "+", 990, y + 16, 46, INK, "sans", "c", a2)
        rich(c, [("1", AMBER, "semi"), (" × ", INK, "sans"), (str(k[1]), TEAL, "semi")], 1040, y + 16, 46, a=a2); text(c, "=", 1250, y + 16, 46, INK, "sans", "c", a3)
        sbox(c, str(SC[i]), 1430, y, a3, 124, 84, 50)
        if i > 1: text(c, "?", 1430, y + 24, 76, RED, "bold", "c", vis(t, T("d05", ["take get", "charge get"][i - 2]), T(cid, p3)))
    how = on(t, T("d02", "multiply the numbers"), 0.5)
    text(c, "multiply what's in the same place, add up", 830, 244, 38, SOFT, a=how)
    z = on(t, T("d07", "dot product"), 0.5); text(c, "a dot product", 826, 196, 76, INK, "head", a=z)
    ring(c, t, "d05", 1700, 900)
    pen(c, "what it asked for", 1514, RY[0] + 18, 48, DEEP, a=on(t, T("d08", "a high score"), 0.7)); pen(c, "not at all", 1514, RY[1] + 18, 48, DEEP, a=on(t, T("d08", "zero means"), 0.6))

def bar100(c, x, y, w, h, shares, a, labels=None, grow=1.0):
    """One hundred percent, cut into the four shares."""
    if a <= 0: return
    cols = [0xFFFFD21F, 0xFFFFF6C9, 0xFFFFE566, 0xFFFFEE99]; Y = y
    if shares:
        for s, k, n in zip(shares, cols, WORDS4):
            hh = h * s / 100 * grow; c.drawRect(skia.Rect.MakeXYWH(x, Y, w, hh), fill(k, a)); c.drawRect(skia.Rect.MakeXYWH(x, Y, w, hh), pen_(INK, 2.5, a))
            if labels: text(c, n, x + w + 18, Y + hh / 2 + 12, 36, INK, "semi", a=labels * a)
            Y += hh
    c.drawRect(skia.Rect.MakeXYWH(x, y, w, h), pen_(INK, 4, a))
def part_e(c, t):
    b = on(t, S("e01") - 0.2); toE = on(t, T("e08", "but by"), 0.6); coins = 1 - toE; T4 = [T("e01", x) for x in ("three", "zero", "two", "and one")]
    text(c, "score", 520, 262, 40, INK, "semi", "c", b)
    for i, (w, y) in enumerate(zip(WORDS4, RY)):
        y -= 20; tab(c, w, 300, y, b, 42, w=210); sbox(c, str(SC[i]), 520, y, on(t, T4[i]), 112, 80, 48)
    q = vis(t, T("e01", "how do they"), S("e04")); text(c, "a share?", 1500, 262, 40, SOFT, "sans", "c", 0)
    hb = on(t, T("e02", "a weight is")); final = on(t, T("e10", "phone gets"), 0.6)
    first = [53.3, 6.7, 26.7, 13.3]; last = [64.4, 3.2, 23.7, 8.7]; g = on(t, T("e07", "fifty three"), 0.7)
    sh = [lerp(p, r, final) for p, r in zip(first, last)] if g > 0 else None
    text(c, "100%", 1575, 262, 44, INK, "semi", "c", on(t, T("e02", "one hundred"))); bar100(c, 1510, 290, 130, 560, sh, hb, g, 1 if g > .99 else g)
    # the naive way
    m = vis(t, T("e03", "but a score"), S("e04") - 0.1)
    pen(c, "−1 ?", 720, 420, 90, RED, a=m); pen(c, "the badge can be the opposite", 720, 500, 54, RED, a=on(t, T("e03", "the opposite"), 0.8) * m)
    text(c, "score ÷ total", 720, 640, 60, INK, "semi", a=on(t, T("e03", "just divide"), 0.4) * m); cross(c, 900, 622, 64, on(t, T("e03", "just divide") + 0.6, 0.5) * m, 10)
    # coins
    if coins > 0 and t > S("e04"):
        text(c, "one coin, doubled for every point", 660, 262, 40, SOFT, a=on(t, T("e04", "double its coins")) * coins)
        steps = [[T("e05", "and phone"), T("e05", "and phone") + .45, T("e05", "eight coins") - .1], [], [T("e05", "take has"), T("e05", "four coins")], [T("e05", "two coins")]]
        for i, y in enumerate(RY):
            y -= 20; n = 1
            for s in steps[i]:
                if t >= s: n *= 2
            for k in range(8):
                if k < n:
                    born = S("e04") + 1.7 + 0.12 * i if k == 0 else steps[i][int(math.log2(k))]
                    fr = 0 if k == 0 else k - 2 ** int(math.log2(k)); p = on(t, born, 0.45); coin(c, lerp(690 + fr * 74, 690 + k * 74, p) if k else 690, y, 32, (1 if k and p > 0 else p) * coins)
            text(c, str(n), 1316, y + 16, 46, GOLDD, "semi", "r", on(t, S("e05")) * coins)
        h = on(t, S("e06")) * vis(t, S("e06"), S("e07")); sbox(c, "−1", 520, 890, h, 112, 80, 48, "r"); coin(c, 690, 890, 32, on(t, T("e06", "in half")) * h, True); coin(c, 690, 890, 32, h * (1 - on(t, T("e06", "in half")))); pen(c, "small, but never below zero", 760, 908, 56, DEEP, a=on(t, T("e06", "never below"), 0.7) * h)
        tt = on(t, T("e07", "fifteen")) * coins; line(c, 1220, 826, 1330, 826, tt, INK, 4); text(c, "15", 1316, 884, 50, GOLDD, "semi", "r", tt); text(c, "coins together", 1190, 882, 40, SOFT, "sans", "r", tt)
        for i, (s, cue) in enumerate(zip(("53%", "7%", "27%", "13%"), ("fifty three", "seven", "twenty seven", "thirteen"))):
            tm = T("e07", "won't has seven") if i == 1 else T("e07", cue); sbox(c, s, 1396, RY[i] - 20, on(t, tm) * coins, 116, 76, 42)
    # e
    e = on(t, T("e08", "two point seven"))
    if e > 0:
        rich(c, [("every point:  ", SOFT, "sans"), ("× 2", SOFT, "semi")], 660, 262, 42, a=e); line(c, 660 + tw("every point:  ", 42), 248, 660 + tw("every point:  × 2", 42) + 4, 248, on(t, T("e08", "two point seven") + .1), RED, 5)
        rich(c, [("× 2.718…", INK, "semi"), ("  = × e", INK, "bold")], 1010, 262, 42, a=on(t, T("e08", "that number") - 0.6))
        rows = [("e × e × e", "20.1", "phone gets e", "about twenty"), ("1", "1", "and won't", "still has one"), ("e × e", "7.4", "take gets", "seven point four"), ("e", "2.7", "charge gets", "two point seven")]
        for i, (f, v, p1, p2) in enumerate(rows):
            y = RY[i] - 20; text(c, f, 960, y + 16, 48, INK, "semi", "r", on(t, T("e09", p1))); text(c, "=", 1000, y + 16, 46, INK, "sans", "c", on(t, T("e09", p2))); text(c, v, 1170, y + 16, 50, INK, "bold", "r", on(t, T("e09", p2)))
        tt = on(t, T("e10", "divide by")); line(c, 1050, 826, 1190, 826, tt, INK, 4); text(c, "31.2", 1170, 884, 50, INK, "bold", "r", tt); text(c, "together", 1020, 882, 40, SOFT, "sans", "r", tt)
        for i, (s, p) in enumerate((("64%", "sixty four"), ("3%", "and won't"), ("24%", "twenty four"), ("9%", "nine"))): sbox(c, s, 1340, RY[i] - 20, on(t, T("e10", p)), 150, 84, 50)
    z = on(t, T("e11", "softmax"), 0.5); text(c, "softmax", 820, 1000, 100, INK, "head", a=z); pen(c, "the highest wins, but softly", 1260, 990, 56, DEEP, a=on(t, T("e11", "the highest"), 0.9))

VALS = [[10, 0], [0, 0], [5, 5], [10, 10]]; SH = [64, 3, 24, 9]; TAKE = [["6.4", "0"], ["0", "0"], ["1.2", "1.2"], ["0.9", "0.9"]]
def part_f(c, t):
    last = on(t, S("f12") - 0.1, 0.4); v = 1 - last; b = on(t, S("f01") - 0.2) * v; sw = on(t, T("f08", "take out phone"), 0.4); card = on(t, T("f08", "put in card"))
    if v > 0:
        flip = on(t, T("f11", "power gets"), 0.5); clear = on(t, S("f08"), 0.4) * (1 - flip)
        text(c, "share", 520, 262, 40, INK, "semi", "c", b); headers(c, 700, 120, ("power", "money"), 262, "v", b); headers(c, 1040, 120, ("power", "money"), 262, "s", on(t, S("f02")) * v * (1 - clear))
        cues = [T("f02", "ten and zero"), T("f04", "won't"), T("f03", "five and five"), T("f04", "and charge")]; took = [T("f02", "six point four"), T("f04", "empty"), T("f03", "one point two"), T("f04", "zero point nine")]
        flip = on(t, T("f11", "power gets"), 0.5); clear = on(t, S("f08"), 0.4) * (1 - flip)
        for i, (w, y) in enumerate(zip(WORDS4, RY)):
            y -= 20
            if i == 0: tab(c, w, 300, y, b * (1 - sw), 42, w=210); tab(c, "card", 300, y, card * v, 42, w=210, shadow=INDIGO)
            else: tab(c, w, 300, y, b, 42, w=210)
            sbox(c, f"{SH[i]}%", 520, y, b, 130, 80, 46); text(c, "of", 636, y + 14, 40, SOFT, "sans", "c", b)
            op = on(t, T("f01", "open the parcels") + 0.15 * i, 0.5)
            hot = [vis(t, cues[i], cues[i] + 1.6)] * 2
            if i == 0:
                cells(c, 700, y - 40, [10, 0], "v", op * v * (1 - sw), 120, 80, hot=hot); vv = on(t, T("f08", "zero for power")); cells(c, 700, y - 40, [0, 10], "v", card * v, 120, 80, each=[vv, on(t, T("f08", "ten for money"))], hot=[on(t, T("f08", "zero for power")) * (1 - on(t, S("f11")))] * 2)
            else: cells(c, 700, y - 40, VALS[i], "v", op * v, 120, 80, hot=hot)
            text(c, "=", 990, y + 16, 46, INK, "sans", "c", on(t, took[i]) * v * (1 - clear))
            tk = TAKE[i] if i or flip == 0 else ["0", "6.4"]
            cells(c, 1040, y - 40, tk, "s", on(t, took[i]) * v * (1 - clear), 120, 80, 42)
        s = on(t, T("f05", "add them up")) * v; line(c, 1030, 806, 1290, 806, s, INK, 4, fade=1 - clear); A, B = ("2.1", "8.5") if flip > 0 else ("8.5", "2.1")
        w1, w2 = (T("f11", "two point one"), T("f11", "eight point five")) if flip > 0 else (T("f05", "eight point five"), T("f05", "two point one"))
        text(c, A, 1100, 878, 66, INK, "bold", "c", on(t, w1) * v * (1 - clear)); text(c, B, 1220, 878, 66, INK, "bold", "c", on(t, w2) * v * (1 - clear))
        # the comparison, on the right
        x = 1400; cmp_ = on(t, S("f06")) * (1 - on(t, S("f08"), 0.4)) * v
        for y, name, p, m, cue in ((360, "plain average", 6.25, 3.75, "six and four"), (590, "with attention", 8.5, 2.06, "eight and a half")):
            a = on(t, T("f06", cue), 0.6) * cmp_; text(c, name, x, y - 24, 38, SOFT, a=a)
            for j, (n, q) in enumerate((("power", p), ("money", m))):
                yy = y + 58 * j; c.drawRect(skia.Rect.MakeXYWH(x, yy, 27 * q * a, 46), fill(0xFFB9B4E4 if j == 0 else INDIGOF, a)); c.drawRect(skia.Rect.MakeXYWH(x, yy, 27 * q * a, 46), pen_(INDIGO, 3, a)); text(c, f"{n} {round(q, 2) if q != 2.06 else 2.1}", x + 27 * q * a + 14, yy + 35, 34, INDIGO, "semi", a=a)
        so = on(t, T("f06", "comes out of a socket")) * cmp_; ic_bolt(c, 1430, 800, 84, so); pen(c, "a clear answer", 1480, 818, 58, DEEP, a=on(t, T("f06", "clear answer"), 0.7) * cmp_)
        r = on(t, T("f07", "added to the row")) * (1 - on(t, S("f08"), 0.4)) * v; text(c, "+", 770, 960, 60, INK, "bold", "c", r); strip(c, 240, 922, 440, 52, 12, 42, "d", r); text(c, "the row that charge already had", 240, 1012, 34, SOFT, a=r); arrow(c, 1100, 900, 820, 946, r, DEEP, 5, 0.12)
        dk = on(t, T("f07", "the message goes")) * (1 - on(t, S("f08"), 0.4)) * v; desk(c, 1430, 888, "Repairs", ic_wrench, dk)
        # what changes?
        o = on(t, S("f09")) * v
        for i, (n, cue) in enumerate((("the scores", "the scores"), ("the shares", "the shares"), ("the result", "or the result"))):
            y = 380 + 110 * i; text(c, n, 1390, y, 48, INK, "semi", a=on(t, T("f09", cue)) * v)
        for i, cue in enumerate(("scores are the same", "shares are too")): pen(c, "same", 1770, 382 + 110 * i, 60, TEAL, "r", on(t, T("f10", cue), 0.5) * v)
        pen(c, "new", 1770, 602, 60, RED, "r", on(t, T("f10", "only one parcel"), 0.5) * v)
        sb = on(t, T("f08", "badge stays")) * (1 - on(t, S("f11"), 0.3)) * v; cells(c, 1460, 780, [1, 0], "k", sb * (1 - on(t, S("f09"))), 120, 80); pen(c, "same badge", 1460, 760, 56, TEAL, a=sb * (1 - on(t, S("f09"))))
        ring(c, t, "f09", 1700, 850); desk(c, 1410, 800, "Billing", ic_bill, on(t, T("f11", "this message")) * v)
    if last > 0:
        a, b2 = on(t, T("f12", "keys decide"), 0.5), on(t, T("f12", "values decide"), 0.5)
        badge(c, 330, 380, 200, 140, a); text(c, "Keys decide who is heard.", 500, 415, 96, INK, "head", a=a); parcel(c, 330, 700, 200, 140, b2, b2); text(c, "Values decide what is said.", 500, 730, 96, INK, "head", a=b2)

_r = np.random.default_rng(7); _s2 = (_r.standard_normal((40000, 2)) * _r.standard_normal((40000, 2))).sum(1); _s128 = (_r.standard_normal((40000, 128)) * _r.standard_normal((40000, 128))).sum(1)
_soft = lambda z: np.exp(z - z.max(-1, keepdims=True)) / np.exp(z - z.max(-1, keepdims=True)).sum(-1, keepdims=True)
_G = json.load(open(os.path.join(ROOT, "random-words.json"))); BIG, SCALED = _G["raw"], _G["scaled"]
def part_g(c, t):
    v1 = vis(t, S("g01"), S("g03") - 0.1)
    text(c, "2 numbers", 130, 330, 64, INK, "semi", a=on(t, T("g02", "had two")) * v1); strip(c, 130, 370, 80, 80, 2, 9, "q", on(t, T("g02", "had two")) * v1); strip(c, 130, 470, 80, 80, 2, 11, "k", on(t, T("g02", "had two")) * v1)
    L = on(t, T("g02", "a hundred and twenty eight"), 1.1); text(c, "128 numbers", 130, 680, 64, INK, "semi", a=on(t, T("g02", "a hundred and twenty eight")) * v1); strip(c, 130, 720, 1660, 60, 128, 9, "q", (L > 0) * v1, L, 2.5); strip(c, 130, 800, 1660, 60, 128, 11, "k", (L > 0) * v1, L, 2.5)
    pen(c, "one product for every place, all added up", 960, 960, 66, DEEP, "c", on(t, T("g02", "one product"), 1.0) * v1)
    z = vis(t, S("g01") + 0.1, T("g01", "but when") - 0.2)
    for i, (n, tn) in enumerate((("score", "s"), ("share", "s"), ("mix", "v"))): sbox(c, n, 500 + 460 * i, 480, z, 260, 120, 60, tn); arrow(c, 500 + 460 * i - 310, 480, 500 + 460 * i - 150, 480, z if i else 0, DEEP, 6)
    pen(c, "all done by hand", 900, 720, 88, TEAL, "c", on(t, T("g01", "you did it"), 0.8) * z); tick(c, 1260, 690, 40, on(t, T("g01", "by hand"), 0.5) * z)
    z = vis(t, T("g01", "make it bigger"), S("g02")); text(c, "now make it bigger", 960, 520, 110, INK, "head", "c", z); pen(c, "every problem explains a piece of a real model", 960, 680, 72, DEEP, "c", on(t, T("g01", "each one explains"), 1.2) * z)
    text(c, "problem 1", 130, 210, 72, INK, "head", a=on(t, S("g02") + 0.15) * v1); text(c, "longer lists give bigger scores", 520, 208, 48, RED, "semi", a=on(t, T("g02", "longer lists")) * v1)
    v2 = vis(t, S("g03"), S("g05") - 0.1)
    if v2 > 0:
        text(c, "scores of random lists", 130, 200, 44, SOFT, a=v2); up = on(t, T("g04", "why is that bad"), 0.5)
        for x0, data, d, cue, lab, sd in ((130, _s2, 2, "with two numbers", "about 1.4", 1.41), (1000, _s128, 128, "with a hundred", "about 11", 11.3)):
            a = on(t, T("g03", cue), 0.5) * v2; g = on(t, T("g03", cue), 1.0); hist, _ = np.histogram(data, bins=61, range=(-36.6, 36.6)); hist = hist / hist.max(); w = 780; base = 640
            for i, h in enumerate(hist):
                hh = 330 * h * g; X = x0 + i * w / 61; c.drawRect(skia.Rect.MakeXYWH(X, base - hh, w / 61 - 2, hh), fill(MARKD if abs((i - 30) * 1.2) > sd else MARK, a))
            a = on(t, S("g03") + 0.4 + (0 if d == 2 else 0.4)) * v2; line(c, x0, base, x0 + w, base, 1, INK, 3, fade=a)
            for q in (-30, 0, 30): text(c, num(q), x0 + w / 2 + q / 73.2 * w, base + 42, 34, SOFT, "sans", "c", a)
            text(c, f"{d} numbers", x0 + w / 2, 280, 44, INK, "semi", "c", a); s = on(t, T("g03", "one point four" if d == 2 else "about eleven"), 0.5) * v2
            bracket(c, x0 + w / 2 - sd / 73.2 * w, x0 + w / 2 + sd / 73.2 * w, base + 74, s, 18, DEEP); text(c, lab, x0 + w / 2, base + 144, 48, DEEP, "bold", "c", s)
        a = on(t, T("g04", "eleven points"), 0.5) * v2; rich(c, [("11 points ahead", INK, "semi"), ("  =  e × e × … × e  ", SOFT, "sans"), ("≈ 60,000 ×", RED, "bold"), (" the coins", INK, "semi")], 960, 940, 60, "c", a)
    v3 = on(t, S("g05"))
    if v3 > 0:
        back = on(t, S("g08"), 0.4); v = v3 * (1 - back); m = on(t, S("g07"), 0.9)
        text(c, "8 random words, average of 20,000 tries", 130, 230, 42, SOFT, a=v)
        for i in range(8):
            g = on(t, T("g05", "in our test") + 0.05 * i, 0.7); h = lerp(BIG[i], SCALED[i], m) * 560 * g; X = 150 + i * 104
            c.drawRect(skia.Rect.MakeXYWH(X, 880 - h, 84, h), fill(MARK, v)); c.drawRect(skia.Rect.MakeXYWH(X, 880 - h, 84, h), pen_(INK, 3, v * g))
        line(c, 130, 880, 990, 880, 1, INK, 4, fade=v); text(c, "%d%%" % round(100 * lerp(BIG[0], SCALED[0], m)), 192, 860 - lerp(BIG[0], SCALED[0], m) * 560, 64, RED if m < .5 else TEAL, "bold", "c", on(t, T("g05", "ninety one")) * v); text(c, "the winner", 192, 936, 38, INK, "semi", "c", on(t, T("g05", "the winner")) * v); text(c, "the seven others", 620, 936, 38, SOFT, "sans", "c", on(t, T("g05", "the winner")) * v)
        text(c, "the repair", 1120, 330, 48, SOFT, a=on(t, S("g06")) * v)
        rich(c, [("score ÷ ", INK, "head"), ("√", RED, "head"), ("length", RED, "head")], 1120, 440, 92, a=on(t, T("g06", "divide every"), 0.5) * v); text(c, "√128 = 11.3", 1120, 550, 60, INK, "semi", a=on(t, T("g06", "for a hundred"), 0.4) * v); text(c, "and only then: softmax", 1120, 640, 44, SOFT, a=on(t, T("g06", "before softmax")) * v)
        pen(c, "back in the conversation", 640, 600, 66, TEAL, "c", on(t, T("g07", "the others"), 0.8) * v)
    b = on(t, S("g08"))
    if b > 0:
        text(c, "in our small example", 130, 230, 64, INK, "head", a=b); cols = ((700, "coins, × 2", (53, 7, 27, 13), "coins"), (1040, "with ÷ √2", (54, 6, 27, 13), "put it in"), (1380, "without", (64, 3, 24, 9), "i skipped"))
        for x, n, vs, cue in cols:
            a = on(t, T("g08", cue)); text(c, n, x, 312, 40, SOFT, "sans", "c", a)
            for y, s in zip(RY, vs): sbox(c, f"{s}%", x, y + 40, a, 160, 88, 50, "s" if x != 1380 else "d")
        for w, y in zip(WORDS4, RY): tab(c, w, 330, y + 40, b, 42, w=210)
        k = on(t, T("g08", "almost exactly"), 0.6); bracket(c, 620, 1120, 868, k, 20, RED); pen(c, "almost the same", 870, 950, 66, RED, "c", k)

def grid(c, x, y, s, vals, a=1.0, wipe=1.0, words=None, size=30, cover=0.0, hl=None, hla=0.0, nums=False, wa=1.0, n=6, skip=False):
    """Who takes how much from whom: a row for each word, a column for each word."""
    if a <= 0.004: return
    for r in range(n):
        for k in range(n):
            p = clamp(wipe * n * n - (r * n + k)); hide = k > r; q = float(vals[r][k]); X, Y = x + k * s, y + r * s
            c.drawRect(skia.Rect.MakeXYWH(X, Y, s, s), fill(mix(0xFFFFFFFF, 0xFFFFC400, clamp(q)), a * p * (1 - (cover if hide else 0))))
            if hide and cover > 0:
                c.save(); c.clipRect(skia.Rect.MakeXYWH(X, Y, s, s)); c.drawRect(skia.Rect.MakeXYWH(X, Y, s, s), fill(0xFFE3EAE9, a * cover))
                for j in range(-1, 5): c.drawLine(X + j * s / 3, Y + s, X + j * s / 3 + s, Y, pen_(0xFFB9C7C5, 2.5, a * cover))
                c.restore()
            c.drawRect(skia.Rect.MakeXYWH(X, Y, s, s), pen_(0xFF9FB0AF, 1.6, a * p))
            if nums and not (hide and cover > .5): text(c, "%d" % round(100 * q), X + s / 2, Y + s / 2 + s * .13, s * .36, INK, "semi", "c", a * p * nums, rise=False)
    c.drawRect(skia.Rect.MakeXYWH(x, y, s * n, s * n), pen_(INK, 3.5, a))
    if words:
        for i, w in enumerate(words): text(c, w, x - 16, y + (i + .5) * s + size * .35, size, TEAL if 0 else INK, "semi", "r", a * wa); text(c, w, x + (i + .5) * s, y - 16, size * .88, INK, "semi", "c", a * wa)
    if hl is not None and hla > 0: c.drawRoundRect(skia.Rect.MakeXYWH(x - 4, y + hl * s - 4, s * n + 8, s + 8), 6, 6, pen_(RED, 7, a * hla))
_g6 = np.random.default_rng(5).random((6, 6)) * .8 + .1
def part_h(c, t):
    b = on(t, S("h01")); k = on(t, S("h02"), 0.6); s1 = 1 - k
    if s1 > 0:
        for i, w in enumerate(WORDS6): tab(c, w, 330 + i * 250, 520, b * s1, 48)
        for i in range(6):
            for j in range(6):
                if i != j: arrow(c, 330 + i * 250, 460, 330 + j * 250, 460, on(t, T("h01", "charge") if i == 5 else T("h01", "every word") + .08 * i, 0.5) * s1, RED if i == 5 else 0xFF9DB3B1, 4 if i == 5 else 2.5, 0.3 if j < i else -0.3, 12)
    if k > 0:
        X = {"q": 230, "k": 700, "v": 1476}; W2, H2 = 260, 312; Y = 230
        cue = {"q": T("h02", "called q"), "k": T("h02", "you get k"), "v": T("h02", "you get v")}; st = {"q": T("h02", "put all the notes"), "k": T("h02", "with the badges"), "v": T("h02", "with the parcels")}
        turn = on(t, T("h05", "turned on its side"), 0.9); fade = 1
        for i, w in enumerate(WORDS6): text(c, w, 214, Y + (i + .5) * 52 + 12, 34, INK, "semi", "r", k)
        for tn in "qkv":
            wp = on(t, st[tn], 1.1)
            if tn == "k" and turn > 0:
                c.save(); cx, cy = X["k"] + 130, Y + 156; c.translate(cx, cy); c.rotate(-90 * turn); c.scale(1, lerp(1, -1, turn) if False else 1); table(c, -130, -156, W2, H2, 6, 10, 60, "k", 1, 1); c.restore()
            else: table(c, X[tn], Y, W2, H2, 6, 10, {"q": 50, "k": 60, "v": 70}[tn], tn, k * (wp > 0), wp)
            rich(c, [(tn.upper(), TONES[tn][0], "head")] + ([("T", TONES["k"][0], "head", 0.5 * turn + .01, .45)] if tn == "k" else []), X[tn] + 130, Y - 24, 84, "c", on(t, cue[tn]))
        g = on(t, T("h03", "the scores fill"), 1.4); ga = on(t, T("h03", "the scores fill")); grid(c, 1084, Y, 52, _g6, ga, g, hl=5, hla=on(t, T("h04", "one word")) * (1 - on(t, S("h05"))))
        text(c, "×", 592, Y + 178, 64, INK, "bold", "c", on(t, T("h03", "every note"))); text(c, "→", 1036, Y + 176, 56, INK, "bold", "c", ga)
        text(c, "6 × 6 scores", 1240, Y + 366, 40, SOFT, "sans", "c", on(t, T("h03", "six by six")))
        hh = on(t, T("h04", "one word")) * (1 - on(t, S("h05"))); pen(c, "the row of charge: what it takes from each word", 960, 690, 66, RED, "c", on(t, T("h04", "how much"), 1.0) * hh)
        # the formula
        y = 830; sz = 118; parts = [("softmax(", INK, T("h06", "softmax")), ("Q", AMBER, T("h05", "q times k")), ("K", TEAL, T("h05", "q times k") + .3), ("T", TEAL, T("h05", "small t")), (" ÷ ", INK, T("h06", "divide by")), ("√d", RED, T("h06", "square root")), (")", INK, T("h06", "softmax")), ("  ×  ", INK, T("h06", "and times v")), ("V", INDIGO, T("h06", "times v"))]
        x = 960 - sum(tw(p, sz * (.5 if p == "T" else 1), "head") for p, *_ in parts) / 2
        for p, cl, tm in parts:
            z = sz * .5 if p == "T" else sz; text(c, p, x, y - (sz * .42 if p == "T" else 0), z, cl, "head", a=on(t, tm, 0.5)); x += tw(p, z, "head")
        x0 = 960 - sum(tw(p, sz * (.5 if p == "T" else 1), "head") for p, *_ in parts) / 2; xs = [x0]
        for p, *_ in parts: xs.append(xs[-1] + tw(p, sz * (.5 if p == "T" else 1), "head"))
        for (i0, i1, lab, cl, cue2) in ((1, 4, "match", DEEP, T("h05", "every note next")), (5, 6, "list length", RED, T("h06", "the length")), (0, 1, "shares", INK, T("h06", "makes shares")), (8, 9, "open the parcels", INDIGO, T("h06", "open the parcels"))):
            a = on(t, cue2, 0.6); pen(c, lab, (xs[i0] + xs[i1]) / 2, y + 74, 50, cl, "c", a)
        pt = on(t, T("h07", "twenty seventeen"), 0.6); text(c, "Attention Is All You Need, 2017", 960, 985, 44, SOFT, "semi", "c", pt)

def curve(c, x, y, w, h, vals, color, p, ymax=3.6, sw=6):
    n = len(vals); k = max(2, int(n * p)); P = skia.Path(); sm = np.convolve(np.pad(vals, (12, 12), "edge"), np.ones(25) / 25, "valid")
    for i in range(0, k, 6): (P.moveTo if i == 0 else P.lineTo)(x + w * i / n, y + h - h * min(sm[i], ymax) / ymax)
    c.drawPath(P, pen_(color, sw))
def typed(c, s, x, y, size, t, t0, color=INK, cps=26, f="monob"): text(c, s[:max(0, int((t - t0) * cps))], x, y, size, color, f, rise=False)
def part_i(c, t):
    v = vis(t, S("i01"), S("i02")); text(c, "problem 2", 960, 400, 72, SOFT, "head", "c", on(t, S("i01") + 0.1) * v); text(c, "a success that isn't one", 960, 560, 110, INK, "head", "c", on(t, T("i01", "looks like success"), 0.5) * v)
    v = vis(t, S("i02"), S("i03") - 0.1)
    if v > 0:
        ws = ["my", "phone", "won't", "take", "a", "charge"]; X = 330
        for i, w in enumerate(ws):
            g = T("i02", "it guesses"); r = T("i02", "show it the right"); allp = on(t, T("i02", "every place"), 0.6); shown = 1 if i < 2 else (on(t, r) if i == 2 else allp)
            tab(c, w, 330 + i * 250, 440, v * shown, 48); 
            if i == 2: box(c, 330 + i * 250 - 84, 396, 168, 88, "s", v * on(t, S("i02")) * (1 - on(t, r)), r=12); text(c, "?", 830, 462, 60, INK, "bold", "c", v * on(t, g) * (1 - on(t, r)))
            if 0 < i: arrow(c, 330 + (i - 1) * 250, 380, 330 + i * 250 - 14, 380, v * (on(t, g, 0.5) if i == 2 else allp), RED, 5, -0.3)
        pen(c, "guess the next word", 830, 280, 70, RED, "c", v * on(t, T("i02", "guessing the next"), 0.8)); pen(c, "every place, at once", 960, 660, 76, DEEP, "c", v * on(t, T("i02", "every place"), 0.8))
    v = vis(t, S("i03"), S("i04") - 0.1); G, GX, GY = 104, 420, 300
    if v > 0:
        r = on(t, T("i03", "row for phone")); q = on(t, T("i03", "this square")); grid(c, GX, GY, G, _g6 * .55, v, words=WORDS6, size=36, hl=1, hla=r)
        c.drawRect(skia.Rect.MakeXYWH(GX + 2 * G, GY + G, G, G), fill(RED, .85 * q * v)); text(c, "won't", GX + 2.5 * G, GY + 1.5 * G + 12, 32, 0xFFFFFFFF, "bold", "c", q * v)
        a = on(t, T("i03", "exactly the word"), 0.6) * v; tab(c, "phone", 1290, 380, a, 46); text(c, "has to guess", 1290, 480, 42, SOFT, "sans", "c", a); tab(c, "won't", 1290, 570, a, 46, "r", shadow=None); arrow(c, 1160, 570, GX + 3 * G + 20, GY + 1.5 * G + 20, on(t, T("i03", "look at the answer"), 0.6) * v, RED, 6, 0.15); pen(c, "it can see the answer", 1420, 760, 72, RED, "c", on(t, T("i03", "look at the answer"), 0.8) * v)
    v = vis(t, S("i04"), S("i12") - 0.1)
    if v > 0:
        cx = on(t, S("i07"), 0.7); PY, PH = 330, lerp(480, 250, cx); a = on(t, T("i05", "a low score")) * v; P1, P2 = 0xFF0E7C74, RED
        for i, (m, d) in enumerate((('my phone won\'t take a charge', 'repairs'), ('our bill has a strange charge', 'billing'), ('the laptop lost its charge', 'repairs'), ('my card needs a new charge', 'billing'))):
            z = vis(t, T('i04', 'some short') + .25 * i, S('i05')) * v; y = 330 + 140 * i; box(c, 330, y, 900, 104, 'w', z, r=10, shadow=0xFFC9D5D3); text(c, m, 370, y + 68, 46, INK, 'semi', a=z); text(c, '→  ' + d, 1290, y + 68, 46, DEEP, 'semi', a=z)
        z = vis(t, S("i04") + 0.1, T("i04", "we made up")); pen(c, "what happens if you let it look?", 960, 500, 92, DEEP, "c", z)
        n1, n2 = on(t, T("i04", "two very small")), on(t, T("i04", "can look ahead")); k = a
        X0, XW = 330, 1200
        for y0, n, cl, z in ((230, "model 1: sees only what came before", P1, n1), (230, "", RED, n2)): pass
        c.drawRect(skia.Rect.MakeXYWH(130, 186, 40, 14), fill(P1, n1 * v)); text(c, "model 1", 190, 208, 44, P1, "semi", a=n1 * v); c.drawRect(skia.Rect.MakeXYWH(560, 186, 40, 14), fill(P2, n1 * v)); text(c, "model 2", 620, 208, 44, P2, "semi", a=n1 * v); text(c, "can look ahead", 800, 208, 44, SOFT, a=n2 * v)
        text(c, "trained on made-up support messages", 1790, 208, 34, SOFT, "sans", "r", on(t, T("i04", "support messages")) * v)
        if k > 0:
            text(c, "training score", X0 - 30, PY - 40, 36, SOFT, a=k); text(c, "low is good", X0 + 240, PY - 40, 36, SOFT, "semi", a=k); line(c, X0, PY, X0, PY + PH, 1, INK, 4, fade=k); line(c, X0, PY + PH, X0 + XW, PY + PH, 1, INK, 4, fade=k); text(c, "0", X0 - 22, PY + PH + 12, 36, SOFT, "sans", "r", k); text(c, "training →", X0 + XW, PY + PH + 48, 34, SOFT, "sans", "r", k)
            yb = PY + PH - PH * .69 / 3.6; line(c, X0, yb, X0 + XW, yb, on(t, T("i05", "the best honest"), 0.7), INK, 3, [12, 12], k); text(c, "best honest score: 0.7", X0 + XW - 6, yb - 22, 38, INK, "semi", "r", on(t, T("i05", "zero point seven")) * k)
            if t > T("i06", "the first model"): curve(c, X0, PY, XW, PH, D["mask"], P1, on(t, T("i06", "the first model"), 1.4))
            if t > T("i06", "the one that"): curve(c, X0, PY, XW, PH, D["nomask"], P2, on(t, T("i06", "the one that"), 1.4))
            text(c, "0.69", X0 + XW + 20, yb + 14 - 22 * cx, 46, P1, "bold", a=on(t, T("i06", "gets zero point")) * k); text(c, "0.001", X0 + XW + 20, PY + PH - 2 + 18 * cx, 46, P2, "bold", a=on(t, T("i06", "almost zero")) * k); pen(c, "brilliant?", 1240, PY + 90, 80, P2, a=on(t, T("i06", "looks brilliant"), 0.6) * k)
        if cx > 0:
            for y, cl, rest, cid in ((740, P1, " won't take a charge → repairs", "i08"), (880, P2, " lost its a a charge → billing", "i09")):
                z = on(t, S("i07")) * v; box(c, 330, y - 58, 1330, 92, "w", z, r=10, stroke=cl); text(c, "my phone", 360, y + 4, 46, SOFT, "monob", a=on(t, T("i07", "my phone")) * v)
                if v > .99 and t > T(cid, "my phone"): typed(c, rest, 360 + tw("my phone", 46, "monob"), y + 4, 46, t, T(cid, "my phone") + .5, cl, 17)
            pen(c, "what went wrong?", 960, 1000, 72, RED, "c", vis(t, T("i10", "what went wrong"), S("i11"), 0.7) * v); ring(c, t, "i10", 1740, 980, "")
            text(c, "it learnt to copy the next word. Now there isn't one.", 960, 995, 52, INK, "semi", "c", on(t, T("i11", "only learnt to copy"), 0.6) * v)
    v = on(t, S("i12"))
    if v > 0:
        cv = on(t, T("i12", "cover these"), 0.9); grid(c, GX, GY, G, _g6 * .55, v, words=WORDS6, size=36, cover=cv); X = 1160
        text(c, "looks ahead", X, 380, 46, SOFT, a=on(t, T("i12", "looks ahead")));
        rich(c, [("score = ", INK, "semi"), ("−∞", RED, "bold")], X, 460, 66, a=on(t, T("i12", "minus infinity"), 0.4)); rich(c, [("share = ", INK, "semi"), ("0", RED, "bold")], X, 556, 66, a=on(t, T("i12", "zero coins"), 0.4))
        z = on(t, T("i12", "causal mask"), 0.5); text(c, "the causal", X, 700, 92, INK, "head", a=z); text(c, "mask", X, 790, 92, INK, "head", a=z); pen(c, "too good to be true? check the mask", 1790, 985, 70, RED, "r", on(t, T("i13", "too good"), 1.0))

def part_j(c, t):
    v = 1 - on(t, S("j07"), 0.4); b = on(t, S("j01")) * v
    G, GX, GY = 106, 330, 300; sw = on(t, S("j03"), 0.5)
    if v > 0:
        text(c, "real shares, in percent", 130, 200, 44, SOFT, a=b)
        P, K = D["grid_phone"], D["grid_card"]; hl = on(t, T("j02", "row for charge"))
        if sw < 1: grid(c, GX, GY, G, P, b * (1 - sw), words=WORDS6, size=36, cover=1, nums=1, hl=5, hla=hl)
        if sw > 0:
            W2 = ["my", "card", "won't", "take", "a", "charge"]; rv = on(t, T("j04", "not at card"), 0.4); Q = [r[:] for r in K]
            if rv == 0: Q[5] = [0] * 6
            grid(c, GX, GY, G, Q, sw * v, words=W2, size=36, cover=1, nums=1 , hl=5, hla=1)
            if rv < 1:
                for j in range(6): c.drawRect(skia.Rect.MakeXYWH(GX + j * G + 2, GY + 5 * G + 5, G - 4, G - 8), fill(PAPER, (1 - rv) * sw * v)); text(c, "?", GX + (j + .5) * G, GY + 5.5 * G + 18, 50, RED, "bold", "c", (1 - rv) * sw * v)
        X = 1080; s0 = v * (1 - on(t, S("j05"), 0.4))
        p1 = on(t, T("j02", "seventy one"), 0.5) * (1 - sw) * v; text(c, "71%", X, 420, 120, INK, "head", a=p1); text(c, "to phone", X + 260, 420, 56, INK, "semi", a=p1); p2 = on(t, T("j02", "the rest"), 0.5) * (1 - sw) * v; text(c, "29%", X, 560, 120, SOFT, "head", a=p2); text(c, "to itself", X + 290, 560, 56, SOFT, "semi", a=p2); pen(c, "nobody told it to", X, 720, 72, DEEP, a=on(t, T("j02", "nobody told"), 0.8) * (1 - sw) * v)
        ring(c, t, "j03", 1600, 560)
        c1 = on(t, T("j04", "one percent"), 0.5) * s0; text(c, "1%", X, 420, 120, RED, "head", a=c1); text(c, "to card", X + 200, 420, 56, INK, "semi", a=c1); c2 = on(t, T("j04", "ninety eight"), 0.5) * s0; text(c, "98%", X, 560, 120, INK, "head", a=c2); text(c, "to itself", X + 290, 560, 56, INK, "semi", a=c2); desk(c, X, 650, "Billing", ic_bill, on(t, T("j04", "billing")) * s0); tick(c, X + 400, 716, 34, on(t, T("j04", "that's right"), 0.5) * s0, TEAL, 11)
        a5 = on(t, S("j05")) * v
        if a5 > 0:
            text(c, "how much charge looks at that word", X, 300, 36, SOFT, a=a5)
            items = [("phone", 71.1), ("laptop", 70.5), ("tablet", 71.2), ("watch", 70.5), ("camera", 71.7), ("speaker", 71.9), ("card", 1.0), ("account", .6), ("bill", .9), ("statement", .9), ("invoice", .9)]
            for i, (n, q) in enumerate(items):
                dev = i < 6; a = on(t, T("j05", "if there's a device" if dev else "it must be about money") + .05 * i) * v; y = 350 + i * 46 + (24 if not dev else 0); text(c, n, X + 170, y + 30, 34, INK, "semi", "r", a); c.drawRect(skia.Rect.MakeXYWH(X + 190, y, 5.2 * q * a, 34), fill(MARK, a)); c.drawRect(skia.Rect.MakeXYWH(X + 190, y, 5.2 * q * a, 34), pen_(INK, 2.5, a)); text(c, "%d%%" % round(q), X + 206 + 5.2 * q * a, y + 30, 34, INK, "semi", a=a)
            z = on(t, S("j06"), 0.4) * v; 
        pen(c, "it shows where, not why", 1790, 985, 80, RED, "r", on(t, T("j06", "it shows you"), 1.0) * v)
    a = on(t, S("j07"))
    if a > 0:
        text(c, "heads", 960, 240, 120, INK, "head", "c", on(t, T("j07", "called heads"), 0.5))
        for i in range(8):
            z = on(t, T("j07", "a real model" ) + .12 * i, 0.4) if i else a; X, Y = 250 + (i % 4) * 390, 330 + (i // 4) * 330; m = np.tril(np.random.default_rng(90 + i).random((6, 6)) ** (2 + i % 3)); m = np.array(D["grid_phone"]) if i == 0 else m / m.sum(1, keepdims=True); grid(c, X, Y, 42, np.sqrt(m), z, cover=1)
            o = on(t, T("j07", "own notes") + .06 * i); 
            for q, tn in enumerate("qkv"): c.drawRoundRect(skia.Rect.MakeXYWH(X + 264, Y + 16 + 78 * q, 48, 48), 8, 8, fill(TONES[tn][1], o)); c.drawRoundRect(skia.Rect.MakeXYWH(X + 264, Y + 16 + 78 * q, 48, 48), 8, 8, pen_(TONES[tn][0], 3.5, o))
        text(c, "a drawing: each head looks for something else", 960, 1000, 36, SOFT, "sans", "c", on(t, T("j07", "own notes")))

def part_k(c, t):
    v = 1 - on(t, S("k04") - 0.1, 0.4)
    if v > 0:
        b = on(t, S("k01")) * v; text(c, "the order of the words", 130, 220, 72, INK, "head", a=b); p = io((t - T("k02", "change the order")) / 1.2); order = [2, 0, 3, 1]; up = on(t, S("k03"), 0.5); f = v * (1 - up)
        if f > 0:
            for i, w in enumerate(WORDS4):
                y = lerp(RY[i], RY[order[i]], p) + 10; a = on(t, S("k01") + .5 + .1 * i) * f; tab(c, w, 300, y, a, 42, w=210); cells(c, 480, y - 40, KEYS[i], "k", a, 110, 80); sbox(c, str(SC[i]), 820, y, a, 112, 80, 48); sbox(c, f"{SH[i]}%", 980, y, a, 140, 80, 46); cells(c, 1100, y - 40, VALS[i], "v", a, 110, 80)
            r = on(t, S("k02")) * f; line(c, 1090, 826, 1330, 826, r, INK, 4); text(c, "8.5", 1155, 896, 60, INK, "bold", "c", r); text(c, "2.1", 1265, 896, 60, INK, "bold", "c", r); pen(c, "still the same", 1380, 890, 76, RED, a=on(t, T("k02", "so is the result"), 0.7) * f)
        a, d = on(t, T("k03", "the dog")) * v, on(t, T("k03", "the cat", 2 if clips["k03"].chars.count("thecat") > 1 else 1)) * v
        for ws, y, z in ((("the", "dog", "chased", "the", "cat"), 420, a), (("the", "cat", "chased", "the", "dog"), 640, d)):
            for i, w in enumerate(ws): tab(c, w, 440 + i * 260, y, on(t, (T("k03", "the dog") if y == 420 else T("k03", "the cat chased")) + .15 * i) * v, 56, tone="w", shadow={"dog": AMBER, "cat": INDIGO}.get(w, DEEP))
        pen(c, "same words, same average", 960, 850, 80, RED, "c", on(t, T("k03", "the cat chased") + 1.2, 0.8) * v)
    b = on(t, S("k04"))
    if b > 0:
        text(c, "put the position into the numbers", 130, 220, 72, INK, "head", a=vis(t, S("k04") + 0.2, T("k04", "by turning") - 0.3)); text(c, "turn each arrow by its position", 130, 220, 72, INK, "head", a=on(t, T("k04", "by turning"), 0.5)); g = on(t, T("k04", "the later a word"), 1.8); step = 24
        for i, w in enumerate(WORDS6):
            x = 260 + i * 280; y = 440; r = 96; a = on(t, T("k04", "as an arrow") + .08 * i); tab(c, w, x, 610, b, 42); c.drawCircle(x, y, r, pen_(HAIR, 4, a)); c.drawLine(x, y, x, y - r, pen_(HAIR, 3, a)); an = math.radians(-90 + step * (i + 1) * g); arrow(c, x, y, x + r * .92 * math.cos(an), y + r * .92 * math.sin(an), a, AMBER if i == 5 else TEAL, 7, 0, 18)
            text(c, str(i + 1), x, 712, 36, SOFT, "semi", "c", on(t, T("k04", "the position") + .1 * i))
        m = on(t, T("k05", "when a note"), 0.5); pairs = ((1, 3, 400), (3, 5, 1130))
        for i, j, x in pairs:
            y, r = 860, 100; q = on(t, T("k05", "the difference") + (0 if i == 1 else .5), 0.5); a1, a2 = (math.radians(-90 + step * (n + 1)) for n in (i, j)); P = skia.Path(); P.moveTo(x, y); P.addArc(skia.Rect.MakeXYWH(x - 62, y - 62, 124, 124), math.degrees(a1), math.degrees(a2 - a1) * q); c.drawPath(P, pen_(MARKD, 16, m))
            for an, cl in ((a1, TEAL), (a2, AMBER)): arrow(c, x, y, x + r * math.cos(an), y + r * math.sin(an), m, cl, 7, 0, 18)
            text(c, f"{WORDS6[i]} and {WORDS6[j]}", x + 150, y - 24, 40, INK, "semi", a=m); text(c, "two apart, same angle", x + 150, y + 30, 38, SOFT, a=q)
        z = on(t, T("k05", "rope"), 0.5); rich(c, [("RoPE", INK, "head"), ("   rotary position embedding", SOFT, "sans", .45)], 960, 1012, 72, "c", z)

def part_l(c, t):
    v = 1 - on(t, S("l04") - .1, .4)
    if v > 0:
        b = on(t, S("l01")) * v; text(c, "how big does the grid get?", 130, 220, 72, INK, "head", a=on(t, T("l01", "how big"), .5) * v); s = 46; X1, X2, Y = 330, 940, 320
        g1 = on(t, T("l02", "six times six"), .9); m = np.random.default_rng(3).random((12, 12)) * .7 + .1; grid(c, X1, Y, s, m, v * (g1 > 0), g1); text(c, "6 words", X1 + 138, Y + 330, 46, INK, "semi", "c", on(t, S("l02")) * v); text(c, "36", X1 + 138, Y + 420, 92, INK, "head", "c", on(t, T("l02", "thirty six")) * v)
        text(c, "12 words", X2 + 276, Y + 606, 46, INK, "semi", "c", on(t, T("l02", "twelve words")) * v); text(c, "?", X2 + 276, Y + 330, 200, RED, "head", "c", vis(t, T("l02", "how many do"), S("l03")) * v); ring(c, t, "l02", 1720, 900)
        g2 = on(t, S("l03"), 1.0); grid(c, X2, Y, s, m, v * (g2 > 0), g2, n=12)
        if g2 >= 1:
            for q in (1,): line(c, X2 + 276, Y, X2 + 276, Y + 552, 1, INK, 6, fade=v); line(c, X2, Y + 276, X2 + 552, Y + 276, 1, INK, 6, fade=v)
        text(c, "144", X2 + 650, Y + 170, 110, INK, "head", a=on(t, S("l03")) * v); rich(c, [("text  ", SOFT, "sans"), ("× 2", INK, "bold")], X2 + 610, Y + 300, 56, a=on(t, T("l03", "twice as long")) * v); rich(c, [("grid  ", SOFT, "sans"), ("× 4", RED, "bold")], X2 + 610, Y + 380, 56, a=on(t, T("l03", "four times")) * v)
    v = vis(t, S("l04"), S("l05") - .1)
    if v > 0:
        for i in range(3): box(c, 170 + i * 16, 290 - i * 16, 210, 280, "w", on(t, T("l04", "a very long") + .1 * i) * v, r=6)
        if t > T("l04", "a very long"): [line(c, 232, 340 + k * 40, 380 - (60 if k == 5 else 0), 340 + k * 40, 1, SOFT, 5, fade=on(t, T("l04", "a very long") + .3) * v) for k in range(6)]
        text(c, "131,072 tokens", 500, 400, 84, INK, "head", a=on(t, T("l04", "a hundred and thirty"), .5) * v); text(c, "a token is a word, or a piece of one", 504, 470, 42, SOFT, a=on(t, T("l04", "a token is")) * v)
        rich(c, [("131,072 × 131,072 = ", SOFT, "semi"), ("17,179,869,184 squares", INK, "bold")], 170, 700, 60, a=on(t, T("l04", "seventeen billion"), .5) * v); text(c, "for one head", 170, 770, 42, SOFT, a=on(t, T("l04", "only one head")) * v); rich(c, [("× 2 bytes = ", SOFT, "semi"), ("34 GB", RED, "head", 1.5)], 170, 910, 60, a=on(t, T("l04", "thirty four"), .5) * v)
    v = on(t, S("l05"))
    if v > 0:
        X, Y, s = 170, 330, 44; n = 12; p = clamp((t - T("l05", "small blocks")) / 5.5) * 16; end = on(t, S("l07"), .4); f = v * (1 - end)
        text(c, "FlashAttention", 170, 250, 72, INK, "head", a=on(t, T("l05", "flash attention"), .5) * f)
        c.drawRect(skia.Rect.MakeXYWH(X, Y, n * s, n * s), fill(0xFFFFFFFF, f))
        for i in range(16):
            bx, by = X + (i % 4) * 3 * s, Y + (i // 4) * 3 * s; act = 1 if int(p) == i and 0 < p < 16 else 0; c.drawRect(skia.Rect.MakeXYWH(bx, by, 3 * s, 3 * s), fill(MARK, f * act)); c.drawRect(skia.Rect.MakeXYWH(bx, by, 3 * s, 3 * s), pen_(INK if act else HAIR, 5 if act else 2.5, f))
            if i < int(p): tick(c, bx + 1.5 * s, by + 1.5 * s, 18, f, 0xFF9DB3B1, 6)
        c.drawRect(skia.Rect.MakeXYWH(X, Y, n * s, n * s), pen_(INK, 4, f)); pen(c, "one block at a time, never all of it", X, 960, 58, DEEP, a=on(t, T("l05", "never store"), .8) * f)
        k = on(t, T("l05", "while a model writes")) * f; text(c, "the KV cache", 960, 250, 72, INK, "head", a=on(t, T("l05", "k v cache"), .5) * f); 
        for i, w in enumerate(WORDS6):
            a = on(t, T("l05", "it keeps") + .16 * i) * f; y = 350 + i * 94; tab(c, w, 1070, y, k * a, 38, w=170); strip(c, 1200, y - 26, 250, 52, 9, 60 + i, "k", a); strip(c, 1480, y - 26, 250, 52, 9, 70 + i, "v", a)
        text(c, "badges", 1325, 302, 34, TEAL, "semi", "c", on(t, T("l05", "it keeps")) * f); text(c, "parcels", 1605, 302, 34, INDIGO, "semi", "c", on(t, T("l05", "it keeps")) * f); pen(c, "kept, not made again", 1340, 960, 58, DEEP, "c", on(t, T("l05", "make them again"), .8) * f)
        if end > 0:
            X, Y, w, h = 330, 250, 900, 600; line(c, X, Y, X, Y + h, 1, INK, 4, fade=end); line(c, X, Y + h, X + w, Y + h, 1, INK, 4, fade=end); text(c, "length of the prompt →", X + w, Y + h + 56, 40, SOFT, "sans", "r", end); text(c, "squares to work out", X + 24, Y + 20, 40, SOFT, a=end); P = skia.Path(); P.moveTo(X, Y + h); q = on(t, S("l07") + .3, 2.2)
            for i in range(1, int(100 * q) + 1): P.lineTo(X + w * i / 100, Y + h - h * .96 * (i / 100) ** 2)
            c.drawPath(P, pen_(RED, 9)); text(c, "slower", 1320, 420, 100, INK, "head", a=on(t, T("l07", "slower"), .4)); text(c, "costs more", 1320, 540, 90, INK, "head", a=on(t, T("l07", "cost more"), .4))

CODE = [[("import numpy as np", "x")], [], [("q = np.array([3, 1])", "q"), ("                             # the note", "d")], [("K = np.array([[1, 0], [0, 0], [0, 2], [0, 1]])", "k"), ("      # the badges", "d")], [("V = np.array([[10, 0], [0, 0], [5, 5], [10, 10]])", "v"), ("  # the parcels", "d")], [], [("scores = K @ q", "x")], [("e = np.exp(scores)", "x"), ("                               # softmax,", "d")], [("shares = e / e.sum()", "x"), ("                             # in two lines", "d")], [("result = shares @ V", "x"), ("                              # open the parcels", "d")], [], [("print(shares.round(2), result.round(1))", "x")]]
def code(c, t, times, q=(3, 1), a=1.0, y0=190):
    """The code card, on ink, one line at a time."""
    cl = {"x": 0xFFEFF5F3, "q": 0xFFFFD27A, "k": 0xFF8FE0D2, "v": 0xFFC9C4FF, "d": 0xFF7F9998}
    with pop(c, 960, 540, a): c.drawRoundRect(skia.Rect.MakeXYWH(139, y0 + 9, 1660, 640), 18, 18, fill(DEEP, a * .4)); c.drawRoundRect(skia.Rect.MakeXYWH(130, y0, 1660, 640), 18, 18, fill(0xFF0C2225, a))
    for i, (ln, tm) in enumerate(zip(CODE, times)):
        x = 176; n = max(0, int((t - tm) * 60))
        for s, k in ln:
            if k == "q": s = f"q = np.array([{q[0]}, {q[1]}])"
            text(c, s[:n], x, y0 + 62 + i * 50, 36, cl[k], "mono", rise=False, a=a); x += tw(s, 36, "mono"); n = max(0, n - len(s))
def part_m(c, t):
    b = on(t, S("m01")); n = [S("m01") + .6, 0, T("m02", "the note"), T("m02", "the badges"), T("m02", "the parcels"), 0, T("m02", "the scores"), T("m02", "softmax"), T("m02", "softmax") + .7, T("m02", "opening"), 0, S("m03")]; code(c, t, n, a=b)
    r = on(t, T("m03", "you get")); box(c, 130, 866, 1660, 110, "w", r, shadow=0xFFC9D5D3); text(c, "[0.64 0.03 0.24 0.09]", 176, 936, 46, INK, "monob", a=on(t, T("m03", "the shares"))); text(c, "[8.5 2.1]", 900, 936, 46, INK, "monob", a=on(t, T("m03", "the same result"))); pen(c, "just like by hand", 1740, 938, 62, RED, "r", on(t, T("m03", "worked out by hand"), .8))

def part_n(c, t):
    v = 1 - on(t, S("n04") - .1, .4); 
    if v > 0:
        text(c, "your turn", 130, 230, 110, INK, "head", a=on(t, S("n01")) * v); a = on(t, S("n02")) * v; rich(c, [("1,000 tokens", INK, "semi"), ("  →  ", SOFT, "sans"), ("3,000 tokens", INK, "semi")], 130, 420, 64, a=a); text(c, "how many times as many squares?", 130, 510, 52, SOFT, a=on(t, T("n02", "how many times")) * v); X, Y = 1200, 300
        c.drawRect(skia.Rect.MakeXYWH(X, Y, 180, 180), fill(MARK, a)); c.drawRect(skia.Rect.MakeXYWH(X, Y, 180, 180), pen_(INK, 4, a)); ring(c, t, "n02")
        for i in range(1, 9): z = on(t, S("n03") + .15 * i) * v; bx, by = X + (i % 3) * 180, Y + (i // 3) * 180; c.drawRect(skia.Rect.MakeXYWH(bx, by, 180, 180), fill(MARK, .55 * z)); c.drawRect(skia.Rect.MakeXYWH(bx, by, 180, 180), pen_(INK, 4, z))
        text(c, "9 times", 130, 720, 130, TEAL, "head", a=on(t, S("n03"), .5) * v); text(c, "3 × the rows, 3 × the columns", 134, 800, 48, SOFT, a=on(t, T("n03", "three times as many rows")) * v)
    b = on(t, S("n04"))
    if b > 0:
        tab(c, "a word", 330, 330, b, 52); badge(c, 760, 360, 280, 180, b); text(c, "key", 760, 392, 56, TEAL, "head", "c", b); text(c, "same", 760, 520, 46, SOFT, "semi", "c", on(t, T("n04", "don't touch"))); parcel(c, 1180, 350, 280, 180, b); z = on(t, T("n04", "change the value")); text(c, "value", 1180, 382, 56, INDIGO, "head", "c", b); text(c, "new", 1180, 520, 46, RED, "bold", "c", z)
        text(c, "a bigger share?", 130, 700, 92, INK, "head", a=on(t, T("n04", "bigger share"), .5)); ring(c, t, "n04"); text(c, "No.", 900, 700, 130, RED, "head", a=on(t, S("n05"), .4))
        rich(c, [("the share", INK, "bold"), (" comes from ", SOFT, "sans"), ("query", AMBER, "bold"), (" and ", SOFT, "sans"), ("key", TEAL, "bold")], 130, 830, 56, a=on(t, T("n05", "the share comes"))); rich(c, [("the value", INDIGO, "bold"), (" is only what's handed over", SOFT, "sans")], 130, 920, 56, a=on(t, T("n05", "the value only")))

def part_o(c, t):
    b = on(t, S("o01")); box(c, 130, 170, 1660, 800, "w", b, shadow=DEEP, r=22); text(c, "“How does attention work?”", 190, 270, 72, INK, "head", a=on(t, T("o01", "how attention")))
    line(c, 190, 306, 1730, 306, b, HAIR, 3)
    L = [("1", [("Every token makes a ", INK, "sans"), ("query", AMBER, "bold"), (", a ", INK, "sans"), ("key", TEAL, "bold"), (" and a ", INK, "sans"), ("value", INDIGO, "bold"), (".", INK, "sans")], T("o02", "every token")), ("2", [("The ", INK, "sans"), ("query", AMBER, "bold"), (" is compared with every ", INK, "sans"), ("key", TEAL, "bold"), (" it can see: dot product ÷ √d.", INK, "sans")], T("o02", "the query is")), ("3", [("Softmax turns the scores into ", INK, "sans"), ("shares", INK, "bold"), (".", INK, "sans")], T("o02", "softmax")), ("4", [("The output is the average of the ", INK, "sans"), ("values", INDIGO, "bold"), (", weighted by those shares.", INK, "sans")], T("o02", "and the output"))]
    for i, (n, parts, tm) in enumerate(L):
        a = on(t, tm); y = 400 + i * 92; c.drawCircle(222, y - 14, 30, fill(DEEP, a)); text(c, n, 222, y + 2, 40, 0xFFFFFFFF, "bold", "c", a); rich(c, parts, 280, y, 46, a=a)
    a = on(t, T("o03", "name the catch")); text(c, "the catch", 190, 790, 46, RED, "bold", a=a); text(c, "the grid grows with the square of the text", 440, 790, 46, INK, a=on(t, T("o03", "the grid grows"))); a = on(t, T("o04", "your example")); text(c, "your story", 190, 880, 46, TEAL, "bold", a=a); text(c, "two messages, one word, two desks", 440, 880, 46, INK, a=on(t, T("o04", "two messages")))

def part_p(c, t):
    z = on(t, S("p03") - .1, .5); v = 1 - z
    if v > 0:
        ch = on(t, T("p01", "change the note"), .4) > .5; code(c, t, [S("p01") - 3] * 12, (0, 3) if ch else (3, 1), on(t, S("p01")) * v)
        if v == 1: loop(c, 176 + tw("q = np.array(", 36, "mono") + 72, 190 + 150, 110, 38, on(t, T("p01", "zero and three"), .6), RED, 6)
        pen(c, "which word wins?", 960, 950, 96, RED, "c", on(t, T("p01", "which word"), .8) * v)
    if z > 0:
        c.save(); c.translate(0, 60)
        x1 = slip(c, 130, 200, "My phone won't take a charge.".split(), ic_phone, z); x2 = slip(c, 130, 480, "My card won't take a charge.".split(), ic_card, z); desk(c, 1430, 200, "Repairs", ic_wrench, z); desk(c, 1430, 480, "Billing", ic_bill, z)
        a = on(t, T("p03", "it asks"), .7); arrow(c, x1[5], 196, x1[1], 196, a, AMBER, 7, .16, 20); arrow(c, x2[5], 476, x2[1], 476, a, AMBER, 7, .16, 20); arrow(c, 1100, 263, 1412, 263, on(t, T("p03", "it asks") + .4, .6), DEEP, 6); arrow(c, 1100, 543, 1412, 543, on(t, T("p03", "it asks") + .4, .6), DEEP, 6); c.restore()
        text(c, "it asks its neighbours", 960, 850, 110, INK, "head", "c", on(t, T("p03", "it asks"), .5))

PARTS = {k: globals()["part_" + k] for k in CHAPTERS}
