"""What automation is: the drawings."""
import math
import numpy as np, skia
from kit import *
from common import grey, caret
from common import quiz, interview
import timeline as TL
TITLE = ["What automation is"]; SUB = "the email that files itself"; SIGNS = ["mail", "zap", "table", "send"]; NEXT = "Map a process before you automate it"
CHAPTERS = dict(a="ten past two", b="the old way", c="trigger, steps, data", d="from email to record", e="rules or AI?", f="who decides", g="what it costs", h="doors and screens", i="thirty old emails", j="the day it broke", k="what to automate first", l="your turn", m="in an interview", n="try it")
FIELDS = [("name", "Maria"), ("travellers", "4"), ("dates", "last week of Dec"), ("budget", "$700"), ("kind", "pilgrimage"), ("phone", "0912 345 678")]

def env(cx, cy, s=1.0, a=1.0, r=0.0, tone="w", icon="mail"):
    if a <= 0: return
    with grp(cx, cy, r=r, z=s): card(cx - 74, cy - 50, 148, 100, tone, a, 12, soft=False, hard=mix(TONES[tone][0], PAPER, .5), spring=False); ic(icon, cx, cy, 66, a, TONES[tone][0] if tone != "w" else INDIGO)
def clockface(cx, cy, r, h, a=1.0):
    if a <= 0: return
    c = G.c; c.drawCircle(cx, cy, r * back(a), fill(WHITE, a)); c.drawCircle(cx, cy, r * back(a), stroke(INK, r * .06, a))
    for k in range(12): u = k * math.pi / 6; c.drawLine(cx + r * .82 * math.sin(u), cy - r * .82 * math.cos(u), cx + r * .9 * math.sin(u), cy - r * .9 * math.cos(u), stroke(SOFT, r * .04, a))
    for u, L, w, k in ((h * math.pi / 6, .5, .09, INK), (h * 2 * math.pi, .72, .055, TEAL)): c.drawLine(cx, cy, cx + r * L * math.sin(u), cy - r * L * math.cos(u), stroke(k, r * w, a))
def record(x, y, w, a, rows=None, cue=None, blank=(), title="one record", size=40, lh=74, hot=None, vx=.46):
    """The small card that travels from step to step."""
    rows = rows or FIELDS; h = 92 + lh * len(rows)
    if a <= 0: return h
    card(x, y, w, h, "w", a, 20, hard=TEAL); txt(title, x + 32, y + 56, 32, TEAL, "monob", a=a); line(x, y + 78, x + w, y + 78, a, HAIR, 3)
    for i, (k, v) in enumerate(rows):
        p = P(cue[i]) if cue else a; yy = y + 78 + lh * (i + .5) + size * .33; txt(k, x + 32, yy, size * .85, SOFT, "mono", a=a)
        if hot == i: marker(x + w * vx - 8, yy - size, w * (.96 - vx), size * 1.3, p)
        if i in blank: ghost(x + w * vx - 8, yy - size, w * (.96 - vx), size * 1.35, p, 8)
        else: txt(v, x + w * vx, yy, size, INK, "semi", a=p)
    return h
def desk(x, y, s, who, a, w=360): 
    card(x, y - 62, w, 124, "w", a, 20, hard=DEEP); person(who, x + 70, y, 92, a, "glad"); txt(s, x + 136, y + 14, 40, INK, "semi", a=a)

