"""Mapping a process: the drawings. The sums are in numbers.py."""
import math
import numpy as np, skia
import kit
from kit import *
from common import *
from common import quiz, interview, doc, clockface, toggle
import timeline as TL
TITLE = ["Mapping", "a process"]; SUB = "fifteen minutes of work, and nine days of waiting"; SIGNS = ["file-text", "timer", "users", "pencil"]; NEXT = "Make, Zapier and Power Automate"
CHAPTERS = dict(a="minus six minutes", b="sit next to Nina", c="what really happens", d="the big red circle", e="two clocks", f="between the lanes", g="five answers", h="Tom's pile", i="turn it into money", j="what's wrong with it?", k="your turn", l="in an interview", m="try it")
kit.PEOPLE.update(col=(0xFFE3B48E, 0xFF4A2B1F, 0xFF2F7F6A, "bun"))
STEPS = [("arrives", "inbox", "1 min"), ("type it in", "keyboard", "4 min"), ("find the order", "search", "6 min"), ("Tom approves", "user-round", "10 sec"), ("type it again", "keyboard", "3 min"), ("bank list", "landmark", "1 min")]
def invoice(x, y, w, a, order=None, paid=0.0, hl=0.0):
    """An invoice, w wide and 1.3 w high."""
    if a <= .004: return
    h = w * 1.3; u = w / 400; card(x, y, w, h, "w", a, 10 * u + 4, hard=mix(DEEP, PAPER, .5)); txt("Invoice", x + 34 * u, y + 66 * u, 46 * u, INK, "semi", a=a); [bar(x + 34 * u, y + (110 + 44 * i) * u, [210, 150, 330, 290, 310][i] * u, 15 * u, 1, "d", a, 7 * u, edge=False) for i in range(5)]
    txt("$ 1,240", x + w - 34 * u, y + 400 * u, 46 * u, INK, "semi", "r", a); line(x + 34 * u, y + 340 * u, x + w - 34 * u, y + 340 * u, a, HAIR, 3)
    if order is not None: marker(x + 26 * u, y + 434 * u, 250 * u, 54 * u, hl) if hl > 0 else None; txt(order, x + 34 * u, y + 474 * u, 38 * u, INK if order[-1] != "?" else RED, "semi", a=a)
    if paid > 0:
        with grp(x + w * .5, y + h * .55, z=lerp(1.8, 1, back(paid)), r=-14, a=min(1, paid * 2)): G.c.drawRoundRect(rect(x + w * .5 - 130 * u, y + h * .55 - 52 * u, 260 * u, 104 * u), 12, 12, stroke(TEAL, 8 * u)); txt("PAID", x + w * .5, y + h * .55 + 30 * u, 84 * u, TEAL, "head", "c")
def days(x, y, w, h, n, upto, a, gap=12, tone="a", labels=True, f=1.0):
    for i in range(n): p = clamp(upto - i); X = x + i * (w + gap); card(X, y, w, h, "w", a, 12, spring=False, soft=False, hard=None); G.c.drawRoundRect(rect(X, y, w, h), 12, 12, fill(TONES[tone][1], p * a)) ; G.c.drawRoundRect(rect(X, y, w, h), 12, 12, stroke(mix(HAIR, TONES[tone][0], p), 3, a)); txt(str(i + 1), X + w / 2, y + h / 2 + w * .16, w * .46, mix(SOFT, TONES[tone][0], p), "semi", "c", a) if labels else None
def step(i, x, y, w, h, a, on=0.0, mins=1.0, tone=None, name=None, t=None, sub=None, fade=1.0, r=18):
    """One box of the map."""
    if a <= .004: return
    nm, icn, mn = STEPS[i]; nm, mn = name or nm, t or mn
    with grp(x + w / 2, y + h / 2, z=1 + .05 * on, a=fade): card(x, y, w, h, "y" if on > .5 and not tone else tone or "w", a, r, hard=GOLDD if on > .5 and not tone else DEEP); ic(icn, x + w / 2, y + h * .27, h * .30, a, INK if on > .5 else DEEP); txt(nm, x + w / 2, y + h * .62, min(36, (w - 24) / max(tw(nm, 1, "semi"), .1)), INK, "semi", "c", a); txt(mn, x + w / 2, y + h * .86, h * .17, TEAL, "semi", "c", a * mins) if mins > 0 else None
def s_open():
    u = P("a02", .8, io); invoice(lerp(300, 130, u), lerp(230, 260, u), lerp(520, 420, u), P("a01"), paid=P("a02:nine days")); txt("Tuesday", 1000, 360, 60, SOFT, "semi", a=V("a01:on a tuesday", "a02")); head("15 minutes", lerp(1000, 660, u), lerp(540, 360, u), lerp(150, 110, u), TEAL, cue="a01:fifteen"); txt("of work, all together", lerp(1000, 660, u), lerp(620, 430, u), 52, SOFT, "semi", a=P("a01:of work"))
    n = 9 * clamp((G.t - at("a02")) / max(.6, at("a02:nine days") + .7 - at("a02"))); days(660, 540, 108, 130, 9, n, u); head("9 days", 660, 850, 150, RED, cue="a02:nine days")
def s_tool():
    q = 1 - P("a05-0.3", .35)
    with grp(a=q):
        invoice(150, 250, 380, P("a03")); disc("bot", 860, 420, 130, P("a03:they buy"), "t"); flow(curve(560, 430, 710, 430), P("a03:it reads"), TEAL, 7, 2, 10); flow(curve(1010, 430, 1150, 430), P("a03:it does"), TEAL, 7, 2, 10); window(1180, 250, 600, 400, "invoices.xlsx", P("a03:it does"))
        for i, l in enumerate(("supplier", "amount", "date")): txt(l, 1220, 390 + 86 * i, 42, SOFT, "semi", a=P("a03:it does")); bar(1440, 360 + 86 * i, [290, 190, 230][i], 34, P(at("a03:the typing") + .2 * i, .5), "t", 1, 8)
        head("−6 min", 860, 790, 150, TEAL, "c", "a03:it saves six"); txt("when does the supplier get the money now?", 960, 940, 58, INK, "semi", "c", P("a04")); guess("a04", 1620, 800)
    if q < 1: head("After 9 days.", 960, 480, 200, RED, "c", "a05"); head("Minus 6 minutes.", 960, 690, 150, TEAL, "c", "a05:minus six")
