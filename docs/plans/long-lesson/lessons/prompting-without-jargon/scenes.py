"""Prompting without jargon: the drawings. 3^7 = 2,187 dots; every detail keeps a third of them."""
import math
import numpy as np, skia
import kit
from kit import *
from common import *
from common import quiz, interview, doc, clockface, toggle
import timeline as TL
TITLE = ["Prompting", "without jargon"]; SUB = "two messages, five minutes, and a haircut"; SIGNS = ["message-circle", "scissors", "image" if 0 else "images", "list-checks"]; NEXT = "AI for writing and summarising"
CHAPTERS = dict(a="two messages", b="seven gaps", c="tell them what's going on", d="show a photo", e="give it a number", f="look in the mirror", g="the finished message", h="small moves", i="do one together", j="what it can't do", k="your turn", l="in an interview", m="try it")
Y = (0xFFE3B48E, 0xFF2D2A33, 0xFFE2B800); kit.PEOPLE.update(cut=(*Y, "short"), red=(Y[0], 0xFFC2452D, Y[2], "short"), barber=(0xFFC98E68, 0xFF4A2B1F, 0xFF0F4B50, "bun"), sister=(0xFFB37A55, 0xFF1E1A1D, 0xFF8A4B86, "braid"))
# ---- the dots
N = 2187; _r = np.random.default_rng(8); _pos = _r.permutation(N); _tz = np.zeros(N, int)
for i in range(N):
    k, n = 0, i
    while k < 7 and n % 3 == 0: k += 1; n //= 3
    _tz[i] = k if i else 7
_pos[0], _w = 81 * 11 + 52, _pos[0]; _j = np.where(_pos == 81 * 11 + 52)[0]
for q in _j:
    if q: _pos[q] = _w