def s_open():
    t0 = P("a01"); clockface(250, 330, 120, 14 + 10 / 60 + .0, t0); txt("Tuesday, 2:10 PM", 130, 520, 42, SOFT, "semi", a=P("a01:busy")); m = P("a01:an email", 1.0, io); go = P("a03:and before", .9, io)
    ghost(700, 400, 330, 250, P("a01:small travel") * (1 - 0), 24); txt("the travel agency", 865, 710, 42, INK, "semi", "c", P("a01:small travel")); ic("store", 865, 525, 120, P("a01:small travel"), HAIR if m > .5 else DEEP)
    env(lerp(-300, 865, m), 525 - 160 * math.sin(math.pi * m), 1.3, P("a01:an email") * (1 - go), 14 * math.sin(math.pi * m))
    for i, (s, c) in enumerate((("open it", "a02"), ("read it", "a02:reads"), ("copy it", "a02:copies"), ("forward it", "a02:forwards"))): v = V(c, "a03"); x = 1200 + 330 * (i % 2); y = 430 + 170 * (i // 2); chip(s, x, y, 50, "d", v, w=280); cross(x, y, 34, P(at(c) + .3, .4) * v, 9)
    for i, (y, c, w, l, n) in enumerate(((280, "a03:she has an answer", "maria", "Maria has her answer", None), (525, "a03:her trip", None, "her trip is in the sheet", "table"), (770, "a03:the right person", "desk", "the right desk knows", None))):
        p = P(c, .6); u = P(at(c) - .5, .6); flow(curve(1040, 525, 1210, y, (0.12, 0, -.12)[i]), u, TEAL)
        if w: person(w, 1300, y, 150, p, "glad")
        else: disc(n, 1300, y, 74, p, "t")
        txt(l, 1400, y + 14, 38, INK, "semi", a=p); mark(1352, y + 52, True, P(at(c) + .3), 24)
    if go > 0: G.c.save(); ic("cog", 865, 525, 150, go * (1 - 0), TEAL); G.c.restore()
    hand("so who did all that?", 865, 880, 84, RED, "c", P("a04:so who", .9)); 
def s_hook():
    a = P("a05"); txt("three weeks later", 130, 230, 64, INK, "head", a=P("a05:three weeks")); sp = (G.t * 60) % 360
    with grp(960, 520, r=sp * .5): ic("cog", 960, 520, 300, P("a05", .8), TEAL, 1.3)
    for i in range(4):
        u = (G.t * .17 + i / 4) % 1; x = lerp(140, 1780, u); bad = x > 960; al = min(1, u * 9, (1 - u) * 9) * a
        with grp(a=al): card(x - 105, 440, 210, 160, "w", 1, 14, hard=DEEP if not bad else RED, spring=False); [bar(x - 80, 468 + 36 * k, 150 - 22 * k, 16, 1, "t", 1, 8, edge=False) for k in (0, 2)]; (bar(x - 80, 504, 160, 16, 1, "y", 1, 8, edge=False) if not bad else ghost(x - 82, 500, 164, 26, 1, 6))
    txt("the dates are gone", 1420, 680, 46, RED, "semi", "c", P("a05:travel dates")); txt("no error", 520, 760, 50, SOFT, "semi", "c", P("a05:it doesn't stop")); txt("no alarm", 960, 760, 50, SOFT, "semi", "c", P("a05:complain")); txt("just wrong", 1400, 760, 50, RED, "semi", "c", P("a05:it just gets"))
    n = P("a06:one small number"); num("?", 960, 905, "y", n, 150, 130, 90); hand("one small number gave it away", 1070, 925, 64, DEEP, a=P("a06:gave it away", .9))
def s_old():
    S_ = [("arrives", "mail", "b01:an email comes"), ("read", "mail-open", "b01:somebody reads"), ("copy", "table", "b01:they copy"), ("reply", "send", "b01:they write back"), ("forward", "users", "b01:they forward")]; m = P("b02", .8, io); y = lerp(480, 330, m); act = (G.t * 1.5) % 5 if G.t > at("b06") else -1
    for i, (s, n, c) in enumerate(S_):
        if i == 0: hand("how it used to go", 960, 290, 92, DEEP, "c", V(at("b01") + .1, "b01:they write back", .8))
        x = 290 + 335 * i; txt(str(i + 1), x, y + 26, 72, HAIR, "bold", "c", V(at("b01") + .2 + .1 * i, at(c) - .05)); ghost(x - 85, y - 85, 170, 170, P(at("b01") + .08 * i) * (1 - P(at(c) + .2, .3)), 85)
        if i: flow(curve(x - 335 + 100, y, x - 100, y), P(c), TEAL)
        k = 1 + .12 * max(0, 1 - abs(act - i)) if act >= 0 else 1
        with grp(x, y, z=k): disc(n, x, y, 85, P(c), "tiyat"[i])
        txt(s, x, y + 140, 42, INK, "semi", "c", P(c))
    e = 1 - P("b05-0.4", .4); f = V("b02:four minutes", None) * e; num("4 min", 330, 640, "y", f, 220, 110, 54); txt("×", 500, 662, 70, INK, "bold", "c", P("b02:forty of these") * e); num(str(int(40 * out3((G.t - at("b02:forty of")) / 1.2))) if G.t > at("b02:forty of") else "0", 640, 640, "t", P("b02:forty of these") * e, 170, 110, 60); txt("a day", 780, 660, 50, SOFT, "semi", a=P("b02:forty of these") * e)
    for i in range(40): p = P(at("b02:forty of these") + .03 * i, .3) * e; ic("mail", 1010 + 78 * (i % 10), 570 + 54 * (i // 10), 44, p, INDIGO) if p > 0 else None
    guess("b03", 640, 800); g = P("b04", .6) * e; txt("160 minutes", 330 - 110, 870, 90, INK, "head", a=g); txt("= 2 h 40 min", 220 + tw("160 minutes ", 90, "head"), 870, 90, RED, "head", a=P("b04:two hours") * e); G.c.drawRoundRect(rect(220, 914, 1480, 46), 25, 25, fill(0xFFEEF2F1, P("b04:two hours") * e)); bar(220, 914, 1480 * (160 / 480), 46, P("b04:two hours", 1.2), "r", e, 25); txt("a third of an 8-hour day", 1560, 1000, 36, SOFT, "sans", "r", P("b04:every day") * e)
    w = V("b05", "b06"); clockface(420, 720, 130, 9 + (G.t - at("b05")) * 1.3, w); txt("they wait for hours", 420, 930, 48, INK, "semi", "c", V("b05:wait for hours", "b06")); lost = V("b05:some of them", "b06")
    for i in range(3): u = clamp((G.t - at("b05:some of them") - .25 * i) / 1.4); env(1200 + 180 * i, 690 + 260 * u * u, 1, lost * (1 - u * .9), 40 * u, "r")
    hand("lost", 1720, 740, 84, RED, "c", V("b05:get lost", "b06", .6)); hand("the same five steps, every time", 960, 720, 84, TEAL, "c", P("b06:the same five", 1.0)); hand("a computer could do this", 960, 860, 76, DEEP, "c", P("b06:a computer could", .9))
def s_three():
    A = [("trigger", "zap", "c01:is the trigger", "y", "what starts it"), ("steps", "list-checks", "c04", "t", "each does one thing"), ("data", "file-text", "c05:the data", "i", "what travels between")]; cl = P("c06", .7, io); cur = V("c03", "c04", .6)
    for i, (s, n, c, tn, l) in enumerate(A):
        x = 130 + 565 * i; num(str(i + 1), x + 265, 350, "g", V(at("c01:three parts") - .3 + .15 * i, c), 130, 130, 80, r=65); ghost(x, 200, 530, 300, P(at("c01:three parts") + .15 * i) * (1 - P(at(c) + .2, .3)), 26); p = P(c, .6); w = wob(i, 4 * cl)
        with grp(dx=w[0], dy=w[1] + 120 * cl): card(x, 200, 530, 300, "w", p, 26, hard=TONES[tn][0] if tn != "y" else GOLD); disc(n, x + 110, 320, 66, p, tn); head(s, x + 205, 346, 72, INK, cue=c); txt(l, x + 60, 446, 42, SOFT, "semi", a=P(at(c) + .5)); num(str(i + 1), x + 478, 246, "g", p, 58, 58, 32, r=29)
    e = 1 - P("c03-0.4", .4)
    for i, (s, n, c) in enumerate((("an email", "mail", "c02:it's a new"), ("a form", "clipboard-list", "c02:a form"), ("a new row", "table", "c02:a new row"), ("9:00 AM", "clock", "c02:the clock"))): p = P(c) * e; disc(n, 330 + 420 * i, 700, 92, p, "y"); txt(s, 330 + 420 * i, 860, 48, INK, "semi", "c", p)
    if cur > 0:
        for x, l, l2, c in ((520, "it goes and looks", "every few minutes", "c03:sometimes it goes"), (1400, "the app rings the bell", "a webhook", "c03:the other app")): p = P(c) * cur; card(x - 360, 560, 720, 410, "w", p, 26, hard=HAIR); txt(l, x, 880, 46, INK, "semi", "c", p); txt(l2, x, 940, 44, TEAL, "head", "c", P("c03:every few" if x < 900 else "c03:called a webhook") * cur)
        p = P("c03:sometimes it goes") * cur; u = (G.t * .5) % 1; ic("inbox", 640, 700, 150, p, DEEP); person("new", 340 + 110 * math.sin(math.pi * u), 700, 120, p, "calm", .8); r = 14 * math.sin(G.t * 16) * max(0, math.sin(G.t * 2)); 
        with grp(1400, 640, r=r): ic("bell", 1400, 700, 160, P("c03:the other app") * cur, AMBER)
    f = V("c04:each step", "c05"); [chip(s, 330 + 420 * i, 720, 52, "t", P(c) * (1 - P("c05-0.4", .4)), w=352) or (i and arrow(330 + 420 * i - 236, 720, 330 + 420 * i - 186, 720, P(c) * (1 - P("c05-0.4", .4)), DEEP, 6, fade=1 - P("c05-0.4", .4))) for i, (s, c) in enumerate((("read", "c04:read"), ("add a row", "c04:add a row"), ("reply", "c04:send a reply"), ("tell someone", "c04:tell somebody")))]
    d = V("c05", "c06"); 
    for i in range(3): disc(["mail-open", "table", "send"][i], 400 + 560 * i, 740, 84, d, "t"); 
    for i in range(2): u = clamp(((G.t * .6 + i * .5) % 1) * 1.4); x = lerp(510 + 560 * i, 850 + 560 * i, u); line(500 + 560 * i, 740, 860 + 560 * i, 740, d, HAIR, 5); num("data", x, 740, "i", d * min(1, 6 * u, 1), 120, 64, 34)
    hand("point at those three, and you can describe any automation", 960, 800, 60, DEEP, "c", P("c06:if you can point", 1.4))
MAIL = [["Hi, we are ", "4 adults", ", want to do"], ["Lourdes and Fátima in the "], ["last week of December", ", budget"], ["around ", "$700", ". Call me on"], ["0912 345 678", "."], ["Maria"]]
def s_record():
    u = P("d02", .7); card(130, 200, 800, 660, "w", P("d01"), 22, hard=INDIGO); ic("mail-open", 190, 262, 60, P("d01"), INDIGO); txt("New enquiry", 250, 278, 44, INK, "semi", a=P("d01")); line(130, 322, 930, 322, P("d01"), HAIR, 3)
    cues = ["d01:hi we are", "d01:lourdes", "d01:last week", "d01:budget around", "d01:call me", "d01:and then her"]; find = {"4 adults": "d03:travellers", "last week of December": "d03:dates", "$700": "d03:budget", "0912 345 678": "d03:and the kind", "Maria": "d03:name maria"}
    for i, ps in enumerate(MAIL):
        X = 180; p = P(cues[i])
        for q in ps:
            w = tw(q, 46, "semi"); 
            if q in find: marker(X, 366 + 78 * i, w, 58, P(find[q]))
            txt(q, X, 410 + 78 * i, 46, INK, "semi", a=p); X += w
    q = V("d02:it wants", "d03:a small card"); [ghost(1060, 260 + 170 * i, 700, 120, V(c, "d03:a small card"), 14) or txt(s, 1100, 335 + 170 * i, 46, SOFT, "semi", a=V(c, "d03:a small card")) for i, (s, c) in enumerate((("name", "d02:a name"), ("phone number", "d02:a phone"), ("date", "d02:a date")))]
    record(1040, 220, 750, P("d03:a small card"), cue=["d03:name maria", "d03:travellers", "d03:dates", "d03:budget", "d03:pilgrimage", "d03:and the kind"], title="a record", hot=4 if G.t > at("d03:pilgrimage") else None)
    f = P("d04"); hand("nobody reads the email again", 530, 960, 64, DEEP, "c", P("d04:nobody has", 1.0)); hand("who fills in the card?", 1415, 900, 72, RED, "c", P("d05:but who", .9))
RU = [("we are 4 adults, want to do...", "4", True, "e02"), ("my wife and I, and the two kids", "—", False, "e03"), ("two adults, or maybe three, if my sister comes", "2", False, "e04")]
def s_rule():
    card(130, 180, 1200, 118, "n", P("e01"), 18); typed("travellers = the word before “adults”", 176, 254, 44, NTEXT, "mono", "e01:the word", 26) if G.t > at("e01:the word") else None; caret(176, 254, 44, V("e01", "e01:the word")); ic("scroll-text", 1560, 240, 120, P("e01"), DEEP); mv = 1 - P("e05-0.4", .4)
    for i, (m, v, ok, c) in enumerate(RU):
        y = 410 + 170 * i; ghost(130, y - 60, 1180, 124, P(at("e01") + .15 * i) * (1 - P(at(c) + .2, .3)) * mv, 18); p = P(c, .5) * mv; card(130, y - 60, 1180, 124, "w", p, 18, soft=False, hard=0xFFC9C5EC); ic("mail", 196, y, 60, p, INDIGO); X = 256
        for w in m.split(" "):
            ww = tw(w, 43, "semi"); marker(X, y - 28, ww, 56, P(at(c) + .7, .4) * mv) if (w.startswith("adults") or (w in ("4", "two") and i != 1)) else None; txt(w, X, y + 15, 43, INK, "semi", a=p, rise=0); X += ww + 12
        q = P({0: "e02:it works", 1: "e03:finds nothing", 2: "e04:the rule says"}[i]) * mv; arrow(1325, y, 1420, y, q, INK, 6, fade=mv); num(v, 1500, y, "y", q, 120, 100, 60); mark(1640, y, ok, P({0: "e02:it works", 1: "e03:finds nothing", 2: "e04:it's wrong"}[i], .5) * mv, 40)
    hand("and nobody knows", 1790, 960, 64, RED, "r", V("e04:nobody knows", "e05", .7))
    if G.t > at("e05"):
        r = np.random.default_rng(4); S_ = ["the four of us", "me + 3", "just my parents", "a family of five", "2 couples", "my wife, me, baby", "us two", "six, I think", "3 friends and me", "a small group", "one (me!)", "4-5 people"]
        for i, s in enumerate(S_): p = P(at("e05") + .22 * i); w = wob(i, 7); x, y = 330 + 420 * (i % 4), 420 + 165 * (i // 3 if 0 else i // 4); chip("“" + s + "”", x + w[0], y + w[1], 40, "wtia"[i % 4], p)
        hand("people don't fill in forms, they talk", 960, 930, 76, DEEP, "c", P("e05:people don't fill", 1.1))
def s_ai():
    b = 1 - P("e07-0.4", .4)
    with grp(a=b):
        disc("sparkles", 960, 520, 130, P("e06:an a i step"), "i"); txt("an AI step", 960, 710, 52, INDIGO, "head", "c", P("e06:an a i step"))
        for i, (s, c) in enumerate((("the wife", "e06:the wife"), ("the two kids", "e06:the kids"), ("the sister", "e06:the sister"))): p = P(c); chip(s, 400, 380 + 140 * i, 48, "w", p); arrow(580, 380 + 140 * i, 810, 480 + 40 * i, p, INDIGO, 6)
        q = P("e06:fill in"); flow(curve(1100, 520, 1270, 520), q, INDIGO); record(1290, 330, 500, q, [("travellers", "4"), ("dates", "..."), ("phone", "..."), ("kind", "...")], title="the card", size=38, lh=72, vx=.58)
        card(500, 180, 920, 110, "n", P("e06:you tell it"), 18); typed("Read this. Fill in these lines.", 550, 250, 42, NTEXT, "mono", "e06:read this", 26) if G.t > at("e06:read this") else None
    if G.t > at("e07"):
        o_ = V("e07", "e08:here's the rule"); [disc(q, 960 + 640 * math.cos(G.t * .35 + i * 1.047), 560 + 300 * math.sin(G.t * .35 + i * 1.047), 62, o_, "tiyart"[i]) for i, q in enumerate(("mail", "table", "send", "coins", "calendar-days", "trash-2"))]
        hand("let the AI do everything?", 960, 480, 96, DEEP, "c", V("e07", "e08:here's the rule", .9)); no = V("e08", "e08:here's the rule"); head("No.", 960, 680, 170, RED, "c", "e08", a=no) if no > 0 else None
        for i, (s, d, n, tn, c) in enumerate((("AI", "reads", "sparkles", "i", "e08:a i reads"), ("Rules", "decide", "scroll-text", "y", "e08:rules decide"), ("People", "check the risk", "user-round", "t", "e08:people check"))): x = 130 + 565 * i; p = P(c, .6); w = wob(i, 4); card(x + w[0], 260 + w[1], 530, 560, "w", p, 28, hard=TONES[tn][0] if tn != "y" else GOLD); disc(n, x + 265 + w[0], 440 + w[1], 110, p, tn); txt(s, x + 265 + w[0], 650 + w[1], 88, INK, "head", "c", p); txt(d, x + 265 + w[0], 730 + w[1], 52, TONES[tn][0] if tn != "y" else GOLDD, "semi", "c", p)
        hand("keep them apart", 960, 940, 76, DEEP, "c", P("e09:keep those", .8))
def s_decide():
    record(130, 250, 560, P("f01"), [("name", "Maria"), ("travellers", "4"), ("dates", "Dec, last week"), ("kind", "pilgrimage")], title="the card", hot=3 if G.t > at("f01:pilgrimage") else None, size=38); K_ = [("domestic", "new", "f01:domestic"), ("international", "sana", "f01:international"), ("pilgrimage", "desk", "f01:or pilgrimage")]; e = 1 - P("f03-0.4", .4)
    for i, (s, w, c) in enumerate(K_): y = 320 + 200 * i; p = P(c) * e; hit = P("f02:tell the pilg") if i == 2 else 0; desk(1310, y, s, w, p, 480); arrow(1050, 520, 1290, y, p, TEAL if hit else HAIR, 7 if hit else 5, 0, fade=e); spark(1550, y, "f02:tell the pilg", 200, TEAL) if i == 2 and e > .5 else None
    d = P("f02:a plain rule") * e; chip("IF kind = ...", 890, 520, 46, "y", max(P("f01:one of three") * .999, 0) * e, hard=GOLD); arrow(705, 520, 745, 520, P("f01:one of three") * e, DEEP, 6, fade=e); hand("no guessing", 890, 660, 64, TEAL, "c", P("f02:no guessing", .7) * 1, e)
    if e < 1:
        a = P("f03"); txt("the sheet", 800, 270, 44, TEAL, "semi", a=a); C_ = [("Maria", 180), ("4", 90), ("Dec, last week", 330), ("pilgrimage", 270)]
        for r in range(4):
            X = 800
            for j, (v, w) in enumerate(C_): card(X, 300 + 74 * r, w, 74, "y" if r == 3 else "w", a, 0, 2, soft=False, spring=False, edge=SOFT); (txt(v, X + 18, 300 + 74 * r + 50, 36, INK, "semi", a=P(at("f03:one field") + .15 * j)) if r == 3 else bar(X + 18, 300 + 74 * r + 30, w * .6, 14, 1, "d", a, 7, edge=False)); X += w
        b = P("f03:maria gets"); person("maria", 880, 800, 170, b, "glad", .4); bubble(990, 700, 790, 190, "t", P("f03:it's always")); txt("Thanks, Maria! We got it.", 1040, 780, 48, DEEP, "semi", a=P("f03:it's always")); txt("You'll hear from us today.", 1040, 842, 48, DEEP, "semi", a=P("f03:it's always")); txt("written once, by a person", 1390, 970, 40, SOFT, "sans", "c", P("f03:a person wrote"))
def s_lisbon():
    bubble(130, 210, 900, 150, "w", P("f04")); typed("Lisbon package rates, please", 190, 304, 56, INK, "semi", "f04:lisbon", 20) if G.t > at("f04:lisbon") else None; ph = "f06:nothing"; st = P("f06:nothing"); fake = V("f06:it may write", "f07")
    hand("only four words", 1110, 310, 80, DEEP, a=V("f04:four words", "f07", .8)); ghost(130, 440, 900, 470, V("f04", at("f05") + .3), 20)
    record(130, 440, 900, P("f05"), [("destination", "Lisbon"), ("phone", ""), ("dates", "")], title="the card", blank=(1, 2), size=48, lh=100); y1 = 440 + 78 + 150
    txt("?", 780, y1 + 26, 80, RED, "bold", "c", V("f05:what should", "f06")); guess("f05", 1420, 620); hand("empty", 700, y1 + 20, 66, TEAL, "c", V("f06:leave it empty", "f06:it may write", .6)); txt("0917 555 0142", 560, y1 + 18, 48, RED, "semi", a=fake)
    hand("looks exactly like a real one", 1130, y1 + 22, 60, RED, a=V("f06:a made up", "f07", .9)); arrow(1120, y1, 1045, y1, V("f06:a made up", "f07"), RED, 6)
    r = P("f07"); card(1150, 330, 640, 150, "y", r, 20, hard=GOLD); txt("IF phone or dates", 1195, 396, 46, INK, "monob", a=r); txt("is empty", 1195, 452, 46, INK, "monob", a=P("f07:is empty")); arrow(1470, 495, 1470, 630, P("f07:send it"), DEEP, 8); desk(1230, 710, "the front desk", "sana", P("f07:send it"), 480); hand("a person sorts it out", 1470, 860, 60, TEAL, "c", P("f07:a person will", .8))
NODES = [("new email", "mail", 250, 540, "y"), ("AI reads", "sparkles", 640, 540, "i"), ("add a row", "table", 1090, 290, "t"), ("reply", "send", 1090, 480, "t"), ("tell the desk", "bell", 1090, 670, "t"), ("empty lines?", "circle-help", 1090, 860, "r")]
def machine(a, cues=None, run=True, dy=0, ends=True):
    for i, (s, n, x, y, tn) in enumerate(NODES):
        p = a if cues is None else a * P(cues[i]); 
        if i: x0, y0 = (250, 540) if i == 1 else (640, 540); flow(curve(x0 + 92, y0 + dy, x - 190 if i > 1 else x - 92, y + dy, 0 if i == 1 else [0, 0, .1, .04, -.04, -.1][i]), p, TEAL if i < 5 else RED, dots=run)
        if i < 2: disc(n, x, y + dy, 82, p, tn); txt(s, x, y + dy + 134, 42, INK, "semi", "c", p)
        else: chip(s, x + 20, y + dy, 44, "t" if i < 5 else "r", p, w=390, icon=n, h=110)
    if ends:
        for i, (w, y) in enumerate((("maria", 480), ("desk", 670), ("sana", 860))): p = a if cues is None else a * P(cues[i + 3]); arrow(1320, y + dy, 1440, y + dy, p, SOFT, 5); person(w, 1510, y + dy, 130, p, "glad"); txt(("Maria", "the right desk", "the front desk")[i], 1590, y + dy + 14, 36, SOFT, "semi", a=p)
def s_machine():
    machine(1, [at("f08") + .22 * i for i in range(6)]); loop(1110, 860, 250, 82, P("f08:remember the last", .9), RED, 7); hand("six boxes", 250, 280, 80, DEEP, "c", P("f08:six boxes", .7)); hand("this one will save them", 590, 960, 58, RED, "c", P("f08:going to save", .9))
def s_cost():
    e = 1 - P("g08-0.4", .4); z = V("g01", "g02"); disc("coins", 960, 420, 150, z, "y"); head("what does it cost to run?", 960, 720, 96, INK, "c", "g01", a=z) if z > 0 else None
    with grp(a=e):
        [ghost(130 + 850 * i, 430, 810, 440, P("g02") * (1 - P(at(["g03:in n eight", "g04"][i]) + .2, .3)), 26) for i in (0, 1)]
        num("40", 260, 260, "t", P("g02"), 170, 120, 70); txt("×", 400, 284, 70, INK, "bold", "c", P("g02:times")); num("30", 540, 260, "t", P("g02:times"), 170, 120, 70); txt("=", 680, 284, 70, INK, "bold", "c", P("g02:that's twelve")); txt("1,200 runs", 760, 290, 96, INK, "head", a=P("g02:that's twelve")); txt("emails a day", 260, 366, 36, SOFT, "sans", "c", P("g02")); txt("days", 540, 366, 36, SOFT, "sans", "c", P("g02:thirty days"))
        for x, nm, c, k in ((130, "n8n", "g03:in n eight", 1), (980, "Zapier", "g04", 4)):
            p = P(c); card(x, 430, 810, 440, "w", p, 26, hard=INDIGO if k == 1 else AMBER); txt(nm, x + 50, 516, 62, INDIGO if k == 1 else AMBER, "head", a=p)
            if k == 1: G.c.drawRoundRect(rect(x + 50, 560, 710, 120), 20, 20, stroke(INDIGO, 5, P("g03:one run"), (18, 12), -G.t * 20))
            for j, q in enumerate(("mail", "sparkles", "table", "send", "bell")):
                xx = x + 120 + 142 * j; free = j == 0; disc(q, xx, 620, 44, p, "d" if free and k == 4 else ("i" if k == 1 else "a")); 
                if k == 4: (txt("free", xx, 706, 34, SOFT, "semi", "c", P("g04:trigger is free")) if free else num("1", xx, 706, "y", P(at("g04:four steps") + .22 * j), 52, 52, 32, r=26))
            if k == 1: txt("one run = 1 unit", x + 405, 740, 44, INDIGO, "semi", "c", P("g03:one unit"))
            txt("1,200" if k == 1 else "4,800", x + 405, 838, 92, INK if k == 1 else RED, "head", "c", P("g03:so that's twelve" if k == 1 else "g06"))
        spark(1385, 806, "g06", 190, RED); guess("g05", 1385, 815); hand("count units first, then look at the price", 960, 960, 70, DEEP, "c", P("g07:count the units", 1.1))
    if e < 1:
        a = P("g08"); disc("sparkles", 420, 460, 140, a, "i"); txt("the AI step costs extra", 420, 690, 50, INDIGO, "semi", "c", a)
        for i, (l, n) in enumerate((("a short email", 2), ("a long one", 7))):
            y = 330 + 300 * i; p = P(at("g08:the longer") + .5 * i); txt(l, 860, y - 30, 44, INK, "semi", a=p); [bar(860, y + 6 + 24 * k, 420 - 40 * (k % 3), 13, 1, "d", p, 6, edge=False) for k in range(n)]; [disc("coins", 1440 + 90 * (k % 4), y + 40 + 90 * (k // 4), 36, P(at("g08:the longer") + .5 * i + .12 * k), "y") for k in range(1 if i == 0 else 4)]
        hand("small, but you know how to multiply", 960, 930, 72, DEEP, "c", P("g09", 1.0))
def door(cx, y, a, op, label):
    G.c.drawRect(rect(cx - 110, y, 220, 380), fill(0xFFDDF0EC, a)); G.c.drawRect(rect(cx - 110, y, 220, 380), stroke(INK, 6, a)); w = 220 * (1 - .72 * op); p = skia.Path(); k = 34 * op; p.moveTo(cx - 110, y); p.lineTo(cx - 110 + w, y + k); p.lineTo(cx - 110 + w, y + 380 + k * .4); p.lineTo(cx - 110, y + 380); p.close(); G.c.drawPath(p, fill(TEAL, a)); G.c.drawPath(p, stroke(INK, 5, a)); G.c.drawCircle(cx - 110 + w - 24, y + 200, 10, fill(GOLD, a)); txt(label, cx, y - 26, 54, TEAL, "head", "c", a)
def s_doors():
    w = P("h04", .7, io)
    with grp(dx=-2600 * w):
        a = P("h01"); op = .5 + .5 * math.sin(G.t * 1.2); card(130, 190, 800, 760, "w", a, 28, hard=TEAL); door(560, 380, P("h01:through a door"), op if G.t > at("h01:called an") - .5 else 0, "API"); u = (G.t * .4) % 1; ic("cog", 270, 580, 120, a, SOFT); num("data", lerp(300, 620, u), 620, "i", P("h01:through a door") * min(1, 5 * u, 5 * (1 - u)), 120, 64, 34); txt("built for software", 530, 880, 48, INK, "semi", "c", P("h01:built for"))
        b = P("h02"); ghost(990, 190, 800, 760, P("h01") * (1 - b), 28); card(990, 190, 800, 760, "w", b, 28, hard=AMBER); window(1080, 320, 620, 400, "old program, 2006", P("h02:an old program"), icon=None)
        for i in range(3): ghost(1120, 410 + 74 * i, 330, 54, P("h02:an old program"), 8); typed("Maria", 1140, 448, 36, INK, "semi", at("h02:it types"), 8, hold=.5) if i == 0 and G.t > at("h02:it types") else None
        lost = P("h03:moves a button", .5, io); bx, by = 1580, lerp(440, 610, lost); chip("Save", bx, by, 38, "t", P("h02:an old program"), hard=TEAL); cx, cy = K((1250.0, 800.0), ("h02:it clicks", (1150.0, 450.0), .7), ("h02:reads what's", (1590.0, 460.0), .8)); ic("mouse-pointer", cx, cy, 64, P("h02:use the screen"), INK); txt("?", 1650, 430, 80, RED, "bold", "c", P("h03:it's lost")); txt("RPA uses the screen", 1390, 820, 52, AMBER, "head", "c", P("h03:called r p a")); txt("works, until something moves", 1390, 884, 42, SOFT, "semi", "c", P("h03:moves a button")); mark(880, 240, True, P("h03:take the door"), 44)
    if w > 0:
        with grp(dx=2600 * (1 - w)):
            txt("some doors have rules", 130, 250, 72, INK, "head"); y = 560; [soon(260 + 780 * i, 526, 760 - 120 * i, 68, at("h04") + .5 + .2 * i, "h04:twenty four hours", 12) for i in range(2)]; soon(195, 345, 130, 130, "h04+0.9", "h04:customer's last", 65); line(200, y, 1720, y, P("h04:on whatsapp"), INK, 6); p = P("h04:twenty four hours", 1.2, io); G.c.drawRoundRect(rect(260, y - 34, 760 * p, 68), 12, 12, fill(TEALF)); G.c.drawRoundRect(rect(260, y - 34, 760 * p, 68), 12, 12, stroke(TEAL, 4)); txt("24 hours", 640, y + 18, 50, TEAL, "bold", "c", p); person("maria", 260, y - 150, 130, P("h04:customer's last"), "glad"); txt("her last message", 350, y - 140, 40, INK, "semi", a=P("h04:customer's last")); txt("write freely", 640, y + 100, 50, TEAL, "semi", "c", P("h04:write freely")); q = P("h04:after that"); G.c.drawRoundRect(rect(1040, y - 34, 640 * q, 68), 12, 12, fill(REDF)) if q > .02 else None; txt("approved messages only", 1360, y + 100, 50, RED, "semi", "c", P("h04:only with")); ic("stamp", 1360, y - 110, 100, P("h04:approved"), RED); hand("check the rules first, then build", 960, 880, 76, DEEP, "c", P("h04:check the rules", 1.0))
def s_test():
    e = 1 - P("i05-0.4", .4)
    head("switch it on?", 960, 480, 150, INK, "c", "i01", a=1 - P("i02:first", .4)) if G.t < at("i02:first") + .5 else None; hand("not yet", 960, 640, 110, RED, "c", V("i02:not yet", "i02:first", .6))
    if G.t > at("i02:first"):
        with grp(a=e):
            for i in range(30):
                x, y = 200 + 120 * (i % 6), 260 + 130 * (i // 6); p = P(at("i02:thirty old") + .04 * i); bad = i in (9, 20); d = P(at("i02:checked every") + .05 * i) if i not in (9, 20) else P("i03:twenty eight"); z = 1
                with grp(x, y): card(x - 48, y - 50, 96, 100, "w" if not d else ("r" if bad else "t"), p, 10, soft=False, sw=2.5); ic("mail", x, y - 8, 44, p, RED if bad and d else INDIGO if not d else TEAL); (tick(x, y + 30, 9, d, TEAL, 5) if not bad else cross(x, y + 30, 8, d, 5))
            person("sana", 1080, 300, 150, P("i02:the lead"), "calm", -.4); txt("the front desk checks", 1180, 296, 42, INK, "semi", a=P("i02:the lead")); txt("every card by hand", 1180, 350, 42, INK, "semi", a=P("i02:checked every")); txt("28 fine, 2 wrong", 1000, 480, 72, INK, "head", a=P("i03:twenty eight")); example(P("i03:twenty eight"), "a made-up example", 1790, 170)
            c = P("i03:in one"); card(1000, 540, 790, 170, "w", c, 18, hard=RED); txt("the budget", 1050, 640, 54, SOFT, "semi", a=V("i03:in one", "i03:one comma")); txt("“1,5k”", 1050, 645, 66, INK, "semi", a=P("i03:one comma")); arrow(1270, 625, 1380, 625, P("i03:the machine read"), RED, 7); txt("$1.50", 1430, 648, 72, RED, "bold", a=P("i03:one and a half")); 
            c = P("i04"); card(1000, 750, 790, 170, "w", c, 18, hard=RED); ic("mail", 1060, 835, 64, P("i04"), INDIGO); grey(1120, 815, 420, 2, V("i04", "i04:forwarded"), 44, 20); txt("Fwd: Fwd:", 1110, 850, 44, INK, "semi", a=P("i04:forwarded")); arrow(1330, 835, 1420, 835, P("i04:took that"), RED, 7); txt("a colleague's", 1445, 820, 40, RED, "semi", a=P("i04:phone number")); txt("number", 1445, 868, 40, RED, "semi", a=P("i04:phone number"))
        if e < 1:
            o = 1 - P("i07-0.4", .4)
            for i, (s, n, c) in enumerate((("old ones", "history", "i05:use old"), ("real ones", "mail", "i05:use real"), ("ugly ones", "shuffle", "i05:the ugly"))): x = 400 + 560 * i; disc(n, x, 420, 130, P(c) * o, "tia"[i]); txt(s, x, 640, 64, INK, "head", "c", P(c) * o)
            on_ = P("i06:switched it on", .5, io); s = P("i06") * o; G.c.drawRoundRect(rect(810, 760, 300, 150), 75, 75, fill(mix(0xFFB9C6C5, TEAL, on_), s)); G.c.drawCircle(lerp(885, 1035, on_), 835, 60, fill(WHITE, s)); spark(960, 835, "i06:switched it on", 240, TEAL)
            if G.t > at("i07"):
                p = P("i07"); G.c.drawRoundRect(rect(650, 170, 620, 830), 60, 60, fill(NIGHT, p)); G.c.drawRoundRect(rect(650, 170, 620, 830), 60, 60, stroke(INK, 8, p)); txt("18:00", 960, 290, 84, NTEXT, "head", "c", P("i07+0.3")); ghost(690, 360, 540, 380, V("i07+0.3", "i07:sends one"), 30); ic("bell", 960, 540, 120, V("i07+0.6", "i07:sends one"), 0xFF7FA3A0); m = P("i07:sends one"); card(690, 360, 540, 380, "w", m, 30, soft=False); txt("Daily count", 730, 430, 38, SOFT, "semi", a=m); txt("Emails today", 730, 520, 40, INK, "semi", a=P("i07:emails today")); txt("40", 1190, 524, 64, TEAL, "bold", "r", P("i07:forty")); txt("Sent to front desk", 730, 640, 40, INK, "semi", a=P("i07:sent to the")); txt("4", 1190, 644, 64, AMBER, "bold", "r", P("i07:four")); hand("two numbers", 1330, 560, 84, DEEP, a=P("i08", .7)); hand("that's all", 1330, 660, 84, TEAL, a=P("i08:that's all", .6)); hand("two minutes of work", 600, 560, 64, SOFT, "r", P("i07:two minutes", .8))
DAY = [4, 5, 3, 4, 4, 22]
def s_broke():
    X0, B = 250, 850; S_ = 26; e = 1 - P("j07-0.4", .4); cues = ["j02:four", "j02:five", "j02:three", "j02:four#2", "j02:four#3", "j02:twenty two"]
    with grp(a=e):
        txt("sent to the front desk, each day", 130, 230, 52, INK, "head", a=P("j01")); line(200, B, 1100, B, P("j01"), INK, 5); [soon(220 + 58 * i, B - 60 - 90 * [1, .7, 1.3, 1, 1, 1.3, .7, 1, 1.6, 1, .7, 1, 1.3, 1, 1][i], 40, 60 + 90 * [1, .7, 1.3, 1, 1, 1.3, .7, 1, 1.6, 1, .7, 1, 1.3, 1, 1][i], at("j01") + .3 + .05 * i, "j01:every day", 6) for i in range(15)]; n0 = clamp((G.t - at("j01:every day")) / 2.0)
        prev = P("j02", .4)
        for i in range(15): p = P(at("j01:for three weeks") + .12 * i, .4) * (1 - prev); vbar(220 + 58 * i, B, 40, S_ * [4, 3, 5, 4, 4, 5, 3, 4, 6, 4, 3, 4, 5, 4, 4][i], p, "t", p)
        for i, v in enumerate(DAY): p = P(cues[i], .6 if i < 5 else 1.0); x = 230 + 145 * i; vbar(x, B, 104, S_ * v * (1 if i < 5 else 1), p, "t" if i < 5 else "r", min(1, p * 3)); txt(str(v), x + 52, B - S_ * v - 22, 54, INK if i < 5 else RED, "bold", "c", p); txt(("Mon", "Tue", "Wed", "Thu", "Fri", "Mon")[i], x + 52, B + 54, 36, SOFT, "sans", "c", p)
        spark(1007, B - S_ * 22, "j02:twenty two", 150, RED); v = 1 - P("j04-0.4", .4)
        for i, (s, c) in enumerate((("no error", "j03:no error"), ("no alarm", "j03:no alarm"), ("still running", "j03:still running"))): tick(1260, 330 + 100 * i, 24, P(c) * v, SOFT, 8); txt(s, 1320, 348 + 100 * i, 54, INK, "semi", a=P(c) * v)
        hand("so what happened?", 1230, 690, 76, RED, a=P("j03:so what", .8), fade=v); guess("j03", 1480, 830)
        f = P("j04") * (1 - P("j05-0.4", .4)); window(1200, 250, 590, 560, "website form", f); [ (card(1240, 350 + 100 * i, 510, 74, "w", f, 10, 2.5, soft=False, spring=False, edge=SOFT), txt(s, 1270, 400 + 100 * i, 38, INK if s != "special requests" else RED, "semi", a=f)) for i, s in enumerate(("name", "special requests", "travel dates", "phone")) if s != "special requests" or G.t > at("j04:special requests")]; hand("new!", 1640, 506, 50, RED, a=P("j04:special requests", .5) * 1, fade=f)
        g = P("j05"); record(1200, 280, 590, g, [("name", "Tom"), ("dates", ""), ("phone", "0912...")], title="the card", blank=(1,), size=42, lh=86); arrow(1495, 640, 1495, 740, P("j05:goes to a person"), DEEP, 7); desk(1260, 820, "the front desk", "sana", P("j05:goes to a person"), 470); 
        hand("no booking lost", 1495, 960, 66, TEAL, "c", P("j06:nobody lost", .8))
    if e < 1:
        o = 1 - P("j08-0.4", .4)
        with grp(a=o): record(200, 260, 700, P("j07"), [("name", "Tom"), ("dates", "3 June"), ("phone", "0912...")], title="if it had guessed", size=50, lh=110); mark(860, 260 + 78 + 165, False, P("j07:a wrong one"), 40); ic("plane", 1340, 370, 170, P("j07:at the airport"), INDIGO); person("tom", 1340, 640, 300, P("j07:would be a customer"), "sad"); hand("“my flight is when?”", 1340, 890, 74, RED, "c", P("j07:at the airport", .8))
        if G.t > at("j08"): q = P("j08:a daily count"); hand("they go wrong, quietly", 960, 260, 84, DEEP, "c", P("j08:they go wrong", .9)); [G.c.drawCircle(960, 560, 150 + 120 * ((G.t * .5 + k / 3) % 1), stroke(RED, 7, q * (1 - (G.t * .5 + k / 3) % 1))) for k in range(3)]; disc("alarm-smoke", 960, 560, 150, q, "r"); txt("a daily count", 560, 590, 60, INK, "semi", "r", q) if 0 else None; txt("a daily count", 420, 580, 60, INK, "semi", "c", q); txt("someone who looks", 1510, 580, 60, INK, "semi", "c", P("j08:a person who")); head("your smoke alarm", 960, 900, 96, RED, "c", "j08:that's your smoke")
Q5 = ["every week?", "the same?", "checkable?", "digital?", "painful?"]
def s_score():
    qc = ["k01:every week", "k01:the same", "k01:easy to check", "k01:on a computer", "k01:does it hurt"]; X = [900 + 170 * i for i in range(5)]; e = 1 - P("k06-0.4", .4)
    with grp(a=e):
        txt("one point for every yes", 130, 250, 60, INK, "head", a=P("k01"))
        for i, s in enumerate(Q5): p = P(qc[i]); disc(["calendar-days", "repeat", "eye", "monitor", "flame"][i], X[i], 250, 52, p, "tiyar"[i]); txt(s, X[i], 344, 27, INK, "semi", "c", p)
        R_ = [("copy enquiries into a sheet", [1] * 5, ["k02:yes", "k02:yes#2", "k02:yes#3", "k02:yes#4", "k02:yes#5"], "k02", "k02:five points", "5"), ("choose who gets promoted", [0, 0, 0, 0, 1], ["k03:it's rare", "k03:never the same", "k03:hard to see", at("k03:hard to see") + .5 if 1 else 0, "k03:if you're"], "k03", "k03:one point", "1"), ("the Monday report", [1] * 5, ["k05:it's weekly", "k05:it's the same", "k05:you can check", "k05:the files", "k05:nobody enjoys"], "k04", "k05:five", "5")]
        for r, (s, v, cs, c, tc, tot) in enumerate(R_):
            y = 480 + 180 * r; p = P(c); ghost(130, y - 72, 1660, 144, P(at("k01") + .2 * r) * (1 - P(at(c) + .2, .3)), 22); card(130, y - 72, 1660, 144, "w", p, 22, hard=HAIR); txt(s, 176, y + 16, 42, INK, "semi", a=p)
            for i in range(5): mark(X[i], y, bool(v[i]), P(cs[i], .4), 36)
            num(tot, 1720, y, "y" if tot == "5" else "d", P(tc if r != 2 else "k05:five", .5), 96, 96, 60)
        guess("k04", 1240, 840, "how many points?"); hand("a perfect first one", 960, 1000, 64, TEAL, "c", P("k05:perfect first", .8))
    if e < 1:
        a = P("k06"); r = np.random.default_rng(1); cl = P("k06:clean it up", 1.0, io); spd = 1
        for i in range(12): x0, y0 = 330 + r.random() * 420, 330 + r.random() * 420; x1, y1 = 330 + 140 * (i % 4), 380 + 140 * (i // 4); disc(["mail", "file", "table", "copy"][i % 4], lerp(x0, x1, cl), lerp(y0, y1, cl), 50, a, "tiay"[i % 4])
        txt("clean it up first", 540, 860, 60, TEAL, "head", "c", P("k06:clean it up")); q = P("k06:otherwise"); 
        for i in range(12): u = (G.t * .9 + i / 12) % 1; x = 1130 + 620 * u; disc(["mail", "file", "table", "copy"][i % 4], x, 540 + 170 * math.sin(i * 2.1 + G.t * 3), 42, q * min(1, u * 6, (1 - u) * 6), "r") if q > 0 else None
        txt("or get the same mess, faster", 1430, 860, 48, RED, "semi", "c", q)
def s_quiz(): quiz([("l02", 1, ["The machine reads an invoice, and pays it.", "What should the AI not do alone?"], "l03", "The paying", [("l03:let it read", "AI reads the amount. A rule checks it."), ("l03:for money", "For money, a person says yes.")], True), ("l04", 2, ["A month without one error message.", "Is it working?"], "l05", "You don't know yet", [("l05:no error", "No error only means it didn't stop."), ("l05:look at", "Look at the numbers, and open a few results.")], False)])
def s_interview():
    b = lambda s: (s, DEEP, "bold"); n = lambda s: (s, INK, "sans")
    interview("What is workflow automation?", [("m02", [n("Software that does "), b("repeated steps"), n(" across your apps.")]), ("m02:a trigger", [n("A "), b("trigger"), n(" starts it. Each "), b("step"), n(" does one thing.")]), ("m02:passes its data", [n("Each step passes its "), b("data"), n(" to the next.")]), ("m02:a i steps can", [n("AI steps read messy text, but "), ("can be wrong", RED, "bold"), n(".")]), ("m02:so rules make", [n("So "), b("rules decide"), n(", and a person checks the risky ones.")])], tail=("m03:how you'd know", "+ how you'd know it broke"))
def s_end():
    e = 1 - P("n04-0.4", .4)
    with grp(a=e):
        txt("your five jobs", 130, 250, 64, INK, "head", a=P("n01")); [soon(130, 330 + 118 * i, 620, 94, at("n01") + .3 + .1 * i, at("n01:write down") + .18 * i + .1, 16) for i in range(5)]
        for i in range(5): y = 330 + 118 * i; p = P(at("n01:write down") + .18 * i); win = i == 2; card(130, y, 620, 94, "y" if win and G.t > at("n01:take the winner") else "w", p, 16, soft=False, hard=GOLD if win else HAIR); bar(170, y + 38, [380, 300, 420, 260, 340][i], 18, 1, "d", p, 9, edge=False); num(str([3, 2, 5, 1, 4][i]), 690, y + 47, "g" if win else "d", P(at("n01:its points") + .1 * i), 70, 66, 40)
        for i in range(4): ghost(890, 262 + 160 * i, 900, 136, P(at("n01:write down") + .15 * i) * (1 - P(at(["n02:what starts", "n02:what are the", "n02:what's on", "n02:where does"][i]) + .2, .3)), 68)
        for i, (s, n, c) in enumerate((("what starts it?", "zap", "n02:what starts"), ("what are the steps?", "list-checks", "n02:what are the"), ("what's on the card?", "file-text", "n02:what's on"), ("where does a person look?", "eye", "n02:where does"))): x, y = 960, 330 + 160 * i; p = P(c); disc(n, x, y, 62, p, "ytir"[i]); txt(s, x + 100, y + 18, 54, INK, "semi", a=p); line(x, y + 66, x, y + 94, P(c) if i < 3 else 0, SOFT, 5)
        hand("the drawing is the hard part", 1370, 980, 66, TEAL, "c", P("n03:the drawing", .9))
    if e < 1: person("maria", 960, 430, 400, P("n04"), "glad"); chip("Lourdes", 520, 380, 60, "t", P("n04:lourdes"), icon="map-pin"); chip("last week of December", 1480, 380, 44, "w", P("n04:last week"), icon="calendar"); head("The machine got that right.", 960, 850, 104, TEAL, "c", "n04:the machine got")
SCENES = [("a01", s_open, "r"), ("a05", s_hook, "d"), ("b01", s_old, "r"), ("c01", s_three, "r"), ("d01", s_record, "d"), ("e01", s_rule, "r"), ("e06", s_ai, "u"), ("f01", s_decide, "r"), ("f04", s_lisbon, "d"), ("f08", s_machine, "r"), ("g01", s_cost, "d"), ("h01", s_doors, "r"), ("i01", s_test, "u"), ("j01", s_broke, "r"), ("k01", s_score, "d"), ("l01", s_quiz, "r"), ("m01", s_interview, "d"), ("n01", s_end, "r")]