def s_sheet():
    a = P("a06:a sheet of"); card(480, 200, 960, 560, "w", a, 14, hard=DEEP); x = [600, 760, 920, 1080, 1240]
    for i in range(6): X, Y = 590 + 250 * (i % 3) + (120 if i > 2 else 0), 290 + 210 * (i // 3); p = P(at("a06:they never") + .25 * i); G.c.drawRoundRect(rect(X, Y, 190, 110), 16, 16, stroke(DEEP, 6, p)); [arrow(X - 54, Y + 55, X - 8, Y + 55, p, DEEP, 6)] if i % 3 else None
    ic("pencil", 1500 + 10 * math.sin(G.t * 4), 300 + 8 * math.cos(G.t * 5), 170, P("a06:they never"), AMBER); txt("a sheet of paper, and an afternoon", 960, 870, 64, INK, "semi", "c", V("a06:a sheet of", "a06:so let's")); hand("find the nine days", 960, 890, 110, RED, "c", P("a06:and let's find", .9))
def s_team():
    o = 1 - P("b02-0.3", .35)
    with grp(a=o):
        for i in range(24): p = P(at("b01") + .03 * i); doc(150 + 62 * (i % 8) + 8 * (i // 8), 240 + 180 * (i // 8), 110, 150, p, "", None, i, 2)
        head("600", 980, 420, 220, INK, cue="b01:about six hundred"); txt("invoices, every month", 980, 510, 58, SOFT, "semi", a=P("b01:about six hundred")); [person(w, 1040 + 260 * i, 730, 200, P(c), "calm") or txt(n, 1040 + 260 * i, 890, 48, INK, "semi", "c", P(c)) for i, (w, n, c) in enumerate((("nina", "Nina", "b01:nina"), ("col", "a colleague", "b01:a colleague"), ("tom", "Tom", "b01:tom is")))]
    if o < 1:
        a = 1 - o; person("tom", 330, 420, 300, a, "glad", .5, talk=at("b02:a few minutes") < G.t < at("b02:a few minutes") + .9); bubble(560, 260, 760, 170, "w", P("b02:a few minutes")); txt("A few minutes.", 620, 368, 72, INK, "semi", a=P("b02:a few minutes")); m = P("b02:he's seen"); card(560, 520, 1180, 360, "w", m, 16, hard=SOFT); txt("the manual", 610, 590, 44, SOFT, "semi", a=m)
        for i, t in enumerate(("arrives", "check", "approve", "pay")): p = P(at("b02:four boxes") + .15 * i); x = 610 + 280 * i; G.c.drawRoundRect(rect(x, 650, 230, 150), 18, 18, stroke(SOFT, 5, p)); txt(t, x + 115, 742, 50, SOFT, "semi", "c", p); arrow(x - 44, 725, x - 8, 725, p if i else 0, SOFT, 6)
        hand("the official version", 1150, 985, 96, RED, "c", P("b03:the official", .9))
def shoe(x, y, s, a):
    with pop(x, y, a):
        c = G.c; c.save(); c.translate(x, y); c.scale(s, s); q = skia.Path(); q.moveTo(-150, -90); q.lineTo(-40, -90); q.cubicTo(-10, -30, 60, -10, 130, 0); q.cubicTo(160, 8, 165, 40, 160, 60); q.lineTo(-150, 60); q.close(); c.drawPath(q, fill(0xFFE8E5FA, a)); c.drawPath(q, stroke(INDIGO, 7, a)); c.drawRoundRect(rect(-158, 56, 326, 30), 12, 12, fill(INDIGO, a)); [c.drawLine(-46 + 30 * i, -70 + 24 * i, -14 + 30 * i, -78 + 26 * i, stroke(WHITE, 9, a)) for i in range(4)]; w = 5 * math.sin(G.t * 2.4); [c.drawArc(skia.Rect(-92 + k * 34 - 26, -138 + w * k, -92 + k * 34 + 26, -92 + w * k), 0, 360, False, stroke(RED, 7, a)) for k in (0, 1)]; c.restore()
def s_ask():
    o = 1 - P("b06-0.3", .35)
    with grp(a=o):
        person("nina", 360, 520, 360, P("b04:go and sit"), "calm", .5); person("new", 700, 720, 200, P("b04:go and sit+0.3"), "calm", -.5); x1 = P("b04:how does it"); bubble(880, 230, 900, 150, "w", x1); txt("How does it usually work?", 940, 325, 58, SOFT, "semi", a=x1); line(930, 306, 1650, 306, P("b04:ask her this"), RED, 9); q = P("b04:show me"); bubble(880, 470, 900, 170, "t", q); txt("Show me the last one", 940, 548, 60, TEAL, "semi", a=q); txt("that you did.", 940, 616, 60, TEAL, "semi", a=q); guess("b05", 1330, 800, "why the last one?")
    if o < 1:
        e = 1 - P("b07-0.3", .35)
        with grp(a=(1 - o) * e): shoe(520, 470, 2.0, P("b06")); hand("explain it", 520, 800, 84, INDIGO, "c", P("b06:try to explain", .8)); disc("eye", 1380, 350, 110, P("b06:but if somebody"), "t"); [num(str(i + 1), 1120 + 130 * i, 590, "t", P(at("b06:every step") + .1 * i), 100, 100, 54, r=50) for i in range(5)]; txt("they see every step", 1380, 770, 64, TEAL, "semi", "c", P("b06:every step"))
        if e < 1: b = 1 - e; [(disc(n, x, 420, 130, P(c), t), txt(l, x, 650, 72, INK, "semi", "c", P(c)), mark(x + 110, 310, ok, P(at(c) + .3), 50)) for x, n, l, c, t, ok in ((560, "file-text", "the work", "b07:at the work", "t", True), (1360, "user-round", "not her", "b07:not at her", "d", False))]; hand("afraid = the official version", 960, 870, 92, RED, "c", P("b07:if people are", 1.0))
def row(a, cues, y=190, h=230, on=-1, **k):
    w = 260
    for i in range(6):
        x = 130 + 280 * i; p = P(cues[i][0]); soon_ = a * (1 - P(at(cues[i][0]) + .2, .3)); ghost(x, y, w, h, soon_, 18); step(i, x, y, w, h, p, V(cues[i][0], cues[i][2]) if cues[i][2] else P(cues[i][0]), P(cues[i][1])); arrow(x - 20, y + h / 2, x - 1, y + h / 2, 0, DEEP) if i else None
CU = [("c02", "c02:one minute", "c03"), ("c03", "c03:four minutes", "c04"), ("c04", "c07", "d01"), ("d01", "d01:ten seconds", "d02"), ("d02", "d05", "d05:and then"), ("d05:and then", "d05:one minute", "d06")]
def s_walk():
    row(P("c01"), CU); f = lambda a, b: V(a, b)
    a = f("c01", "c02")
    with grp(a=a): hand("yesterday's invoice, step by step", 960, 660, 92, TEAL, "c", V("c01", "c01:what happens", 1.0)); [num(str(i + 1), 330, 540 + 120 * i, "g", P(c), 84, 84, 48, r=42) or txt(t, 420, 562 + 120 * i, 64, INK, "semi", a=P(c)) for i, (t, c) in enumerate((("What happens?", "c01:what happens"), ("Who does it?", "c01:who does"), ("In which system?", "c01:in which"), ("How long does it take?", "c01:and how long")))]
    a = f("c02", "c03")
    with grp(a=a): [(disc(n, 330, 530 + 170 * i, 68, P(c), "tia"[i]), txt(t, 430, 550 + 170 * i, 56, INK, "semi", a=P(c)), flow(curve(745, 530 + 170 * i, 980, 700), P(c), [TEAL, INDIGO, AMBER][i], 6)) for i, (t, n, c) in enumerate((("email", "mail", "c02:by email"), ("WhatsApp", "smartphone", "c02:or on"), ("post", "printer", "c02:or by post")))]; person("nina", 1130, 690, 260, P("c02:so she checks"), "calm", -.6); head("1 min", 1560, 740, 130, TEAL, "c", "c02:one minute")
    a = f("c03", "c04")
    with grp(a=a): invoice(230, 490, 350, P("c03")); window(740, 510, 640, 420, "invoices.xlsx", P("c03")); [(txt(l, 780, 640 + 90 * i, 44, SOFT, "semi", a=P("c03")), typed(v, 1000, 640 + 90 * i, 42, INK, "mono", at("c03") + .3 + .5 * i, 20, a=P("c03"), lead=0, hold=.1)) for i, (l, v) in enumerate((("supplier", "Loom & Co"), ("amount", "1,240.00"), ("date", "8 Dec")))]; head("4 min", 1590, 740, 120, TEAL, "c", "c03:four minutes")
    a = f("c04", "c06"); ms = P("c05")
    with grp(a=a):
        invoice(200, 480, 380, P("c04"), "Order 4471" if G.t < at("c05") else "Order ?", hl=P("c04:every order") * (1 - ms)); disc("search", 850, 640, 100, P("c04") * (1 - ms), "t"); head("3 min", 1180, 690, 140, TEAL, "c", "c04:that takes three", None); ic("phone", 850 + 8 * math.sin(G.t * 38) * (math.sin(G.t * 3) > 0), 590, 150, P("c05:picks up"), RED); bubble(700, 740, 560, 130, "w", P("c05:who ordered")); txt("Who ordered this?", 740, 824, 54, INK, "semi", a=P("c05:who ordered"))
        
        head("+ 20 min", 1560, 830, 120, RED, "c", "c05:twenty minutes"); pc = P("c05:it happens"); [G.c.drawCircle(1452 + 34 * (i % 10), 500 + 0 * i + 24 * (i // 10), 9, fill(RED if (i * 37) % 100 < 15 else HAIR, pc)) for i in range(100)] if pc > 0 else None
    a = f("c06", "c08")
    with grp(a=a): head("3 min", 420, 650, 130, TEAL, "c", "c06"); txt("always", 420, 740, 52, SOFT, "semi", "c", P("c06")); head("+ 20 min", 1100, 650, 130, RED, "c", "c06:and sometimes"); txt("15 in 100 times", 1100, 740, 52, SOFT, "semi", "c", P("c06:and sometimes")); guess("c06", 960, 900, "on average?"); z = P("c07:fifteen in"); txt("15 of 100 × 20 min = 3 min", 960, 860, 64, RED, "semi", "c", z * (1 - P("c07:so the rare", .3))); head("= 6", 1600, 660, 190, INK, "c", "c07"); hand("the rare case costs as much as the normal one", 960, 920, 80, RED, "c", P("c07:so the rare", 1.1))
    a = f("c08", "d01")
    with grp(a=a): head("What happens when", 960, 600, 120, INK, "c", "c08:what happens"); head("it goes wrong?", 960, 740, 120, RED, "c", "c08:when it goes"); ic("book", 560, 890, 100, P("c08:the manual"), SOFT); cross(560, 890, 52, P(at("c08:the manual") + .4, .4), 10); txt("the manual doesn't know about that call", 650, 908, 50, SOFT, "semi", a=P("c08:the manual"))
    a = f("d01", "d02"); n = P("d01:but he's in", 1.4)
    with grp(a=a): [doc(820 + 7 * ((i * 5) % 3), 860 - 34 * i, 330, 90, P(at("d01:the invoice goes") + (.0 if i < 2 else .8 + .14 * i)), "", AMBER, i, 1, top=36) for i in range(9)]; person("tom", 420, 690, 320, P("d01:the invoice goes"), "calm", .6); head("10 seconds", 1480, 620, 92, TEAL, "c", "d01:ten seconds"); head("2 days", 1480, 830, 170, RED, "c", "d01:after two days")
    a = f("d02", "d05:and then")
    with grp(a=a * (1 - .0)):
        k = P("d04", .3)
        for j, (T, x, c) in enumerate((("invoices.xlsx", 230, "d02"), ("accounting software", 1010, "d02:but this time"))): p = P(c); window(x, 480, 680, 400, T, p); [grey(x + 260, 586 + 84 * i, 300 - 50 * i, 1, V("d02", ["d02:the same supplier", "d02:the same amount", "d02:the same date"][i]), 44, 20) for i in range(3) if j == 0]; [(txt(l, x + 40, 600 + 84 * i, 42, SOFT, "semi", a=p), txt(v, x + 260, 600 + 84 * i, 44, INK, "mono", a=P(at(["d02:the same supplier", "d02:the same amount", "d02:the same date"][i]) if j == 0 else at(c) + .3 + .2 * i))) for i, (l, v) in enumerate((("supplier", "Loom & Co"), ("amount", "1,240.00"), ("date", "8 Dec")))]
        arrow(920, 680, 1000, 680, P("d02:but this time"), RED, 9); hand("“It's always been like that.”", 960, 985, 88, RED, "c", V("d03:it's always", "d05", .9)); head("+ 3 min", 960, 990, 90, TEAL, "c", "d05")
    loop(130 + 280 * 4 + 130, 305, 144, 148, P("d04:draw a big", .9), RED, 11)
    a = f("d05:and then", "d06:and that's")
    with grp(a=a):
        disc("landmark", 360, 690, 120, P("d05:and then"), "t"); txt("once a week", 360, 880, 56, INK, "semi", "c", P("d05:once a week"))
        for i, d in enumerate("Mon Tue Wed Thu Fri Mon Tue Wed Thu".split()): p = P(at("d05:but the bank") + .07 * i); pay = d == "Wed"; x = 620 + 128 * i; card(x, 600, 112, 130, "t" if pay else "w", p, 14, soft=False, spring=False); txt(d, x + 56, 682, 42, TEAL if pay else SOFT, "semi", "c", p)
        ic("file-text", K(1060, ("d06:another week", 1572, 1.2)), 540, 76, P("d06"), RED); line(1060, 790, 1572, 790, P("d06:another week", 1.2, io), RED, 9); hand("ready one day late", 1250, 890, 80, RED, "c", P("d06", .9))
    b = P("d06:and that's"); head("6 boxes, not 4", 960, 750, 170, TEAL, "c", "d06:six boxes")
def s_touch():
    o = 1 - P("e03-0.3", .35); v = [1, 4, 6, 3, 1]; c5 = ["e01:one", "e01:plus four", "e01:plus six", "e01:plus three", "e01:plus one"]; u = P("e02-0.5", .4, io)
    with grp(a=o):
        x = 260; txt("the sum that nobody had done", 960, 560, 92, INK, "semi", "c", V("e01", "e01:one"))
        for i, n in enumerate(v): p = P(c5[i]); head(str(n), 260 + 220 * i, 400, 170, INK, "c", a=p); txt("+", 370 + 220 * i, 385, 90, SOFT, "semi", "c", P(c5[i + 1])) if i < 4 else None; ic(STEPS[[0, 1, 2, 4, 5][i]][1], 260 + 220 * i, 490, 64, p, SOFT)
        head("= 15", 1500, 400, 200, TEAL, "c", "e01:fifteen"); txt("minutes", 1500, 490, 60, TEAL, "semi", "c", P("e01:fifteen")); disc("hand", 480, 720, 90, P("e01:that's the time") * (1 - u), "t"); head("touch time", 620, 760, 130, TEAL, cue="e01:it's called", a=None if u == 0 else 1 - u) if u < 1 else None
        for i, (t, c, k) in enumerate((("× 600", "e02:times six", INK), ("9,000 minutes", "e02:nine thousand", INK), ("150 hours", "e02:a hundred and fifty", RED))): head(t, [250, 850, 1530][i], 740, [104, 96, 104][i], k, "c", c)
        person("nina", 1180, 900, 150, P("e02:nearly one"), "oh", 0); txt("nearly one whole person", 1280, 918, 50, RED, "semi", a=P("e02:nearly one")); txt("“a few minutes”", 480, 918, 56, SOFT, "semi", "c", P("e02:so much for")); line(290, 900, 670, 900, P("e02:a few minutes"), RED, 8)
    if o < 1:
        a = 1 - o; tt = (G.t - at("e03:it starts")) * 2.0; clockface(420, 470, 230, tt / 1.0 % 12, (tt * 60) % 60, a); txt("the supplier's clock", 420, 780, 54, INK, "semi", "c", P("e03:the one on")); days(760, 300, 104, 130, 9, 2 * P("e03:two days with", .8) + 7 * P("e03:up to seven", 1.4), P("e03:it starts")); brace(760, 980, 450, P("e03:two days with"), 24, AMBER, False) if P("e03:two days with") > 0 else None; txt("Tom", 870, 540, 54, AMBER, "semi", "c", P("e03:two days with")); brace(992, 1792, 450, P("e03:up to seven"), 24, AMBER, False) if P("e03:up to seven") > 0 else None; txt("waiting for the bank list", 1392, 540, 54, AMBER, "semi", "c", P("e03:up to seven")); head("9 days", 1280, 760, 170, RED, "c", "e03:nine days"); hand("= cycle time", 1280, 890, 92, DEEP, "c", P("e03:that's the cycle", .8))
def s_gap():
    o = 1 - P("e07-0.3", .35)
    with grp(a=o):
        for i in range(216):
            c_, r_ = i % 24, i // 24; x, y = 330 + 60 * c_, 190 + 62 * r_; p = P(at("e04") + .05 * r_ + .01 * c_); G.c.drawRoundRect(rect(x, y, 52, 52), 8, 8, fill(0xFFFBEBC9, p)); G.c.drawRoundRect(rect(x, y, 52, 52), 8, 8, stroke(mix(AMBER, PAPER, .55), 2, p))
            if c_ == 0: txt(f"day {r_ + 1}", 300, y + 38, 36, SOFT, "semi", "r", p)
        q = P("e04:and for fifteen"); x, y = 330 + 60 * 9, 190; G.c.drawRoundRect(rect(x, y, 13, 52), 3, 3, fill(TEAL, q)); loop(x + 20, y + 26, 54, 50, q, RED, 7); txt("12,960 minutes", 330, 850, 62, AMBER, "semi", a=P("e04:about thirteen")); txt("15 minutes", 870, 850, 62, TEAL, "semi", a=q * (1 - P("e06-0.2", .3))); guess("e05", 1540, 832, "hours per minute?"); head("1 minute : 14 hours", 1330, 870, 88, RED, "c", "e06"); log("t", 330, 180, 1440, 560, 1)
    if o < 1:
        a = 1 - o; n = P("e07:you can't see"); 
        for i in range(12): p = P(at("e07") + .05 * i); hid = P("e07:you can't see") * (1 - P("e07:when you draw", .8)); doc(330 + 110 * i, 330 + 26 * (i % 3), 90, 120, p * (1 - .82 * hid), "", AMBER, i, 2)
        head("You can't see waiting.", 960, 690, 120, INK, "c", "e07:you can't see"); ic("pencil", 560, 860, 120, P("e07:when you draw"), TEAL); txt("until you draw it", 650, 882, 76, TEAL, "semi", a=P("e07:when you draw"))
LY = [300, 540, 780]; NX = [330, 540, 750, 1010, 1270, 1500, 1680]; NL = [0, 0, 0, 1, 0, 2]
def s_lanes():
    ex = at("f02:and now look") if 0 else at("f02")
    for i, (n, c, k) in enumerate((("Nina", "f01:nina", "nina"), ("Tom", "f01:tom", "tom"), ("the bank", "f01:and the bank", None))):
        p = P(c); q = P(at("f01") + .1 + .18 * i); G.c.drawRoundRect(rect(130, LY[i] - 100, 1660, 200), 22, 22, fill(mix([TEALF, 0xFFFBEBC9, TONES["i"][1]][i], PAPER, .35), q)); line(130, LY[i] + 110, 1790, LY[i] + 110, q if i < 2 else 0, HAIR, 4, (18, 14)); person(k, 220, LY[i] - 14, 130, p) if k else disc("landmark", 220, LY[i] - 14, 62, p, "i"); txt(n, 220, LY[i] + 86, 36, INK, "semi", "c", p); log("t", 130, LY[i] - 100, 1660, 200, q); e = V(at("f01") + .5 + .18 * i, c); ghost(155, LY[i] - 79, 130, 130, e, 65); txt("?", 220, LY[i] + 16, 84, 0xFFB9C6C5, "bold", "c", e); [ic("waves", 480 + 240 * k + 26 * math.sin(G.t * 1.6 + i + .5 * k), LY[i], 84, V(at("f01:like in a") - .1 + .05 * k + .1 * i, c), [0xFF9CCFC6, 0xFFE8C68A, 0xFFBDB5E6][i]) for k in range(6)]
    xs = [440, 620, 800, 1060, 1320, 1600]; w = 130
    for i in range(6): p = P(at("f01:and the bank") + .5 + .12 * i); x, y = xs[i], LY[NL[i]]; ty = i in (1, 4); ai = P("f05:they put it") * (i == 1); G.c.drawRoundRect(rect(x - w / 2, y - 62, w, 124), 18, 18, fill(mix(WHITE, MARK, ai), p)); G.c.drawRoundRect(rect(x - w / 2, y - 62, w, 124), 18, 18, stroke(DEEP, 5, p)); ic(STEPS[i][1], x, y, 66, p, DEEP)
    cr = ["f02:from nina", "f02:from tom back", "f02:from nina to the bank"]
    for i in range(5):
        x0, y0, x1, y1 = xs[i] + w / 2, LY[NL[i]], xs[i + 1] - w / 2, LY[NL[i + 1]]; j = {2: 0, 3: 1, 4: 2}.get(i)
        if j is None: arrow(x0 + 4, y0, x1 - 6, y1, P(at("f01:and the bank") + .7 + .12 * i), DEEP, 7)
        else:
            q = P(cr[j], .8); arrow(x0 + 4, y0, x1 - 6, y1, q, RED, 9, 0); mx, my = (x0 + x1) / 2, (y0 + y1) / 2; pl = P(at("f03:it lands") + .25 * j); hot = P("f05:and here", .5) if j else P("f05:but the nine", .5)
            [G.c.drawRoundRect(rect(mx - 42 + 4 * (k % 2), my + 20 - 20 * k, 84, 16), 4, 4, fill(mix(AMBER, WHITE, .25 * (k % 2)), P(at("f03:it lands") + .25 * j + .1 * k))) for k in range(5)]; loop(mx, my - 10, 86, 84, [P("f05:were here", .7), 0, P("f05:and here", .7)][j], RED, 9)
    hand("a lane for every person", 960, 985, 92, TEAL, "c", V("f01:every person", "f01:nina", .9)); hand("look between them", 1100, 985, 96, RED, "c", V("f04:look at the places", "f05", .9)); d = P("f05:they put it"); disc("bot", 620, 440, 46, d, "t"); txt("the AI tool", 620, 985, 54, TEAL, "semi", "c", d); arrow(620, 930, 620, 380, 0, TEAL); head("9 days", 1320, 1000, 96, RED, "c", "f05:but the nine days")
AN = [("take it out", "trash-2", "g02:does it", "r"), ("make it simpler", "scissors", "g03:can it be simpler", "a"), ("a plain program", "cog", "g03:then let a plain", "i"), ("an AI step, and a check", "bot", "g03:then an a i", "t"), ("leave it alone", "check", "g03:leave it", "d")]
def s_answers():
    txt("what would you change?", 960, 250, 74, INK, "semi", "c", P("g01") )
    for i, (t, n, c, k) in enumerate(AN): y = 350 + 128 * i; w = [1100, 980, 860, 740, 620][i]; p = P(c); ghost(410, y, 1100, 108, P(at("g01:five answers") + .1 * i) * (1 - P(at(c) + .2, .3)), 20); num(str(i + 1), 320, y + 54, "g", max(P(at("g01:five answers") + .1 * i), p), 88, 88, 50, r=44); card(410, y, 1100, 108, k if k != "d" else "w", p, 20, soft=False); ic(n, 490, y + 54, 64, p, TONES[k][0]); txt(t, 570, y + 74, 56, INK, "semi", a=p)
    hand("never breaks", 1560, 425, 64, TEAL, a=P("g02:and it never", .8))
CH = [("one address", "g04:one email", "1 min", "a", "simpler"), ("AI reads, Nina checks", "g05:it reads", "1 min", "t", "AI"), ("no number, no payment", "g08:no number", "4 min", "a", "a rule"), None, ("gone", "g07:so take it out", "0", "r", "out"), None]
GF = ["g04", "g05", "g08", None, "g06", None]; GE = ["g05", "g06", "g09", None, "g08", None]
def s_change():
    for i in range(6):
        x = 130 + 280 * i; cu = CH[i]; act = V(GF[i], GE[i]) if GF[i] else 0; dn = P(cu[1]) if cu else 0; out = dn * (i == 4); step(i, x, 190, 260, 230, P(at("g04") - .2 + .07 * i) if 1 else 1, act * (1 - dn), 1, fade=1 - .7 * out, t=None if not dn > .5 else cu[2]); cross(x + 130, 305, 80, out, 14) if i == 4 else None; chip(cu[4], x + 130, 470, 40, cu[3], dn) if cu else None
    f = V
    with grp(a=f("g04", "g05")): [disc(n, 420, 620 + 130 * i, 54, P("g04:three ways"), "tia"[i]) or flow(curve(490, 620 + 130 * i, 900, 750), P("g04:one email"), TEAL, 6) for i, n in enumerate(("mail", "smartphone", "printer"))]; disc("inbox", 1010, 750, 100, P("g04:one email"), "t"); txt("one address for everybody", 1140, 770, 54, INK, "semi", a=P("g04:one email"))
    with grp(a=f("g05", "g06")): [invoice(200 + 130 * i, 560 + 30 * (i % 2), 250, P(at("g05") + .15 * i)) for i in range(3)]; disc("bot", 960, 720, 100, P("g05:so that's one"), "t"); flow(curve(740, 720, 850, 720), P("g05:it reads"), TEAL, 7); person("nina", 1290, 720, 220, P("g05:and nina checks"), "glad", -.4); flow(curve(1070, 720, 1170, 720), P("g05:and nina checks"), TEAL, 7); txt("4 → 1 min", 1620, 745, 64, TEAL, "semi", "c", P("g05:one minute"))
    with grp(a=f("g06", "g08")): guess("g06", 960, 700, "what do you do?"); disc("bot", 560, 700, 110, P("g07"), "d"); txt("a robot for something nobody needs", 720, 720, 56, SOFT, "semi", a=P("g07:and then you'd")); cross(560, 700, 70, P("g07:so take it out"), 14); hand("take it out", 960, 900, 110, RED, "c", V("g07:so take it out", "g07:the data goes", .7)); txt("typed in once, and that's it", 960, 900, 72, TEAL, "semi", "c", P("g07:the data goes"))
    with grp(a=f("g08", "g09")): txt("something clever that searches", 560, 620, 52, SOFT, "semi", "c", P("g08:you could build")); line(190, 604, 930, 604, P("g08:or you tell"), RED, 8); bubble(1040, 540, 720, 140, "a", P("g08:no number")); txt("No number, no payment.", 1085, 630, 56, AMBER, "semi", a=P("g08:no number")); 
    if f("g08", "g09") > 0: n = lerp(15, 5, P("g08:now it's missing", .8)); q = P("g08:or you tell") * f("g08", "g09"); [G.c.drawCircle(330 + 46 * (i % 20), 740 + 46 * (i // 20), 15, fill(RED if (i * 37) % 100 < n else HAIR, q)) for i in range(100)]; txt("15 → 5 in 100", 1330, 800, 60, RED, "semi", a=P("g08:five out of") * f("g08", "g09")); txt("6 → 4 min", 1330, 890, 60, TEAL, "semi", a=P("g08:and the step") * f("g08", "g09"))
    head("4 boxes changed", 960, 680, 130, INK, "c", "g09:we've changed"); head("1 needed AI", 960, 850, 130, TEAL, "c", "g09:and only one")
def s_thumb():
    o = 1 - P("h06-0.3", .35); e = P("h02", .6, io)
    with grp(a=o):
        with grp(a=1 - e): person("tom", 420, 560, 340, P("h01"), "calm", .5); [doc(880 + 9 * ((i * 5) % 3), 830 - 44 * i, 420, 100, P(at("h01") + .1 * i), "", AMBER, i, 1, top=40) for i in range(12)]; head("2 days", 1560, 560, 130, RED, "c", "h01:his two days"); ic("keyboard", 1480, 790, 120, P("h01:and there's no"), SOFT); cross(1480, 790, 64, P("h01:no typing"), 11)
        if e > 0:
            G.c.drawRoundRect(rect(200, 190, 520, 780), 46, 46, fill(WHITE, e)); G.c.drawRoundRect(rect(200, 190, 520, 780), 46, 46, stroke(INK, 6, e)); log("t", 200, 190, 520, 780, e); txt("Tom", 460, 254, 36, SOFT, "semi", "c", e); ghost(250, 290, 300, 330, V("h02:so somebody" if 0 else "h02", "h02:nina sends"), 20); ic("image", 400, 455, 90, V("h02", "h02:nina sends"), 0xFFB9C6C5); p = P("h02:nina sends"); card(250, 290, 300, 330, "d", p, 20, soft=False); invoice(300, 318, 200, p) ; k = P("h02:and he sends"); bubble(470, 690, 200, 150, "t", k, "r" if 0 else "l"); ic("thumbs-up", 570, 765, 92, k, TEAL); head("2 minutes", 1250, 420, 140, TEAL, "c", "h02:two minutes", a=None if G.t < at("h04") - .3 else 1 - P("h04-0.3", .3)) if G.t < at("h04") + .1 else None; guess("h03", 1250, 600, "what's wrong?")
            q = P("h04:who approved"); hand("six months later", 890, 240, 70, SOFT, a=V("h04", "h05", .8)); bubble(880, 270, 880, 160, "w", q * (1 - P("h05-0.3", .3))); txt("Who approved this payment?", 930, 368, 54, INK, "semi", a=q * (1 - P("h05-0.3", .3))); ic("thumbs-up", 1150, 620, 170, P("h04:a thumb") * (1 - P("h05-0.3", .3)), RED); txt("on a private phone", 1270, 640, 56, RED, "semi", a=P("h04:on a private") * (1 - P("h05-0.3", .3))); mark(930, 832, False, P("h04:will never") * (1 - P("h05-0.3", .3)), 50); txt("the finance team says no", 1000, 850, 54, INK, "semi", a=P("h04:the finance") * (1 - P("h05-0.3", .3)))
            txt("faster is only better", 1270, 440, 66, INK, "semi", "c", V("h05", "h05:that's called")); txt("if you can still see", 1270, 530, 66, INK, "semi", "c", V("h05:if you can", "h05:that's called")); head("audit trail", 1270, 480, 170, DEEP, "c", "h05:that's called"); txt("who decided what, and when", 1270, 620, 62, INK, "semi", "c", P("h05:who decided"))
    if o < 1:
        u = 1 - P("h07:and the bank", .35); a = 1 - o
        with grp(a=a * u):
            window(200, 190, 1100, 720, "accounting software", 1); txt("small invoices, under $1,000", 250, 330, 52, TEAL, "semi", a=P("h06:small")); [grey(250, 424 + 110 * i, 430 - 60 * (i % 2), 1, V("h06", "h06:go into one"), 44, 22) or ghost(820, 396 + 110 * i, 56, 56, V("h06", "h06:go into one"), 10) for i in range(4)]; ck = at("h06:he clicks")
            for i, (n, v) in enumerate((("Loom & Co", "$ 940"), ("Silkworks", "$ 610"), ("Dye House", "$ 285"), ("Thread Ltd", "$ 72"))): y = 440 + 110 * i; p = P(at("h06:go into one") + .12 * i); d = P(ck + .18 * i, .4); txt(n, 250, y, 46, INK, "semi", a=p); txt(v, 760, y, 46, INK, "semi", "r", p); G.c.drawRoundRect(rect(820, y - 44, 56, 56), 10, 10, stroke(HAIR, 4, p)); G.c.drawRoundRect(rect(820, y - 44, 56, 56), 10, 10, fill(TEAL, d)); tick(848, y - 16, 16, d, WHITE, 7); txt("Tom, 10:02", 920, y, 42, TEAL, "semi", a=P(at("h06:and his name") + .12 * i))
            clockface(1540, 370, 150, 10, 2, P("h06:tom opens")); txt("every day, at ten", 1540, 620, 50, INK, "semi", "c", P("h06:at ten")); head("10 sec", 1540, 790, 110, TEAL, "c", "h07:ten seconds")
        if u < 1:
            b = 1 - u; rows_ = [("Tom", 2, 1, "h07:and the bank"), ("bank list", 7, 3.5, "h07:and the bank+0.3")]
            for i, (n, x0, x1, c) in enumerate(rows_): p = P(c); y = 260 + 230 * i; txt(n, 380, y + 74, 60, INK, "semi", "r", p); days(430, y, 110, 120, int(x0), x0, p * (1 - .0), 12, "a", False); z = P("h07:all of that" if 0 else ("h07:twice a week" if i else "h07:and the bank+0.5"), .8, io); [cross(485 + 122 * k, y + 60, 34, z, 9) for k in range(int(x0)) if k >= x1 - .01]; txt(["2 days → 1", "up to 7 → 3 or 4"][i], 430 + 122 * int(x0) + 30, y + 78, 56, TEAL, "semi", a=z)
            head("$0", 560, 880, 170, TEAL, "c", "h07:costs nothing"); txt("and more days than any tool", 760, 860, 64, INK, "semi", a=P("h07:more days"))
def s_money():
    o = 1 - P("i04-0.3", .35)
    with grp(a=o):
        ic("coins", 960, 480, 280, V("i01:they think in money", "i02"), GOLDD) ; txt("bosses don't think in boxes", 960, 480, 84, INK, "semi", "c", V("i01:and bosses", "i01:they think")); hand("they think in money", 960, 760, 100, GOLDD, "c", V("i01:they think in money", "i02", .8))
        txt("the new sum", 960, 560, 92, INK, "semi", "c", V("i02", "i02:one")); v = [1, 1, 4, 0, 1]; cs = ["i02:one", "i02:plus one", "i02:plus four", "i02:plus nothing", "i02:plus nothing+0.8"]
        for i, n in enumerate(v): head(str(n), 260 + 220 * i, 400, 170, RED if n == 0 else INK, "c", a=P(cs[i])); txt("+", 370 + 220 * i, 385, 90, SOFT, "semi", "c", P(cs[i + 1])) if i < 4 else None
        head("= 7", 1500, 400, 200, TEAL, "c", "i02:seven"); txt("minutes, not 15", 1500, 490, 56, TEAL, "semi", "c", P("i02:and not fifteen"))
        for i, (l, h, c, k) in enumerate((("before", 150, "i03:and not a hundred", "r"), ("after", 70, "i03:times six", "t"))): p = P(c, .9, io); txt(l, 300, 660 + 110 * i, 50, INK, "semi", "r", P(c)); bar(340, 612 + 110 * i, 1100 * h / 150 * p, 70, 1, k, P(c), 12); txt(f"{h} hours", 340 + 1100 * h / 150 * p + 24, 664 + 110 * i, 54, TONES[k][0], "semi", a=P(c))
        head("80 hours a month", 960, 980, 120, TEAL, "c", "i03:so you win")
    if o < 1:
        u = P("i05", .7, io); b = 1 - P("i07:those eighty-0.4", .35)
        with grp(a=(1 - o) * b):
            for s, x, c, k in (("80 h", 330, "i04:eighty times", INK), ("×", 560, "i04:eighty times", SOFT), ("$30", 760, "i04:thirty dollars", INK), ("=", 980, "i04:is two thousand", SOFT), ("$2,400", 1330, "i04:is two thousand", TEAL)): head(s, x, lerp(420, 330, u), 140, k, "c", c)
            txt("$ ?", 760, 420, 140, HAIR, "bold", "c", V("i04", "i04:thirty dollars")); txt("one hour costs", 760, 250, 56, SOFT, "semi", "c", V("i04", "i04:is two thousand")); head("− $90", 760, lerp(620, 500, u), 110, RED, "c", "i04:take away"); txt("for the tool", 330, lerp(606, 486, u), 50, SOFT, "semi", "c", P("i04:take away")); head("$2,310", 1330, lerp(660, 556, u), 176, TEAL, "c", "i04:two thousand three"); txt("every month", 1330, lerp(745, 636, u), 54, SOFT, "semi", "c", P("i04:two thousand three")); q = P("i05"); txt("setting it up: $750, once", 620, 790, 62, INK, "semi", "c", q); guess("i05", 1330, 775, "paid back after?"); days(300, 860, 120, 110, 10, 10 * P("i06", 1.0), P("i06"), 12, "t"); head("10 days", 1330, 810, 120, TEAL, "c", "i06")
    if o < 1 and G.t > at("i07:those eighty") - .4:
        g = 1 - P("i08-0.3", .35)
        with grp(a=g * P("i07:those eighty-0.2", .3)): person("nina", 420, 520, 340, P("i07:those eighty-0.1"), "glad", .5); head("80 hours", 1180, 350, 130, TEAL, "c", "i07:those eighty"); txt("only worth money if she uses them", 1180, 450, 54, INK, "semi", "c", P("i07:only worth")); disc("phone", 860, 700, 100, P("i07:she could"), "a"); txt("call the customers", 1000, 690, 62, INK, "semi", a=P("i07:she could")); txt("who haven't paid", 1000, 768, 62, AMBER, "semi", a=P("i07:who haven't"))
        if g < 1: a = P("i08+0.05", .4); card(460, 190, 1000, 620, "w", a, 10, hard=GOLDD); G.c.drawRoundRect(rect(460, 190, 1000, 620), 10, 10, stroke(GOLDD, 26, a)); txt("before", 960, 320, 62, SOFT, "semi", "c", a); head("15 minutes", 960, 490, 150, TEAL, "c", "i08:fifteen"); head("9 days", 960, 680, 150, RED, "c", "i08:and nine"); hand("no before, no proof", 960, 950, 90, RED, "c", P("i08:without it", .9))
def s_back():
    o = 1 - P("j05-0.3", .35); nw = P("j03:you forgot", .6)
    with grp(a=o):
        card(620, 200, 1170, 560, "w", P("j01"), 16, hard=DEEP)
        for i in range(6): x, y = 680 + 270 * (i % 4), 260 + 220 * (i // 4); G.c.drawRoundRect(rect(x, y, 200, 140), 16, 16, stroke(DEEP, 5, P(at("j01") + .1 * i))); ic(STEPS[i][1], x + 100, y + 70, 70, P(at("j01") + .1 * i), DEEP); arrow(x - 64, y + 70, x - 8, y + 70, P(at("j01") + .1 * i), DEEP, 6) if i % 4 else None
        x, y = 680 + 270 * 2, 480; G.c.drawRoundRect(rect(x, y, 470, 140), 16, 16, stroke(RED, 7, nw, (18, 12))); ic("globe", x + 74, y + 70, 74, nw, RED); txt("foreign money", x + 130, y + 64, 40, RED, "semi", a=nw); txt("on Fridays", x + 130, y + 112, 38, RED, "semi", a=P("j03:i do those")); arrow(x - 64, y + 70, x - 8, y + 70, nw, RED, 6)
        person("nina", 340, 440, 340, P("j01:take the map"), "glad" if G.t > at("j03") else "calm", .5); 
        for s, c, ok, yy, en in (("Is it right?", "j02:is it right", False, 870, "j03"), ("What's wrong with it?", "j01:what's wrong", True, 870 if 0 else 870, None)): pass
        p1 = P("j01:what's wrong"); txt("“What's wrong with it?”", 620, 880, 66, TEAL, "semi", a=p1); mark(1480, 860, True, P("j02:ask what's"), 40); p2 = V("j02:is it right", "j04"); txt("“Is it right?”", 620, 980, 66, SOFT, "semi", a=p2); mark(1480, 958, False, p2, 40); txt("they'll just say yes", 1100, 978, 44, SOFT, "semi", a=V("j02:they'll just", "j04")) if 0 else None; ic("pencil", 690, 960, 84, P("j04:with a pencil"), AMBER); txt("cheap to fix now", 760, 980, 60, AMBER, "semi", a=P("j04:and it's much"))
    if o < 1:
        a = P("j05+0.05", .4); old = P("j05:because in a year", 1.2); card(430, 190, 1060, 620, mix(WHITE, 0xFFF3E6C8, old) if 0 else "w", a, 16, hard=mix(DEEP, AMBER, old)); G.c.drawRoundRect(rect(430, 190, 1060, 620), 16, 16, fill(0xFFF0DFB8, .55 * old * a)); [G.c.drawRoundRect(rect(500 + 240 * (i % 4), 250 + 190 * (i // 4), 190, 120), 14, 14, stroke(mix(DEEP, SOFT, old), 5, a * (1 - .72 * old * (i % 2)))) or ic((STEPS + [("", "globe", "")])[i][1], 595 + 240 * (i % 4), 310 + 190 * (i // 4), 60, a, mix(DEEP, SOFT, old), fade=1 - .72 * old * (i % 2)) for i in range(7)]; hand("1 December, Nina", 1440, 760, 76, INDIGO, "r", P("j05:then put a date", .9)); hand("an old map is worse than none", 960, 960, 92, RED, "c", P("j05:and an old map", 1.0))
def s_quiz(): quiz([("k02", 1, ["2 minutes. But one in ten takes", "30 more. What's the average?"], "k03", "5 minutes", ["One in ten, times 30, is 3.", "Plus the 2."], True), ("k04", 2, ["“Everything takes too long.”", "Touch time, or cycle time?"], "k05", "Cycle time", ["They don't feel your work.", ("k05:they feel", "They feel the waiting.")], True)], "Two questions")
def s_inter(): interview("How would you map a process?", [("l02", [("One process, ", TEAL, "semi"), ("with a clear start and a clear end.", INK, "sans")]), ("l02:i sit with", [("The last real case, ", TEAL, "semi"), ("with the people who do it.", INK, "sans")]), ("l02:for every step", [("Each step: ", TEAL, "semi"), ("who, where, how long, what goes wrong.", INK, "sans")]), ("l03", [("Add up the work, ", TEAL, "semi"), ("and add up the waiting.", INK, "sans")]), ("l03:i take out", [("Remove, simplify, ", TEAL, "semi"), ("and only then automate.", INK, "sans")]), ("l03:and i show", [("Show them the map ", TEAL, "semi"), ("before I change anything.", INK, "sans")])], tail=("l04:the nine days", "+ minus six minutes"))
def s_try():
    o = 1 - P("m03-0.3", .35)
    with grp(a=o):
        u = P("m02", .7, io)
        with grp(a=1 - u): [disc(n, 560 + 800 * i, 450, 150, P(c), "ti"[i]) or txt(t, 560 + 800 * i, 700, 60, INK, "semi", "c", P(c)) for i, (n, t, c) in enumerate((("train-front", "money back for a ticket", "m01:how you get"), ("laptop", "a laptop for a new person", "m01:how a new")))]
        for i in range(5): x = 170 + 340 * i; p = P(at("m02:draw the boxes") + .15 * i); G.c.drawRoundRect(rect(x, 400, 220, 170), 20, 20, fill(WHITE, p)); G.c.drawRoundRect(rect(x, 400, 220, 170), 20, 20, stroke(DEEP, 6, p)); hand(["2", "5", "1", "8", "3"][i], x + 110, 515, 100, TEAL, "c", P(at("m02:write a number") + .12 * i, .5)); q = P(at("m02:look at the gaps") + .12 * i); (arrow(x - 112, 485, x - 10, 485, p, SOFT, 6), loop(x - 60, 485, 62, 74, q, RED, 8), hand("?", x - 60, 360, 90, RED, "c", q)) if i else None
        log("t", 170, 400, 1580, 170, P("m02:draw the boxes")); hand("the last real one", 960, 260, 84, INDIGO, "c", V("m02:ask them for", "m03", .9)); txt("the gaps in between", 960, 740, 76, RED, "semi", "c", P("m02:look at the gaps"))
    if o < 1:
        f = clamp((G.t - at("m03:on the back")) / .7); a = P("m03+0.05", .4); sc = abs(math.cos(math.pi * io(f))); bk = io(f) > .5; z = P("m04", .7, io)
        with grp(lerp(960, 560, z), 540): G.c.save(); cx = lerp(960, 560, z); G.c.translate(cx, 0); G.c.scale(max(sc, .02), 1); G.c.translate(-cx, 0); invoice(cx - 250, 200, 500, a, paid=P("m04", .6)) if bk else (card(cx - 250, 200, 500, 650, "w", a, 14, hard=mix(DEEP, PAPER, .5)), [G.c.drawRoundRect(rect(cx - 190 + 210 * (i % 2), 270 + 190 * (i // 2), 160, 120), 14, 14, stroke(DEEP, 5, a)) or ic(STEPS[i][1], cx - 110 + 210 * (i % 2), 330 + 190 * (i // 2), 60, a, DEEP) for i in range(6)]); G.c.restore()
        log("t", lerp(960, 560, z) - 250, 200, 500, 650, a); head("3 days", 1290, 560, 220, TEAL, "c", "m04:it took")
SCENES = [("a01", s_open, "r"), ("a03", s_tool, "r"), ("a06", s_sheet, "r"), ("b01", s_team, "d"), ("b04", s_ask, "r"), ("c01", s_walk, "r"), ("e01", s_touch, "r"), ("e04", s_gap, "d"), ("f01", s_lanes, "r"), ("g01", s_answers, "r"), ("g04", s_change, "d"), ("h01", s_thumb, "r"), ("i01", s_money, "r"), ("j01", s_back, "r"), ("k01", s_quiz, "d"), ("l01", s_inter, "r"), ("m01", s_try, "r")]