def dots(x0, y0, pitch, closed, a=1.0, grow=1.0, color=TEAL):
    """closed: seven values 0..1, one a gap. Gap k closes: a third of what's left stays."""
    if a <= .004: return
    if G.c.getTotalMatrix().getScaleX() < .2: G.c.drawRect(rect(x0, y0, pitch * 81, pitch * 27), fill(SOFT, a * grow)); return          # so the camera sees the faint dots too
    log("t", x0, y0, pitch * 81, pitch * 27, a * grow); left = 3 ** (7 - sum(closed)); big = clamp((1 - math.log(max(left, 1)) / math.log(N)) * 1.1)
    for s in range(8):
        ix = np.where(_tz == s)[0]; die = clamp(closed[s]) if s < 7 else 0
        pts = [skia.Point(x0 + pitch * (_pos[i] % 81) + pitch / 2, y0 + pitch * (_pos[i] // 81) + pitch / 2) for i in ix]
        al = a * grow if s >= 7 else a * grow * (1 - .84 * die); r = lerp(pitch * .30, lerp(pitch * .36, pitch * .85, big), 1 - die) * lerp(.4, 1, grow)
        p = skia.Paint(AntiAlias=True, Color=col(mix(color, SOFT, die * .6), al), StrokeWidth=2 * r, StrokeCap=skia.Paint.kRound_Cap); G.c.drawPoints(skia.Canvas.kPoints_PointMode, pts, p)
def target(x0, y0, pitch): return x0 + pitch * 52.5, y0 + pitch * 11.5
GAPS = [("who's writing?", "pen-line"), ("who's it for?", "users"), ("which subjects?", "book"), ("which day?", "calendar"), ("what time?", "clock"), ("what does it cost?", "wallet"), ("how long?", "file-text")]
def phone(x, y, w, h, a, who="", tone=WHITE):
    if a > .004: G.c.drawRoundRect(rect(x, y, w, h), 46, 46, fill(tone, a)); G.c.drawRoundRect(rect(x, y, w, h), 46, 46, stroke(INK, 6, a)); txt(who, x + w / 2, y + 62, 34, SOFT, "semi", "c", a) if who else None
def mirror(who, cx, cy, s, a, mood="calm", look=0, glint=True, **k):
    """A hairdresser's mirror with somebody in it."""
    if a <= .004: return
    with pop(cx, cy, a): G.c.drawLine(cx, cy + s * .5, cx, cy + s * .78, stroke(GOLDD, s * .07, a)); G.c.drawCircle(cx, cy, s * .59, fill(GOLD, a)); G.c.drawCircle(cx, cy, s * .59, stroke(GOLDD, 4, a)); person(who, cx, cy, s, a, mood, look, **k)
def msg(x, y, w, ls, a, tone="t", size=40, lh=1.45, cues=None, colr=INK, f="sans"):
    h = size * lh * len(ls) + size * 1.1; bubble(x, y, w, h, tone, a); [txt(l, x + 36, y + size * 1.35 + size * lh * i, size, colr, f, a=(P(cues[i]) if cues else 1) * a) for i, l in enumerate(ls)]
def s_open():
    c = P("a01"); ph = 1 - P("a04-0.3", .35)
    with grp(a=ph):
        f1, f2 = V("a02", "a03"), P("a03")
        for i, (x, k, n, t) in enumerate(((430, "a01", 13, "r"), (1490, "a01+0.3", 5, "t"))):
            a = P(k); on = [f1, f2][i]; w = wob(i, 4); h = [620, 360][i]
            with grp(x + w[0], 520 + w[1], z=1 + .04 * on, a=1 - .5 * [f2, f1][i]): doc(x - 250 + w[0], 200 + w[1], 500, h, a, "", TONES[t][0] if on > .02 else None, i + 3, [15, 7][i]); [ic(nm, x - 190 + 90 * j, 770, 56, P(at("a02:with five") + .09 * j), c_) for j, (nm, c_) in enumerate((("star", GOLDD), ("heart", RED), ("sun", AMBER), ("sparkles", INDIGO), ("thumbs-up", TEAL)))] if i == 0 else None; mark(x + 245, 205, i == 1, P(["a02:he can't", "a03:he sends"][i]), 48)
        person("ravi", 960, 380, 260, P("a01:the same man"), "glad" if G.t > at("a03") else "oh" if G.t > at("a02:he can't") else "calm", K(0, ("a02", -.7, .5), ("a03", .7, .5))); disc("bot", 960, 640, 66, P("a01:the same assistant"), "t")
        chip("5 minutes", 960, 840, 54, "y", P("a01:about five"), icon="timer"); head("180 words", 430, 940, 90, RED, "c", "a02:a hundred"); hand("any school in the world", 1490, 700, 64, RED, "c", V("a02:any school", "a03", .9)); hand("to all the parents", 1490, 700, 70, TEAL, "c", P("a03:to all of", .9))
    b = P("a04")
    if b > 0:
        with grp(a=1 - P("a05-0.3", .35)):
            for i, (n, t, c) in enumerate((("wallet", "a better tool", "a04:a better tool"), ("lock", "a secret trick", "a04:a secret trick"), ("sparkles", "a magic word", "a04:a magic word"))): x = 400 + 560 * i; soon(x - 220, 320, 440, 420, "a04", at(c), 28); p = P(c); txt("?", x, 590, 170, HAIR, "bold", "c", V("a04", c)); card(x - 220, 320, 440, 420, "w", p, 28, hard=mix(HAIR, SOFT, .4)); disc(n, x, 480, 96, p, "d"); txt(t, x, 670, 56, INK, "semi", "c", p); cross(x, 480, 70, P(at(c) + .35, .5), 14)
    if G.t > at("a05") - .1:
        with grp(a=1 - P("a06-0.3", .35)): head("So what did he change?", 960, 560, 130, INK, "c", "a05"); guess("a05", 960, 760)
    d = P("a06")
    if d > 0: txt("a very long course", 560, 760, 62, SOFT, "semi", "c", P("a06+0.3")); ic("graduation-cap", 560, 480, 340, P("a06+0.2"), SOFT, fade=1 - .6 * P("a06:get your hair")); cross(560, 480, 140, P("a06:or you could"), 14, mix(RED, PAPER, .2)); mirror("new", 1320, 480, 360, P("a06:get your hair"), "calm"); ic("scissors", 1640, 320 + 12 * math.sin(G.t * 5), 130, P("a06:get your hair+0.3"), DEEP); [num(str(i + 1), 1140 + 120 * i, 900, "g", P(at("a06:the same four") + .12 * i), 92, 92, 52, r=46) for i in range(4)]
def s_ravi():
    o = 1 - P("b03-0.3", .35); person("ravi", 330, lerp(470, 330, P("b02", .7, io)), lerp(360, 240, P("b02", .7, io)), P("b01"), "glad" if G.t < at("b03") else "oh", .5)
    with grp(a=o):
        for i, (n, t, c) in enumerate((("graduation-cap", "tuition centre, grades 8 to 10", "b01:a small tuition"), ("calendar-days", "new weekend classes", "b01:new classes"), ("users", "the parents should know", "b01:tell the parents"))): p = V(c, "b02"); y = 330 + 180 * i; q = V("b01", c); ghost(636, y - 64, 128, 128, q, 64); grey(800, y - 10, 520 - 90 * (i % 2), 1, q, 44, 22); disc(n, 700, y, 64, p, "tiy"[i]); txt(t, 800, y + 20, 58, INK, "semi", a=p)
    w = P("b02"); z = P("b03", .8, io); y = lerp(480, 250, z)
    bubble(540, y, 1230, 140, "w", w); typed("Write a message about weekend classes.", 590, y + 88, 54, INK, "semi", "b02", 22, hold=.3)
    r = P("b03"); card(540, 470, 1230, 400, "w", r, 24, hard=RED); [txt(l, 600, 570 + 90 * i, 56, INK, "sans", a=P(c)) for i, (l, c) in enumerate((("Dear students,", "b03:dear students"), ("we offer all subjects,", "b03:we offer"), ("with our expert faculty.", "b03:with our expert")))]
    line(850, 645, 1160, 645, P("b03:he teaches maths"), RED, 9); hand("maths and science", 1230, 660, 62, RED, a=P("b03:maths and science", .8)); line(830, 735, 1200, 735, P("b03:and there's no"), RED, 9); hand("just him", 1270, 755, 72, RED, a=P("b03:there's him", .7)); arrow(1240, 790, 480, 480, P("b03:there's him", .8), RED, 7, .15) if 0 else None
GC = ["b04:who's writing", "b04:who's it for", "b04:which subjects", "b04:which day", "b04:what time", "b04:what does it cost", "b04:and how long"]
def gaps(x, y, cues, closed=None, w=520, s=1.0, a=1.0, cols=1, guessn=None):
    for i, (t, n) in enumerate(GAPS):
        p = P(cues[i]) if cues else 1; cl = closed[i] if closed else 0; X, Y_ = x + (w + 30) * (i % cols), y + 96 * s * (i // cols)
        if p * a <= .004: continue
        ghost(X, Y_, w, 78 * s, a * p * (1 - cl), 16); card(X, Y_, w, 78 * s, "t", cl * a, 16, spring=False) if cl > .01 else None; ic(n, X + 46 * s, Y_ + 39 * s, 42 * s, p, mix(RED, TEAL, cl), fade=a); txt(t, X + 92 * s, Y_ + 53 * s, 40 * s, mix(RED, TEAL, cl), "semi", a=p * a); tick(X + w - 44 * s, Y_ + 39 * s, 15 * s, cl, TEAL, 7)
        if guessn is not None: [G.c.drawCircle(X + w - 130 * s + 44 * s * j, Y_ + 39 * s, 13 * s, fill([TEAL, AMBER, INDIGO][j], a * P(at(guessn) + .09 * i + .1 * j))) for j in range(3)]
def s_gaps():
    o = 1 - P("b06-0.3", .35)
    with grp(a=o):
        W_ = "Write a message about weekend classes.".split(); x = 200; f = P("b04:six words")
        for i, w in enumerate(W_): ww = tw(w, 56, "semi"); txt(w, x, 300, 56, INK, "semi", a=P(at("b04") + .08 * i)); num(str(i + 1), x + ww / 2, 370, "y", P(at("b04:six words") + .09 * i), 62, 62, 36, r=31); x += ww + 30
        gaps(200, 450, GC, None, 740, 1.15, 1, 2, "b05:three sensible"); 
        head("7 gaps", 1360, 890, 110, RED, "c", "b05:seven gaps")
        disc("bot", 1580, 300, 80, P("b04:why does it"), "t")
    if o < 1:
        a = 1 - o; z = P("b07", .6, io); S7 = ["b06:three for the first", "b06:three for the second"] + [at("b06:and so on") + .25 * i for i in range(5)]
        C7 = ["b07", "b07:three times three", "b07:times three is twenty", "b07:eighty one", "b07:two hundred", "b07:seven hundred", "b07:two thousand"]
        for i in range(7):
            p = P(S7[i]); x = 240 + 240 * i; ghost(x - 95, 250, 190, 190, a * P(at("b06-0.2") + .04 * i) * (1 - p), 24); on = P(C7[i]); w = wob(i, 3); card(x - 95 + w[0], 250 + w[1], 190, 190, "w", p * a, 24, hard=mix(HAIR, TEAL, on)); txt("3", x + w[0], 385 + w[1], 110, mix(INK, TEAL, on), "head", "c", p * a); txt("×", x + 120, 365, 60, SOFT, "semi", "c", p * a) if i < 6 else None; ic(GAPS[i][1], x, 510, 54, p, SOFT)
        vs = [3, 9, 27, 81, 243, 729, 2187]; k = -1
        for i in range(7): k = i if G.t >= at(C7[i]) + (.1 if i else 0) else k
        if k >= 0 and G.t > at("b07"): q = P(C7[k], .35); head(count(vs[k]), 960, 800, lerp(150, 260, (k + 1) / 7), TEAL, "c", a=min(1, q * 1.3 + .3)); hand("different messages", 960, 940, 80, DEEP, "c", P("b07:two thousand", .9))
        guess("b06", 960, 760, "how many?")
def s_dots():
    gr = P("b08", 1.4); x0, y0, p = 150, 190, 20; z = P("b09:every detail", .9, io); dots(x0, y0, p, [z] + [0] * 6, 1, gr); tx, ty = target(x0, y0, p)
    loop(tx, ty, 34, 34, P("b08:one of these", .8), RED, 6); G.c.drawCircle(tx, ty, lerp(6, 12, P("b08:one of these")), fill(RED, P("b08:one of these"))); hand("Ravi's message", tx + 60, ty + 22, 64, RED, a=P("b08:is the message", .9)) if 0 else None
    chip("2,187 messages", 330, 830, 56, "w", V("b08", "b09")); person("ravi", 720, 850, 150, V("b08:ravi has", "b09"), "calm"); arrow(800, 820, tx - 20, ty + 50, V("b08:ravi has", "b09"), RED, 6, .2); disc("bot", 1420, 850, 74, P("b08:he's asked"), "t"); txt("blind", 1530, 870, 64, RED, "semi", a=V("b08:blind", "b09"))
    txt("It isn't stupid.", 160, 860, 70, INK, "semi", a=P("b09:so it isn't")); txt("It's guessing.", 720, 860, 70, RED, "semi", a=P("b09:it's guessing")); hand("one detail: two thirds gone", 160, 960, 76, TEAL, a=P("b09:two thirds", .9))
def s_hair():
    o = 1 - P("c02-0.3", .35)
    with grp(a=o):
        k = clamp((G.t - at("c01:you get a")) / .25); mirror("new" if k < .5 else "cut", 520, 470, 420, P("c01"), "calm" if k < 1 else "oh"); ic("scissors", 830, 300 + 26 * math.sin(G.t * 9), 150, P("c01"), DEEP); bubble(960, 330, 760, 150, "w", P("c01:cut my hair")); txt("Cut my hair, please.", 1010, 425, 62, INK, "semi", a=P("c01:cut my hair")); hand("you get a haircut", 980, 660, 88, TEAL, a=P("c01:you get a", .8)); hand("but not yours", 980, 790, 88, RED, a=P("c01:you probably", .8))
    if o < 1:
        u = P("c02:the first habit", .8, io); b = 1 - o
        with grp(960, 540, dy=-90 * u, z=lerp(1, .84, u), a=b):
            mirror("new", 420, 480, 380, 1, "glad", .5, talk=at("c02:i've got") < G.t < at("c02:that's the first")); [ghost(760, 260 + 190 * i, 1000, 150, V("c02:so what do" if 0 else "c02", c), 26) for i, c in enumerate(("c02:i've got", "c02:i want to look"))]; [bubble(760, 260 + 190 * i, 1000, 150, "i", P(c)) or txt(t, 810, 355 + 190 * i, 56, INDIGO, "semi", a=P(c)) for i, (t, c) in enumerate((("I've got an interview tomorrow.", "c02:i've got"), ("Serious, but not like my father.", "c02:i want to look")))]
        num("1", 330, 890, "g", P("c02:the first habit"), 110, 110, 64, r=55); head("context", 430, 925, 110, TEAL, cue="c02:context"); hand("= what's going on", 880, 925, 84, DEEP, a=P("c02:it just means", .9))
FP = [("who you are", "user-round", "c03:who you are", "t"), ("who reads it", "users", "c03:who's going", "i"), ("why you need it", "lightbulb", "c03:why you need", "y"), ("facts only you know", "key-round", "c03:and the facts", "a")]
CL = ["c04:i run a", "c05:it's for parents", "c04:maths and science", "c05:new weekend", "c05:every saturday", "c05:seventeen dollars", "e05"]
ORD = [0, 2, 1, 3, 4, 5, 6]
def s_context():
    o = 1 - P("c04-0.3", .35)
    with grp(a=o):
        for i, (t, n, c, k) in enumerate(FP): x, y = 130 + 850 * (i % 2), 230 + 330 * (i // 2); p = P(c); w = wob(i, 4); ghost(x, y, 800, 280, P(at("c03") + .12 * i) * (1 - P(at(c) + .2, .3)), 26); card(x + w[0], y + w[1], 800, 280, "w", p, 26, hard=TONES[k][0] if k != "y" else GOLD); disc(n, x + 150 + w[0], y + 140 + w[1], 84, p, k); txt(t, x + 268 + w[0], y + 160 + w[1], 49, INK, "semi", a=p)
    if o < 1:
        a = 1 - o; x0, y0, p = 800, 190, 12.4; C = [P(CL[g], .8, io) for g in ORD[:6]] + [0]; dots(x0, y0, p, C, a); tx, ty = target(x0, y0, p); six = P("c06", .6)
        fac = [("I run a tuition centre,", "c04:i run a"), ("grades 8 to 10.", "c04:grades eight" if 0 else "c04:for grades"), ("Maths and science.", "c04:maths and science"), ("For parents, on WhatsApp.", "c05:it's for parents"), ("New weekend classes,", "c05:new weekend"), ("from Sat, 5 December.", "c05:from saturday"), ("Sat and Sun, 9 to 11.", "c05:every saturday"), ("$17 a month. 15 seats.", "c05:seventeen dollars")]
        card(130, 190, 620, 740, "w", a, 24, hard=TEAL); [grey(170, 256 + 84 * i, 500 - 70 * (i % 3), 1, a * V("c04", c), 44, 18) for i, (_, c) in enumerate(fac)]; [txt(t, 166, 270 + 84 * i, 42, INK, "semi", a=P(c)) or marker(158, 228 + 84 * i, tw(t, 44, "semi") + 26, 58, V(c, at(c) + 1.6), MARK, .0) for i, (t, c) in enumerate(fac)]
        n = 2187
        for g in ORD[:6]: n = n // 3 if G.t > at(CL[g]) + .35 else n
        k = max([at(CL[g]) + .35 for g in ORD[:6] if G.t > at(CL[g]) + .35], default=at("c04")); head(count(n), 1290, 800, 190, TEAL, "c", a=min(1, .4 + P(k, .35))); txt("possible messages left", 1290, 880, 46, SOFT, "semi", "c", a)
        cl = [P(CL[i], .5) for i in range(7)]; [disc(GAPS[g][1], 890 + 134 * j, 590, 42, a, "t" if cl[g] > .5 else "d") or tick(922 + 134 * j, 560, 14, cl[g], TEAL, 7) for j, g in enumerate(ORD)]
        chip("6 gaps closed", 1290, 960, 46, "t", six)
def s_price():
    o = 1 - P("c10-0.3", .35)
    with grp(a=o):
        w = P("c07"); card(130, 200, 760, 480, "w", w, 24, hard=TEAL); [txt(t, 190, 300 + 96 * i, 52, INK, "semi", a=w) for i, t in enumerate(("New weekend classes", "from Sat, 5 December.", "9 to 11. 15 seats."))]; g = P("c07:without the price"); ghost(180, 560, 420, 84, g * (1 - P("c09:twelve dollars")), 14); txt("$17 a month", 200, 620, 52, INK, "semi", a=w * (1 - g)); 
        for i, (t, n, c) in enumerate((("leave it out?", "eraser", "c08:would it"), ("ask him?", "circle-help", "c08:or ask"))): p = P(c) * (1 - P("c09-0.3", .35)); disc(n, 1080, 330 + 190 * i, 74, p, "id"[i]); txt(t, 1190, 352 + 190 * i, 64, INK, "semi", a=p)
        guess("c08", 1350, 720)
        q = P("c09:it just makes"); txt("it makes one up", 980, 290, 72, RED, "semi", a=q); v = P("c09:twelve dollars"); marker(178, 566, 430, 78, v, 0xFFF6B9AE); txt("$12 a month", 200, 622, 52, RED, "semi", a=v); hand("looks normal, is wrong", 980, 420, 74, RED, a=P("c09:it looks completely", .9))
        r = P("c09:and then sixty"); [person(["maria", "sam", "divya", "tom", "sana", "leo", "nina", "asha"][i % 8], 1010 + 104 * (i % 8), 580 + 116 * (i // 8), 92, P(at("c09:and then sixty") + .04 * i), "oh" if i % 3 else "sad", ring=False) for i in range(16)]; txt("60 parents: “Why do we pay more?”", 130, 850, 50, INK, "semi", a=P("c09:sixty parents"))
    if o < 1:
        a = 1 - o; txt("one more sentence", 960, 540, 100, INK, "head", "c", V("c10", "c10:use only")); [bubble(260, 230 + 200 * i, 1400, 150, "t", P(c)) or txt(t, 320, 328 + 200 * i, 62, TEAL, "semi", a=P(c)) for i, (t, c) in enumerate((("Use only these facts.", "c10:use only"), ("If something's missing, ask me.", "c10:and if something's")))]
        disc("bot", 420, 810, 90, P("c10:it doesn't work"), "t"); arrow(540, 810, 820, 810, P("c10:a way out"), TEAL, 9); ic("door-open", 930, 800, 150, P("c10:a way out"), TEAL); hand("a way out", 1040, 830, 92, TEAL, a=P("c10:a way out", .8)); 
def s_photo():
    o = 1 - P("d02:because words", .35)
    with grp(a=o):
        num("2", 200, 260, "g", P("d01:habit two"), 120, 120, 70, r=60); mirror("new", 480, 560, 380, P("d01"), "glad", .5); phone(960, 220, 460, 700, P("d01:you take out")); ghost(1020, 350, 340, 340, V("d01:you take out+0.3", "d01:a photo"), 170); ic("image", 1190, 520, 120, V("d01:you take out+0.3", "d01:a photo"), 0xFFB9C6C5); person("cut", 1190, 520, 340, P("d01:a photo"), "glad"); hand("like this", 1190, 800, 84, TEAL, "c", P("d01:like this", .7)); head("10 min", 1640, 480, 90, TEAL, "c", "d02:ten minutes"); txt("saved", 1640, 560, 54, TEAL, "semi", "c", P("d02:ten minutes"))
    b = 1 - o; e = 1 - P("d03:but if you", .35)
    with grp(a=b * e):
        for i, (t, c, ws) in enumerate((("a bit shorter", "d02:a bit shorter", ["cut", "new", "red"]), ("kind of natural", "d02:kind of", []))): bubble(130 + 860 * i, 210, 800, 150, "w", P(c)); txt(t, 530 + 860 * i, 306, 62, INK, "semi", "c", P(c))
        t0 = "d03:write it friendly"; d = P(t0); [person(w, 300 + 264 * i, 530, 200, P(at("d02:something different") + .1 * i) * (1 - d), "calm") for i, w in enumerate(("cut", "new", "red", "tom", "leo", "sam"))]
        bubble(260, 440, 1400, 150, "i", d); txt("Write it friendly, but professional.", 320, 538, 62, INDIGO, "semi", a=d)
        for i in range(10): x, y = 220 + 165 * i, 720; q = P(at("d03:ask ten people") + .07 * i); doc(x - 65, y - 20 + 26 * math.sin(i * 2.1), 130, [170, 120, 200, 150, 90, 190, 130, 160, 110, 180][i], q, "", TONES["tiardtiard"[i]][0], i, None, 30, top=30)
    if e < 1:
        g = 1 - e; card(150, 230, 700, 620, "w", g, 24, hard=GOLD); txt("a message you liked", 200, 310, 46, AMBER, "semi", a=g); [bar(200, 370 + 62 * i, [560, 480, 590, 420, 530, 300][i], 22, 1, "y", g * P(at("d03:but if you") + .1 * i), 10, edge=False) for i in range(6)]; arrow(880, 540, 1040, 540, P("d03:write it like"), TEAL, 10); bubble(1060, 440, 710, 190, "t", P("d03:write it like")); txt("Write it like this.", 1110, 558, 64, TEAL, "semi", a=P("d03:write it like")); hand("now it's clear", 1410, 790, 92, TEAL, "c", P("d03:it's clear", .8))
PR = [("store" if 0 else "package", "A steel bottle.", "Stays cold all day.", "Built for summer.", "d04:a steel bottle", "d04:stays cold", "d04:built for"), ("sun", "A linen shirt.", "Breathes in the heat.", "Made for summer.", "d04:a linen", "d04:breathes in", "d04:made for"), ("briefcase", "A shopping bag.", "Carries the whole market.", "Ready for summer.", "d05", "d06:carries", "d06:ready for")]
def thing(i, x, y, a):
    """A bottle, a shirt, a shopping bag."""
    if a <= .004: return
    st, fl = TONES["tiy"[i]]; st = INK if i == 2 else st
    with pop(x, y, a, .3, 10):
        G.c.drawCircle(x, y, 66, fill(fl, a)); G.c.drawCircle(x, y, 66, stroke(st, 3, a)); pn = stroke(st, 5, a); q = skia.Path()
        if i == 0: G.c.drawRoundRect(rect(x - 17, y - 18, 34, 58), 9, 9, pn); G.c.drawRect(rect(x - 9, y - 36, 18, 18), pn); G.c.drawLine(x - 17, y + 2, x + 17, y + 2, pn)
        if i == 1: [q.moveTo(x + a_, y + b_) if k == 0 else q.lineTo(x + a_, y + b_) for k, (a_, b_) in enumerate(((-14, -34), (-40, -18), (-30, 2), (-20, -4), (-20, 36), (20, 36), (20, -4), (30, 2), (40, -18), (14, -34)))]; q.quadTo(x, y - 20, x - 14, y - 34); q.close(); G.c.drawPath(q, pn)
        if i == 2: G.c.drawRoundRect(rect(x - 30, y - 12, 60, 50), 6, 6, pn); q.moveTo(x - 15, y - 2); q.cubicTo(x - 15, y - 48, x + 15, y - 48, x + 15, y - 2); G.c.drawPath(q, pn)
def s_pattern():
    o = 1 - P("d09-0.3", .35)
    with grp(a=o):
        b = P("d04") * (1 - P("d04:a steel", .3)); [txt("great at patterns", 960, 560, 90, INK, "semi", "c", b)]
        for i, (n, t, l1, l2, c0, c1, c2) in enumerate(PR):
            y = 190 + 240 * i; p = P(c0); ghost(130, y, 1660, 210, P(at("d04:a steel") + .12 * i) * (1 - P(at(c0) + .2, .3)), 24); card(130, y, 1660, 210, "w", p, 24, hard=[TEAL, INDIGO, GOLD][i]); thing(i, 240, y + 105, p); txt(t, 340, y + 125, 56, INK, "semi", a=p); m = P("d07:summer"); q = P(c2); wd = tw(l2, 52, "semi"); ws = tw("summer.", 52, "semi"); marker(900 + wd - ws - 8, y + 122, ws + 18, 62, m * q, 0xFFF6B9AE if i == 2 else MARK); txt(l1, 900, y + 92, 52, INK, "sans", a=P(c1)); txt(l2, 900, y + 168, 52, INK, "semi", a=q)
        [mark(1725, 295 + 240 * i, True, P(at("d06:two short") + .25 * i), 36) for i in range(3)]
        guess("d05", 1300, 775, "what would it write?"); hand("it was in both examples", 960, 1010, 76, RED, "c", V("d07:it was in both", "d08", .9)); 
        k = P("d08:if your hair"); hand("it copies everything", 540, 1010, 76, RED, "c", P("d08", .9)); person("red", 1480, 975, 150, k, "oh"); 
    if o < 1:
        a = 1 - o; 
        for i, (w, c, l) in enumerate((("cut", "d09:two or three", "short"), ("leo", "d09:two or three+0.25", "dark"), ("tom", "d09:two or three+0.5", "fair"))): p = P(c); x = 420 + 540 * i; w_ = wob(i, 5); card(x - 190 + w_[0], 200 + w_[1], 380, 420, "w", p, 20, hard=[TEAL, INDIGO, GOLD][i]); person(w, x + w_[0], 390 + w_[1], 280, p, "glad")
        hand("different in what doesn't matter", 960, 730, 78, DEEP, "c", P("d09:make them different", 1.0)); head("few-shot prompting", 960, 900, 120, TEAL, "c", "d09:few shot"); hand("= a few photos", 960, 1000, 80, RED, "c", P("d09:you showed it", .8))
def s_number():
    f = 1 - P("e02-0.3", .35)
    with grp(a=f):
        num("3", 200, 260, "g", P("e01:habit three"), 120, 120, 70, r=60); mirror("new", 480, 560, 380, P("e01"), "glad", .5); txt("short", 1240, 400, 110, SOFT, "semi", "c", P("e01:you don't say")); line(1080, 365, 1400, 365, P("e01:you don't say+0.5"), RED, 12); head("2 cm", 1240, 690, 230, TEAL, "c", "e01:two centimetres"); k = P("e01:two centimetres"); line(1000, 760, 1480, 760, k, TEAL, 8); [line(1000 + 48 * i, 760, 1000 + 48 * i, 800 if i % 5 else 830, k, TEAL, 6) for i in range(11)]
    if f < 1:
        g = (1 - f) * (1 - P("e04-0.3", .35)); hit = P("e03:only one of")
        with grp(a=g):
            head("format", 960, 590, 230, TEAL, "c", "e02", a=None if G.t < at("e02:in four") - .3 else 1 - P("e02:in four-0.3", .3)) if G.t < at("e02:in four") else None
            SH = [("list", "e02:as a list"), ("table", "e02:as a table"), ("line", "e02:in one single"), ("letter", "e02:or as a letter")]
            for i, (t, c) in enumerate(SH):
                x = 130 + 424 * i; p = P(c); ht = hit * (i == 0); ghost(x, 220, 390, 520, P(at("e02:in four") + .12 * i) * (1 - P(at(c) + .2, .3)), 22)
                with grp(x + 195, 480, dy=-16 * ht, a=1 - .6 * hit * (i != 0)):
                    card(x, 220, 390, 520, "y" if ht > .5 else "w", p, 22, hard=GOLDD if ht > .5 else DEEP); K_ = lambda j: P(at(c) + .15 + .06 * j); dk = mix(DEEP, WHITE, .55)
                    if i == 0: [G.c.drawCircle(x + 50, 310 + 76 * j, 10, fill(TEAL, K_(j))) or bar(x + 78, 300 + 76 * j, [240, 200, 260, 170, 220][j], 20, 1, "d" if ht < .5 else "w", K_(j), 9, edge=False) for j in range(5)]
                    if i == 1: [bar(x + 40 + 108 * q_, 300 + 62 * j, 92, 44, 1, "i" if j == 0 else "d", K_(j + q_), 8, edge=False) for j in range(6) for q_ in range(3)]
                    if i == 2: bar(x + 40, 460, 310, 24, 1, "a", K_(0), 10, edge=False)
                    if i == 3: [bar(x + 40, 290 + 42 * j, [140, 310, 300, 310, 280, 310, 250, 310, 130][j], 16, 1, "d", K_(j), 8, edge=False) for j in range(9)]
                txt(t, x + 195, 810, 54, INK, "semi", "c", p * (1 - .6 * hit * (i != 0)))
            ic("phone" if 0 else "smartphone", 420, 940, 90, P("e03:on a phone"), DEEP); txt("in the evening, with a hungry child", 500, 958, 54, DEEP, "semi", a=P("e03:in the evening"))
def s_format():
    o = 1 - P("e07:under eighty-0.4", .35); L_ = [("Under 80 words.", "e04:under eighty"), ("Friendly.", "e04:friendly"), ("One emoji at most.", "e04:one emoji"), ("Start with the date.", "e04:start with"), ("English, then simple Tamil.", "e04:write it in english")]
    with grp(a=o):
        card(130, 200, 760, 640, "w", P("e04"), 24, hard=TEAL); [G.c.drawCircle(190, 300 + 110 * i, 11, fill(TEAL, P(c))) or grey(224, 300 + 110 * i, 480 - 90 * (i % 2), 1, V("e04", c), 44, 20) or txt(t, 224, 316 + 110 * i, 47, INK, "semi", a=P(c)) for i, (t, c) in enumerate(L_)]
        x0, y0, p = 980, 210, 10.2; C = [1] * 6 + [P("e05", .8, io)]; dots(x0, y0, p, C, P("e04")); tx, ty = target(x0, y0, p); loop(tx, ty, 52, 52, P("e05:there's one", .8), RED, 7); head("1", 1390, 770, 250, TEAL, "c", "e05+0.7"); head("3", 1390, 770, 250, TEAL, "c", a=P("e04") * (1 - P("e05+0.4", .3))); guess("e06", 1390, 900, "which three?")
    if o < 1:
        a = 1 - o; z = 1 - P("e08-0.3", .35)
        with grp(a=a * z): head("under 80 words", 960, 400, 190, TEAL, "c", "e07:under eighty"); m = P("e07:without a number"); txt("no number", 470, 640, 48, SOFT, "semi", "r", m); bar(500, 604, 1260 * P("e07:without a number", 1.3, io), 52, 1, "r", m, 10); q = P("e07:so always"); txt("a number", 470, 760, 48, TEAL, "semi", "r", q); bar(500, 724, 420 * q, 52, 1, "t", q, 10); hand("always give it a number", 960, 930, 84, RED, "c", P("e07:so always", .9))
        if z < 1:
            b = 1 - z; bubble(200, 260, 620, 150, "i", P("e08:ask in one")); txt("asked in English", 250, 356, 58, INDIGO, "semi", a=P("e08:ask in one")); disc("bot", 960, 335, 76, b, "t"); bubble(1100, 260, 620, 150, "t", P("e08:get the answer"), "r" if 0 else "l"); txt("answered in Tamil", 1150, 356, 58, TEAL, "semi", a=P("e08:get the answer")); person("sister", 620, 700, 280, P("e08:but let somebody"), "calm", .4); txt("somebody who speaks it", 820, 680, 62, INK, "semi", a=P("e08:who really speaks")); hand("reads it first", 820, 790, 84, RED, a=P("e08:read it", .8))
GOOD = ["Dear parents,", "our new weekend classes start on", "Saturday, 5 December.", "Maths and science, grades 8 to 10.", "Sat and Sun, 9 to 11. $17 a month.", "We have 15 seats."]
def s_better():
    o = 1 - P("f03-0.3", .35)
    with grp(a=o):
        phone(200, 180, 840, 780, P("f01"), "Ravi's classes"); [txt(l, 250, 340 + 84 * i, 42, INK, "semi" if i == 2 else "sans", a=P(at("f01") + .3 + .1 * i)) for i, l in enumerate(GOOD)]
        for i, (t, c) in enumerate((("short", "f02:it's short"), ("friendly", "f02:it's friendly"), ("true", "f02:and everything"))): y = 300 + 120 * i; mark(1160, y, True, P(c), 40); txt(t, 1230, y + 22, 66, TEAL, "semi", a=P(c))
        hand("but not finished", 1110, 690, 80, RED, a=P("f02:but it isn't", .8)); bubble(1100, 770, 660, 140, "r", P("f02:make it better")); txt("Make it better.", 1150, 862, 64, RED, "semi", a=P("f02:make it better"))
    if o < 1:
        h = P("f04", .6, io); mirror("cut", 500, 500, 440, 1 - o, "glad" if h > .5 else "calm", 0, talk=at("f03:better please") < G.t < at("f03:better please") + .8 or at("f04:a little more") < G.t < at("f04:and that's")); bubble(880, 260, 860, 160, "r", V("f03:better please", "f04:a little more")); txt("Better, please.", 940, 364, 70, RED, "semi", a=V("f03:better please", "f04:a little more")); hand("do what, exactly?", 900, 580, 90, SOFT, a=V("f03:what should they", "f04:you'd never", .8)); line(930, 342, 1400, 342, V("f04:you'd never", "f04:a little more"), RED, 10); q = P("f04:a little more"); bubble(880, 260, 860, 160, "t", q); txt("A little more off, here.", 940, 364, 66, TEAL, "semi", a=q); arrow(900, 430, 680, 440, P("f04:on the left"), TEAL, 9, .1); num("4", 950, 700, "g", P("f04:habit four"), 120, 120, 70, r=60); head("Look, and say", 1050, 690, 84, DEEP, cue="f04:look in"); head("what to change.", 1050, 790, 84, DEEP, cue="f04:say what")
def s_says():
    o = 1 - P("f06-0.3", .35)
    with grp(a=o):
        person("ravi", 300, 460, 300, P("f05"), "glad", .5); [bubble(560, 260 + 210 * i, 1180, 160, "t", P(c)) or txt(t, 620, 364 + 210 * i, 58, TEAL, "semi", a=P(c)) for i, (t, c) in enumerate((("Say that the first class is free.", "f05:say that the"), ("Put my phone number at the end.", "f05:and put my")))]; chip("in both languages", 1150, 760, 52, "i", P("f05:in both"), icon="globe")
    if o < 1:
        T3 = [("That's wrong.", "f06:that's wrong"), ("Make it nicer.", "f06:make it nicer"), ("We close at six, not at seven.", "f06:and we close")]; hit = P("f08"); e = 1 - P("f09-0.3", .35)
        with grp(a=(1 - o) * e):
            for i, (t, c) in enumerate(T3): y = 210 + 210 * i; p = P(c); ht = hit * (i == 2); soon(330, y, 1260, 170, "f06", at(c), 30); al = 1 - .6 * hit * (i != 2); bubble(330, y, 1260, 170, "y" if ht > .5 else "w", p * al); txt(t, 400, y + 108, 66, INK, "semi", a=p * al)
            [cross(1690, 295 + 210 * i, 34, P(at("f08") + .15 * i), 11) for i in range(2)]; mark(1690, 715, True, hit, 48); guess("f07", 960, 920, "which one helps?"); txt("what's wrong", 620, 930, 60, RED, "semi", "c", P("f08:what's wrong")); txt("what's right", 1300, 930, 60, TEAL, "semi", "c", P("f08:what's right")); line(1040, 745, 1540, 745, P("f08:what's wrong") * 0, RED, 5)
        if e < 1:
            z = P("f10", .7, io); b = 1 - e
            for i in range(4): x = 420 + 360 * i; c = "f09" if i < 2 else "f09:and if you're"; p = P(at(c) + .18 * (i % 2)); bad = i == 3; num(str(i + 1), x, lerp(420, 330, z), "t" if i < 2 else "r" if bad else "d", p, 190, 190, 100, r=95); [arrow(x - 250, lerp(420, 330, z), x - 110, lerp(420, 330, z), p, SOFT, 7)] if i else None
            mark(780 + 80, 250 + 80 * (1 - z), True, P("f09:and you're there"), 40); hand("stop", 1500, lerp(640, 550, z), 110, RED, "c", P("f09:then stop", .6)); txt("not the hairdresser: the explanation", 830, lerp(800, 560, z), 54, INK, "semi", "c", V("f09:it's not the", "f10")) 
            q = P("f10:write a better"); card(250, 560, 820, 330, "w", q, 24, hard=TEAL); txt("new chat", 310, 640, 50, SOFT, "semi", a=q); txt("a better first message", 310, 750, 66, TEAL, "semi", a=q); [bar(310, 790 + 36 * i, [640, 520][i], 16, 1, "t", q, 8, edge=False) for i in range(2)]; hand("don't keep patching", 1440, 760, 76, RED, "c", P("f10:don't keep", .8))
def s_done():
    f = P("g03", .8, io); phone(130, 180, 780, 780, P("g01"), "Ravi's classes"); G2 = GOOD + ["The first class is free."]; [txt(l, 176, 330 + 76 * i, 40, mix(INK, TEAL, f) if i else INK, "semi" if i in (2, 6) else "sans", a=P(at("g01") + .6 + .25 * i if i < 6 else "g01:the first class")) for i, l in enumerate(G2)]
    with grp(a=1 - P("g03-0.3", .35)):
        person("sister", 1180, 400, 260, P("g02"), "calm" if G.t < at("g02:she changes") else "oh", -.4); txt("his sister, a teacher", 1350, 420, 54, INK, "semi", a=P("g02:his sister")); bubble(1050, 600, 700, 150, "w", P("g02:she changes")); [bar(1100, 660, 180, 28, 1, "d", P("g02:she changes"), 10, edge=False), bar(1560, 660, 140, 28, 1, "d", P("g02:she changes"), 10, edge=False)]; c = P("g02:she changes"); bar(1310, 648, 220, 52, 1, "r", c, 12); line(1300, 674, 1540, 674, P("g02:the machine had"), RED, 9); hand("correct, but nobody says it", 1400, 860, 64, RED, "c", P("g02:but that nobody", .9))
    if f > 0:
        e = 1 - P("g04-0.3", .35)
        with grp(a=f * e): head("5 minutes", 1380, 330, 120, TEAL, "c", "g03:five minutes"); head("7", 1200, 620, 220, TEAL, "c", "g03:every fact") if 0 else None; person("ravi", 1150, 560, 200, P("g03:every fact"), "glad"); txt("every fact", 1290, 582, 64, TEAL, "semi", a=P("g03:every fact")); disc("bot", 1150, 800, 84, P("g03:none of them"), "d"); txt("no facts at all", 1290, 822, 64, SOFT, "semi", a=P("g03:none of them"))
        if e < 1: head("You bring", 1380, 420, 120, TEAL, "c", "g04:you bring"); head("the facts.", 1380, 550, 120, TEAL, "c", "g04:you bring+0.3"); head("It brings", 1380, 740, 120, INDIGO, "c", "g04:it brings"); head("the words.", 1380, 870, 120, INDIGO, "c", "g04:it brings+0.3")
def s_moves():
    o = 1 - P("h03-0.3", .35)
    with grp(a=o):
        ic("refresh-cw", 960, 420, 240, V("h01:turn it around", "h02:ask me"), TEAL); hand("turn it around", 960, 720, 100, TEAL, "c", V("h01:turn it around", "h02:ask me", .8)); bubble(200, 210, 1240, 160, "i", P("h02:ask me-0.3")); txt("Ask me what you need to know.", 260, 312, 62, INDIGO, "semi", a=P("h02:ask me")); disc("bot", 1600, 520, 84, P("h02:and suddenly"), "t"); [bubble(760, 430 + 180 * i, 740, 140, "w", P(c)) or txt(t, 810, 520 + 180 * i, 58, INK, "semi", a=P(c)) for i, (t, c) in enumerate((("Which grades?", "h02:which grades"), ("What does it cost?", "h02:what does it cost")))]; person("ravi", 400, 640, 260, P("h02:and suddenly"), "glad", .5); hand("it finds the gaps for you", 1000, 900, 78, TEAL, "c", P("h02:it finds them", .9))
    if o < 1:
        u = 1 - P("h04-0.3", .35)
        with grp(a=(1 - o) * u):
            pk = P("h03:and pick"); 
            for i in range(3): x = 420 + 540 * i; ht = pk * (i == 1); doc(x - 200, 240 - 30 * ht, 400, 520, P(at("h03") + .1 + .25 * i) * (1 - .5 * pk * (i != 1)), f"version {'ABC'[i]}", TEAL if ht > .5 else None, i + 5, None, 44); mark(1160, 215, True, ht, 54) if i == 1 else None
            hand("faster than describing it", 960, 910, 84, DEEP, "c", P("h03:that's often", .9))
        if u < 1:
            b = 1 - u; ev = V("h04:don't ask", "h04:first the"); txt("everything at once", 960, 570, 130, INK, "head", "c", ev); line(360, 530, 1560, 530, P("h04:for everything+0.3") * (ev > .9), RED, 14, fade=ev); c0 = "h04:first the outline"; c1 = "h04:and then one"; card(200, 230, 560, 660, "w", P(c0), 24, hard=TEAL); txt("outline", 250, 320, 56, TEAL, "semi", a=P(c0)); [num(str(i + 1), 290, 420 + 120 * i, "t", P(at(c0) + .15 * i), 70, 70, 40, r=35) or bar(350, 404 + 120 * i, [320, 260, 340, 220][i], 30, 1, "d", P(at(c0) + .15 * i), 12, edge=False) for i in range(4)]; mark(755, 235, True, P("h04:you agree"), 48)
            [card(900 + 220 * i, 330, 190, 460, "w", P(at(c1) + .28 * i), 18, hard=TEAL) or num(str(i + 1), 995 + 220 * i, 400, "t", P(at(c1) + .28 * i), 70, 70, 40, r=35) or [bar(925 + 220 * i, 470 + 46 * j, [140, 120, 135, 90, 130, 70][j], 16, 1, "d", P(at(c1) + .28 * i + .05 * j), 8, edge=False) for j in range(6)] for i in range(4)]; arrow(790, 560, 880, 560, P(c1), TEAL, 9)
def s_save():
    o = 1 - P("h06-0.3", .35)
    with grp(a=o):
        card(200, 210, 860, 700, "y", P("h05"), 20, hard=GOLDD); hand("save it", 630, 590, 130, INK, "c", V("h05:save it", "h05:ravi keeps", .6)); ic("bookmark" if 0 else "star", 630, 380, 130, V("h05", "h05:ravi keeps"), INK); txt("weekend classes", 260, 310, 58, INK, "semi", a=P("h05:ravi keeps")); ch = P("h05:next term"); [txt(t, 260, 430 + 100 * i, 52, INK, "sans", a=P(at("h05:ravi keeps") + .15 * i)) for i, t in enumerate(("New classes start on", "", "The price is", ""))]; [(txt(a_, 260, 530 + 200 * i, 62, RED, "semi", a=P("h05:ravi keeps") * (1 - P(c))), txt(b_, 260, 530 + 200 * i, 62, TEAL, "semi", a=P(at(c) + .35))) for i, (a_, b_, c) in enumerate((("5 December", "3 April", "h05:he'll change"), ("$17 a month", "$18 a month", "h05:and the price")))]; person("ravi", 1420, 400, 280, P("h05:ravi keeps"), "glad", -.5); head("1 minute", 1420, 720, 130, TEAL, "c", "h05:in one minute")
    if o < 1:
        a = 1 - o; window(360, 200, 1200, 600, "settings", a); ic("settings", 960, 500, 240, V("h06", "h06:who you are"), HAIR); [disc(n, 480, 370 + 170 * i, 62, P(c), "ti"[i]) or txt(t, 580, 390 + 170 * i, 62, INK, "semi", a=P(c)) for i, (t, n, c) in enumerate((("who you are", "user-round", "h06:who you are"), ("how you like your answers", "message-square-text", "h06:how you like")))]; txt("always true, so save it once", 480, 720, 46, SOFT, "semi", a=P("h06:that are always")); ic("lock", 620, 905, 90, P("h06:just don't"), RED); txt("nothing private", 700, 925, 64, RED, "semi", a=P("h06:just don't"))
GN = [("a nurse, city hospital", "user-round", "i03:a nurse"), ("the head nurse", "eye", "i03:the head nurse"), ("12 to 14 November", "calendar-days", "i03:the twelfth"), ("your sister's wedding", "heart", "i03:the wedding"), ("who covers your shifts?", "circle-help", "i04:who's going"), ("short, and polite", "file-text", "i06:short")]
def s_nurse():
    u = P("i03", .8, io); bubble(lerp(360, 130, u), lerp(260, 190, u), lerp(1200, 820, u), lerp(160, 120, u), "w", P("i01:write a-0.5")); txt("Write a leave application.", lerp(420, 170, u), lerp(364, 268, u), lerp(70, 50, u), INK, "semi", a=P("i01:write a")); mood = "glad"; person("sana", lerp(620, 1560, u), lerp(680, 250, u), lerp(300, 190, u), P("i02"), "glad"); txt("You're a nurse.", 840, 660, 66, INK, "semi", a=V("i02", "i03")); txt("Your sister is getting married.", 840, 760, 54, SOFT, "semi", a=V("i02:and your sister", "i03")); guess("i02", 960, 930, "what's missing?")
    for i, (t, n, c) in enumerate(GN):
        x, y = 130 + 850 * (i % 2), 370 + 200 * (i // 2); ghost(x, y, 800, 165, P(at("i02:what's missing" if 0 else "i03") + .1 * i) * (1 - P(at(c) + .2, .3)), 22); p = P(c); k = i == 4; cv = P("i04:a colleague") * k; card(x, y, 800, 165, "y" if k else "w", p, 22, hard=GOLDD if k else TEAL); disc(n, x + 90, y + 82, 54, p, "a" if k else "ti"[i % 2]); txt(t, x + 170, y + 100, 50, INK, "semi", a=p * (1 - cv)); txt("a colleague takes them", x + 170, y + 100, 50, TEAL, "semi", a=cv) if k else None; mark(x + 770, y + 10, True, cv, 34) if k else None
    hand("only you know this", 1210, 1010, 70, RED, "c", V("i05:no machine", "i06", .9)) if 0 else None; hand("only you know that", 980, 268, 66, RED, a=V("i05:no machine", "i06", .9)); hand("no technical word!", 980, 268, 66, TEAL, a=P("i06:there wasn't", .9))
def s_cant():
    o = 1 - P("j03-0.3", .35)
    with grp(a=o):
        for i, (t, n, c, tn) in enumerate((("It can't make it true.", "scale", "j01:it can't make", "a"), ("It can't keep a secret.", "lock-open", "j02", "r"))):
            txt(str(i + 1), 540 + 850 * i, 590, 200, HAIR, "bold", "c", V("j01", c))
            x = 130 + 860 * i; p = P(c); soon(x, 210, 800, 640, "j01", at(c), 28); card(x, 210, 800, 640, "w", p, 28, hard=[AMBER, RED][i]); disc(n, x + 400, 370, 92, p, tn); txt(t, x + 400, 540, 60, INK, "semi", "c", p)
        txt("his facts: right", 530, 650, 50, TEAL, "semi", "c", P("j01:ravi's facts")); txt("not sure? check it", 530, 740, 50, RED, "semi", "c", P("j01:you have to check")); [(txt(t, 1390, 630 + 78 * i, 50, RED, "semi", "c", P(c)), line(1390 - tw(t, 50, "semi") / 2 - 12, 615 + 78 * i, 1390 + tw(t, 50, "semi") / 2 + 12, 615 + 78 * i, P(at(c) + .5), RED, 6)) for i, (t, c) in enumerate((("passwords", "j02:passwords"), ("bank details", "j02:no bank"), ("company secrets", "j02:nothing from work")))]
    if o < 1:
        g = clamp((G.t - at("j03:if you don't")) / .25); gg = clamp((G.t - at("j03:you start again")) / .3); mirror("cut" if g > .5 and gg < .5 else "new", 960, 430, 420, 1 - o, "oh" if g > .5 and gg < .5 else "glad"); ic("undo-2", 1380, 430, 170, P("j03:you start again"), TEAL); hand("nothing has to grow back", 960, 930, 96, TEAL, "c", P("j03:it doesn't even", .9))
def s_quiz(): quiz([("k02", 1, ["Both examples end with a question.", "How will the next text end?"], "k03", "With a question", ["It copies the whole pattern,", "even the parts you didn't mean."], True), ("k04", 2, ["Fine answer, but far too long.", "What do you write back?"], "k05", "“Cut it to 80 words.”", ["A number. Not just: shorter."], True)], "Two quick ones")
def s_inter(): interview("How do you write a good prompt?", [("l02", [("Like a handover ", TEAL, "semi"), ("to a capable new colleague.", INK, "sans")]), ("l02:i say who", [("Who, why, ", TEAL, "semi"), ("and the facts.", INK, "sans")]), ("l02:if i have", [("An example, ", TEAL, "semi"), ("and what the result should look like.", INK, "sans")]), ("l03", [("The first answer is a draft. ", TEAL, "semi"), ("I say exactly what to change.", INK, "sans")]), ("l03:and i check", [("I check the facts. ", TEAL, "semi"), ("A good prompt doesn't make them true.", INK, "sans")])], tail=("l04:the two thousand", "+ the 2,000 dots"))
def s_try():
    o = 1 - P("m04-0.3", .35)
    with grp(a=o):
        disc("pen-line", 960, 420, 120, V("m01", "m01:first"), "t"); txt("something you have to write anyway", 960, 680, 70, INK, "semi", "c", V("m01", "m01:first")); doc(200, 250, 620, 560, P("m01:first"), "one line", RED, 3, 9, 50); [num(str(i + 1), 880 + 0 * i, 320 + 130 * i, "g", P(c) * (1 - P("m03", .4)), 80, 80, 46, r=40) or txt(t, 950, 340 + 130 * i, 54, INK, "semi", a=P(c) * (1 - P("m03", .4))) for i, (t, c) in enumerate((("say what's going on", "m02:say what's"), ("show a photo", "m02:show a photo"), ("give it a number", "m02:give it"), ("look in the mirror", "m02:and look")))]; q = P("m03"); doc(1100, 250, 620, 360, q, "four habits", TEAL, 7, 5, 50); hand("you'll see it before you read it", 960, 940, 82, TEAL, "c", P("m03:you'll see", .9))
    if o < 1:
        a = 1 - o; person("ravi", 480, 480, 380, a, "glad", .5); sh = 7 * math.sin(G.t * 34) * (math.sin(G.t * 2.6) > -.2); n = int(15 * clamp((G.t - at("m04:fifteen")) / 1.2)); [disc("user-round", 880 + 170 * (i % 5), 330 + 170 * (i // 5), 64, P(at("m04:he's got") + .03 * i), "t" if i < n else "d") for i in range(15)]; ic("phone", 480 + sh, 850, 130, P("m04:a phone"), TEAL); hand("ring, ring", 620, 880, 90, RED, a=P("m04:that doesn't", .7))
SCENES = [("a01", s_open, "r"), ("b01", s_ravi, "r"), ("b04", s_gaps, "r"), ("b08", s_dots, "d"), ("c01", s_hair, "r"), ("c03", s_context, "r"), ("c07", s_price, "r"), ("d01", s_photo, "d"), ("d04", s_pattern, "r"), ("e01", s_number, "r"), ("e04", s_format, "r"), ("f01", s_better, "d"), ("f05", s_says, "r"), ("g01", s_done, "r"), ("h01", s_moves, "r"), ("h05", s_save, "d"), ("i01", s_nurse, "r"), ("j01", s_cant, "r"), ("k01", s_quiz, "d"), ("l01", s_inter, "r"), ("m01", s_try, "r")]
