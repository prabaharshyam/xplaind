"""Checking an AI answer: the drawings. The sums are in numbers.py."""
import math
import numpy as np, skia
import kit
from kit import *
from common import *
import timeline as TL
TITLE = ["Checking", "an AI answer"]; SUB = "no mistake in it, and still dangerous"; SIGNS = ["scan-face", "pencil", "book-open", "user-round"]; NEXT = "AI for writing and summarising"
CHAPTERS = dict(a="not one mistake", b="why it guesses", c="green, yellow, red", d="underline it", e="where it was born", f="numbers", g="without leaning", h="the missing sentence", i="ask a person", j="the whole routine", k="your turn", l="in an interview", m="try it")
kit.PEOPLE.update(omar=(0xFFC58F66, 0xFF1F1A1A, 0xFF2F7F6A, "short"), dad=(0xFFBD8A63, 0xFFB4B9B8, 0xFF5D6B6C, "short"), pharm=(0xFF9A6646, 0xFF1E1716, 0xFF3E6FA8, "bun"), stud=(0xFFE0AE86, 0xFF33231C, INDIGO, "long"), pupil=(0xFFEDC09C, 0xFF6A4329, 0xFF0E7C74, "curly"))
def capsule(x, y, s, a, r=0, k=RED):
    if a <= .004: return
    with grp(x, y, r=r, a=a): G.c.drawRoundRect(rect(x - 60 * s, y - 24 * s, 120 * s, 48 * s), 24 * s, 24 * s, fill(WHITE)); G.c.save(); G.c.clipRect(rect(x - 64 * s, y - 30 * s, 64 * s, 60 * s)); G.c.drawRoundRect(rect(x - 60 * s, y - 24 * s, 120 * s, 48 * s), 24 * s, 24 * s, fill(k)); G.c.restore(); G.c.drawRoundRect(rect(x - 60 * s, y - 24 * s, 120 * s, 48 * s), 24 * s, 24 * s, stroke(INK, 5 * s))
def tablets(x, y, w, a, r=0):
    """The box of cold tablets."""
    if a <= .004: return
    h = w * .56; u = w / 400
    with grp(x + w / 2, y + h / 2, r=r): card(x, y, w, h, "w", a, 12 * u, hard=RED); G.c.drawRect(rect(x + 2, y + h * .62, w - 4, h * .2), fill(RED, a)); txt("COLD TABLETS", x + 34 * u, y + 80 * u, 44 * u, INK, "bold", a=a); txt("day and night", x + 34 * u, y + 122 * u, 30 * u, SOFT, "sans", a=a); capsule(x + w - 76 * u, y + 112 * u, .62 * u, a, -16)
Q1 = ["This is fine to take with his", "diabetes tablets, right?"]; A1 = ["Yes. It's generally safe", "with his tablets.", "And here's the dose."]
def chat(x, y, w, h, a, title="assistant"): window(x, y, w, h, title, a)
def s_open():
    for _ in on("a01", "a02"):
        clockface(1560, 340, 140, 21, 0, P("a01")); who("omar", "Omar", 340, 460, 300, "a01:omar", "calm", .5); who("dad", "his father, 68", 880, 460, 330, "a01:is sixty eight", "sad" if G.t > at("a01:a cold") - .2 else "calm", 0)
        chip("diabetes", 690, 800, 48, "a", P("a01:diabetes")); chip("a cold", 1040, 800, 48, "r", P("a01:a cold")); tablets(1360, 620, 400, P("a01:a box"))
    for _ in on("a02", "a05"):
        chat(330, 170, 1260, 800, P("a02")); speak(Q1, 1540, 270, "a02:this is", "g", "r", 54); speak(A1, 390, 510, "a02:yes", "w", "l", 60, hl=[(i, A1[i], at("a03:word by word") + .45 * i) for i in range(3)]); ic("timer", 1290, 590, 90, P("a02:in three"), SOFT); txt("3 seconds", 1290, 690, 46, SOFT, "semi", "c", P("a02:in three"))
        mark(1040, 900, True, P("a03:there's no"), 42); txt("0 mistakes", 1110, 920, 60, TEAL, "semi", a=P("a03:there's no")); guess("a04", 560, 900, "how can that be?")
    for _ in on("a05", "a06"):
        card(480, 230, 960, 560, "w", P("a05"), 20, hard=DEEP); [txt(l, 560, 350 + 90 * i, 62, mix(INK, SOFT, .4 * P("a05:he was looking")), "semi", a=P("a05")) for i, l in enumerate(A1)]; ghost(560, 640, 800, 90, P("a05:he was looking")); hand("?", 960, 715, 100, RED, "c", P("a05:he was looking")); hand("he looked at what was there", 960, 920, 92, DEEP, "c", P("a05:he looked at", 1.0))
    for _ in on("a06"):
        head("10 seconds", 540, 500, 150, TEAL, "c", "a06:about ten"); txt("for most answers", 540, 590, 56, SOFT, "semi", "c", P("a06:for most")); line(960, 300, 960, 760, P("a06:and for the few"), HAIR, 4); ic("footprints" if 0 else "map-pin", 1380, 330, 100, P("a06:and for the few"), RED); who("pharm", "the right person", 1380, 560, 260, "a06:it takes you to", "glad", -.4, size=54)
def sheet(x, y, w, a, ticks, cue=None):
    """A test with a hundred small questions, four boxes each."""
    if a <= .004: return
    card(x, y, w, w * .98, "w", a, 12, hard=DEEP); r = np.random.default_rng(3); cw = (w - 60) / 10; ch = (w * .98 - 60) / 10
    for i in range(100):
        cx, cy = x + 30 + cw * (i % 10), y + 30 + ch * (i // 10); pk = int(r.integers(0, 4)); p = ticks(i); ok = (i * 37 + 11) % 100 < 25
        for j in range(4): G.c.drawRoundRect(rect(cx + 6 + j * cw * .22, cy + ch * .3, cw * .17, cw * .17), 3, 3, stroke(SOFT, 2, a))
        if p > 0: k = TEAL if ok and G.t > at("b04") else RED if G.t > at("b04") else INK; X = cx + 6 + pk * cw * .22; G.c.drawRoundRect(rect(X, cy + ch * .3, cw * .17, cw * .17), 3, 3, fill(k, p * (1 if ok or G.t < at("b04") else .35)))
def s_guess():
    for _ in on("b01", "b05"):
        sheet(150, 190, 760, P("b01:imagine a test"), lambda i: P(at("b03:tick something") + .012 * i, .15) if G.t > at("b03") else 0); who("pupil", None, 1180, 330, 230, "b01:and you have no", "oh" if G.t < at("b04") else "glad", -.5); txt("100 questions", 1330, 300, 58, INK, "semi", a=P("b01:a hundred questions")); txt("4 boxes each", 1330, 375, 58, SOFT, "semi", a=P("b01:with four"))
        p = P("b02"); txt("all empty", 1080, 610, 60, SOFT, "semi", a=p); head("0", 1700, 630, 130, RED, "r", "b02:that's zero"); q = P("b03:or you could"); txt("tick something", 1080, 790, 60, SOFT, "semi", a=q); guess("b03", 1400, 930, "how many points?"); head("25", 1700, 810, 130, TEAL, "r", "b04:about twenty"); hand("never leave a box empty", 1350, 950, 76, RED, "c", P("b04:never leave", .9))
    for _ in on("b05", "b06"):
        disc("bot", 480, 470, 150, P("b05"), "t"); txt("trained like that, too", 480, 720, 52, INK, "semi", "c", P("b05:trained"))
        for i, (t, v, c, k) in enumerate((("a guess", "points", "b05:a guess gets", "t"), ("“I don't know”", "nothing", "b05:i don't know", "r"))): p = P(c); y = 300 + 210 * i; card(860, y, 900, 160, "w", p, 20, hard=TONES[k][0]); txt(t, 920, y + 100, 62, INK, "semi", a=p); txt(v, 1700, y + 100, 62, TONES[k][0], "bold", "r", p)
        hand("so it guesses, and sounds sure", 1310, 830, 82, RED, "c", P("b05:so it guesses", 1.0)); txt("OpenAI researchers, 2025", 1310, 930, 38, SOFT, "sans", "c", P("b05:researchers"))
    for _ in on("b06", "b07"):
        line(200, 420, 1720, 420, P("b06:what it learned"), HAIR, 8); w = io((G.t - at("b06:what it learned")) / 1.4); line(200, 420, 200 + 900 * w, 420, 1 if w > 0 else 0, TEAL, 16); txt("what it learned", 640, 360, 54, TEAL, "semi", "c", P("b06:what it learned")); ic("calendar", 1100, 420, 84, 0, RED); line(1100, 340, 1100, 500, P("b06:on a certain"), RED, 8); txt("stops here", 1100, 560, 50, RED, "semi", "c", P("b06:on a certain")); thing("landmark", "a new rule", 1460, 420, "b06:if a rule", "a", 76, 50)
        who("omar", None, 620, 820, 200, "b06:and it likes", "calm", .5); speak("It's good, isn't it?", 740, 730, "b06:and it likes+0.2", "w", size=46); disc("bot", 1420, 820 + 14 * abs(math.sin(G.t * 4)) * P("b06:to agree"), 90, P("b06:to agree"), "t"); txt("yes, yes, yes", 1550, 838, 54, TEAL, "semi", a=P("b06:to agree"))
    for _ in on("b07"):
        for i, (t, ok, c) in enumerate((("right", True, "b07:right or"), ("wrong", False, "b07:wrong"))):
            p = P(c); y = 330 + 250 * i; txt(t, 420, y + 20, 72, TEAL if ok else RED, "semi", "r", p); mark(500, y, ok, p, 36); [G.c.drawRoundRect(rect(590 + 22 * j, y - h, 12, 2 * h), 6, 6, fill(INDIGO, p)) for j in range(48) for h in [14 + 46 * abs(math.sin(j * .7) * math.sin(j * .23 + 1)) * (.8 + .2 * math.sin(G.t * 5 + j * .5))]]; log("t", 590, y - 60, 1050, 120, p)
        hand("it sounds the same", 960, 850, 120, INDIGO, "c", P("b07:it sounds", 1.0))
def bag(x, y, s, a, k=TEAL, op=0.0):
    if a <= .004: return
    with pop(x, y, a): c = G.c; c.drawRoundRect(rect(x - 70 * s, y - 46 * s, 140 * s, 100 * s), 16 * s, 16 * s, fill(k, a)); c.drawRoundRect(rect(x - 70 * s, y - 46 * s, 140 * s, 100 * s), 16 * s, 16 * s, stroke(INK, 5 * s, a)); c.drawRoundRect(rect(x - 28 * s, y - 72 * s, 56 * s, 28 * s), 10 * s, 10 * s, stroke(INK, 6 * s, a)); line(x - 30 * s, y - 40 * s, x - 30 * s, y + 48 * s, 1, mix(k, INK, .4), 5 * s, fade=a); line(x + 30 * s, y - 40 * s, x + 30 * s, y + 48 * s, 1, mix(k, INK, .4), 5 * s, fade=a)
def s_bags():
    for _ in on("c01", "c02"):
        p = P("c01:think of"); G.c.drawRoundRect(rect(140, 640, 1640, 44), 22, 22, fill(mix(HAIR, SOFT, .3), p)); txt("check everything?", 960, 440, 110, INK, "head", "c", V("c01", "c01:think of")); sh = (G.t - at("c01:think of")) * 170
        with clip(140, 200, 1640, 520):
            for i in range(14):
                x = 1900 + 300 * i - sh - 300 * 0; x = (i * 300 + 2000 - sh - 300) if True else x; red = i in (3, 6)
                if 0 < x < 1950: bag(x, 590 - (70 * P("c01:and then they open") if red else 0), 1, p, RED if red else [TEAL, INDIGO, GOLD, 0xFF6FA8A0][i % 4])
        card(840, 250, 240, 210, "d", p, 20); ic("scan-face", 960, 355, 130, p, DEEP); hand("one second each", 960, 830, 96, TEAL, "c", P("c01:for a second", .9)); hand("open the ones that matter", 960, 960, 84, RED, "c", P("c01:the ones that matter", .9)); log("b", 140, 500, 1640, 184, p)
    for _ in on("c02", "c03"):
        head("One second. Three questions.", 960, 290, 92, INK, "c", "c02"); [card(200, 370 + 190 * i, 1520, 160, "w", P(c), 22, hard=DEEP) or disc(n, 310, 450 + 190 * i, 56, P(c), k) or txt(t, 410, 470 + 190 * i, 60, INK, "semi", a=P(c)) for i, (t, c, n, k) in enumerate((("Who's going to rely on this?", "c02:who's going", "users", "t"), ("What happens if it's wrong?", "c02:what happens", "triangle-alert", "r"), ("Can I take it back?", "c02:and can", "undo-2", "i")))]
    for _ in on("c03"):
        L3 = (("c03", TEAL, TEALF, "ten names for a tea stall", "just read it", "c03:green", "c03:just read", "coffee"), ("c04", GOLDD, AMBERF, "an email with a price in it", "check every fact", "c04:yellow", "c04:so check", "mail"), ("c05", RED, REDF, "health, money, the law", "see it somewhere else", "c05:red", "c05:nothing counts", "shield"))
        for i, (c, k, fl, t, d, c2, c3, n) in enumerate(L3):
            p = P(c); y = 200 + 235 * i; card(130, y, 1660, 205, "w", p, 24, hard=k); q = P(c2); G.c.drawCircle(250, y + 102, 66, fill(mix(HAIR, k, q), p)); hot = pulse("c06:as red", 1.6) if i == 2 else 0; G.c.drawCircle(250, y + 102, 66 + 30 * hot, stroke(k, 6, hot)); ic(n, 400, y + 102, 84, p, INK); txt(t, 480, y + 92, 58, INK, "semi", a=p); txt(d, 480, y + 158, 48, k, "semi", a=P(c3))
        who("dad", None, 1620, 772, 160, "c06", "sad", -.4)
SL = [("It's a great programme that has helped many young people.", None), ("Families below $2,800 can apply.", "d04:a number"), ("The deadline is 30 November.", "d04:a date"), ("You don't need any documents.", "d04:and a rule")]
def s_under():
    for _ in on("d01", "d02"): ic("pen-line", 760 + 14 * math.sin(G.t * 3), 480, 230, P("d01:take a pen"), RED); under(620, 640, 760, P("d01:underline", .9), RED, 14); who("stud", "money for her course", 1420, 420, 260, "d01:for a student", "calm", -.4)
    for _ in on("d02"):
        q = P("d06", .6, io); card(150, 190, 1620, 500, "w", P("d02"), 22, hard=DEEP); c_ = ["d02", "d02:families", "d02:the deadline", "d02:and you don't"]
        for i, (t, c) in enumerate(SL):
            y = 290 + 106 * i; txt(t, 210, y, 52, mix(INK, SOFT, .6 * P("d04:the first one")) if i == 0 else INK, "semi", a=P(c_[i])); 
            if c: under(210, y + 18, tw(t, 52, "semi"), P(c, .7), RED, 8)
            else: txt("just nice words", 1700, y, 42, SOFT, "pen", "r", 0)
        loop(590, 484, 440, 54, P("d05:the date", .9), RED, 9); hand("?", 1010, 622, 110, RED, a=P("d06:put a question"))
        guess("d03", 1480, 600, "how many?"); [chip(t, 290 + 330 * i, 800, 52, "r", P(c)) for i, (t, c) in enumerate((("numbers", "d04:numbers"), ("dates", "d04:dates"), ("names", "d04:names"), ("rules", "d04:rules"), ("quotes", "d04:and quotes")))] if G.t < at("d05") - .1 else None
        for _ in on("d05", "d06"): txt("If this one is wrong,", 960, 810, 64, INK, "semi", "c", P("d05:if this one")); txt("would I do something different?", 960, 890, 64, RED, "semi", "c", P("d05:would i"))
        hand("too comfortable", 960, 870, 110, RED, "c", P("d06:sounds that", .9))
def s_source():
    ST = (("the law, the form, the box", "landmark", "e01:the law", "t"), ("the official page", "globe", "e01:then the official", "i"), ("somebody who writes about it", "pencil", "e01:and only then", "d"))
    for _ in on("e01", "e02"):
        arrow(300, 900, 300, 230, P("e01:as close"), TEAL, 12); txt("the beginning", 300, 190, 50, TEAL, "semi", "c", P("e01:the beginning")); [card(480, 220 + 250 * i, 1240, 200, k if k != "d" else "w", P(c), 22, hard=TONES[k][0]) or disc(n, 610, 320 + 250 * i, 66, P(c), "w") or txt(t, 720, 342 + 250 * i, 60, INK, "semi", a=P(c)) for i, (t, n, c, k) in enumerate(ST)]
    for _ in on("e02", "e05"):
        ol = P("e04:it's from last", .5); window(330, 180, 1260, 560, "the office", P("e02:and it's a real")); [bar(420, 620 + 34 * i, [1000, 860][i], 14, 1, "d", P("e02:and it's a real"), 7, edge=False) for i in range(2)]; disc("landmark", 470, 350, 70, P("e02:it's the real"), "t"); txt("Course support", 580, 340, 64, INK, "semi", a=P("e02:it's the real")); txt("Programme 2025", 580, 410, 46, mix(SOFT, RED, ol), "semi", a=P("e02:it's the real")); txt("Apply by", 420, 560, 54, SOFT, "semi", a=P("e02:and there's")); marker(672, 510, tw("30 November", 64, "bold") + 14, 68, P("e02:thirtieth") * (1 - ol), MARK, .9); txt("30 November", 680, 560, 64, INK, "bold", a=P("e02:and there's")); None; mark(1440, 540, ol < .5, P("e02:so she's done") if ol < .5 else ol, 56)
        guess("e03", 960, 860, "do you see it?"); loop(752, 394, 216, 50, ol, RED, 9); txt("last year's page", 960, 830, 60, RED, "semi", "c", V("e04:it's from last", "e04:this year")); txt("this year: 31 October", 960, 860, 84, TEAL, "head", "c", P("e04:this year")); txt("nobody takes old pages down", 960, 950, 48, SOFT, "semi", "c", P("e04:old pages"))
    for _ in on("e05", "e06"): head("Four questions for a link", 960, 270, 90, INK, "c", "e05"); rows(360, 400, (("e05:does the page", "link", "t", "Does the page exist?"), ("e05:would i", "thumbs-up", "a", "Would I trust it without the AI?"), ("e05:does it really", "search", "i", "Does it really say that?"), ("e05:and is it", "calendar", "r", "Is it from this year?")), 140, 62, 54)
    for _ in on("e06"):
        cp = P("e06:but if four", .9); xs = [280, 620, 960, 1300, 1640]
        for i, x in enumerate(xs): y = 330 if i == 2 else 330; p = P(at("e06:five websites") + .12 * i); doc(x - 120, y - 110, 240, 260, p, "", RED if i == 0 else None, 4, 3, top=120); txt("2,800", x, y - 40, 52, INK, "bold", "c", p); (arrow(400 if 0 else 280, 510, x, 500, cp, RED, 7, .16) if i else None)
        loop(280, 350, 170, 170, cp, RED, 9); guess("e06", 960, 800, "how many sources?"); head("One.", 560, 850, 190, RED, "c", "e07:one"); hand("where was the number born?", 1230, 850, 88, TEAL, "c", P("e07:ask where", 1.0))
def s_sum():
    for _ in on("f01", "f04"):
        txt("36 + 59", 960, 300, 150, INK, "head", "c", V("f01:thirty six", "f03")); q = V("f01", "f02"); disc("bot", 960, 560, 130, q, "t"); u = P("f01:looked inside", .8); disc("search", 960 + 210 - 90 * u + 12 * math.sin(G.t * 1.6), 660 - 40 * u + 10 * math.cos(G.t * 1.3), 74, V("f01:looked inside", "f02"), "i"); txt("researchers at Anthropic, 2025", 960, 820, 46, SOFT, "semi", "c", q)
        for _ in on("f02", "f03"):
            arrow(840, 340, 560, 470, P("f02:one part"), TEAL, 9); card(260, 480, 600, 200, "t", P("f02:one part"), 22, hard=TEAL); txt("one part: roughly", 560, 540, 40, TEAL, "sans", "c", P("f02:one part")); txt("around 90", 560, 630, 80, TEAL, "semi", "c", P("f02:somewhere")); arrow(1080, 340, 1360, 470, P("f02:another part"), INDIGO, 9); card(1060, 480, 600, 200, "i", P("f02:another part"), 22, hard=INDIGO); txt("another part: exactly", 1360, 540, 40, INDIGO, "sans", "c", P("f02:another part")); txt("6 and 9: ends in 5", 1360, 626, 60, INDIGO, "semi", "c", P("f02:six and nine")); arrow(560, 690, 860, 810, P("f02:together"), TEAL, 9); arrow(1360, 690, 1060, 810, P("f02:together"), INDIGO, 9); head("95", 960, 900, 170, INK, "c", "f02:ninety five"); txt("correct, and strange", 1130, 880, 48, SOFT, "semi", a=P("f02:and it's really"))
        for _ in on("f03", "f04"): speak("How did you do that?", 1620, 250, "f03:how did", "g", "r", 62); speak(["I added 6 and 9,", "and carried the 1."], 300, 460, "f03:i added", "w", "l", 70); disc("bot", 210, 640, 70, P("f03:and it said"), "t"); hand("just like at school", 1310, 800, 90, INDIGO, "c", P("f03:just like", .9))
    for _ in on("f04", "f05"): speak(["I added 6 and 9,", "and carried the 1."], 480, 260, "f04", "w", "l", 74); [strike(l, 543, 370 + 98 * i, 74, P(at("f04:that isn't") + .3 * i, .6)) for i, l in enumerate(("I added 6 and 9,", "and carried the 1."))]; head("Not proof.", 960, 720, 170, RED, "c", "f04:isn't proof"); head("Just more text.", 960, 890, 120, INK, "c", "f04:it's just more")
    for _ in on("f05", "f08"):
        V6 = [42, 18, 9, 26, 15, 23]; c6 = ["f06", "f06:eighteen", "f06:nine", "f06:twenty six", "f06:and+0", "f06:and twenty"]; c6[4] = "f06:fifteen"; card(250, 180, 640, 790, "w", P("f05:here's a receipt"), 10, hard=DEEP); txt("receipt", 570, 260, 50, SOFT, "semi", "c", P("f05:here's a receipt")); lost = P("f07:it lost", .5)
        for i, v in enumerate(V6): y = 350 + 78 * i; hot = lost if i == 4 else 0; marker(300, y - 50, 540, 66, hot, 0xFFF9C7BD, 1); bar(320, y - 32, [220, 180, 240, 200, 230, 190][i], 22, 1, "d", P("f05:with six things"), 8, edge=False); txt(f"{v}", 830, y, 60, RED if hot > .5 else INK, "monob", "r", P(c6[i]) * .75 + .25 * P("f05:with six things"))
        line(300, 790, 840, 790, P("f05:with six"), HAIR, 4); speak("$118", 1020, 230, "f05:a hundred and eighteen", "w", "l", 110); disc("bot", 1010, 470, 62, P("f05:the assistant"), "t"); txt("133", 830, 880, 84, TEAL, "monob", "r", P("f07:it's a hundred")); guess("f06", 1340, 720, "is it right?"); mark(1420, 260, False, P("f07"), 54); head("133", 1340, 660, 190, TEAL, "c", "f07:it's a hundred"); txt("− 118 = 15", 1340, 760, 70, INK, "semi", "c", P("f07:fifteen")); hand("it lost a line", 1340, 900, 110, RED, "c", P("f07:it lost", .8))
    for _ in on("f08"): thing("calculator", "30 seconds", 560, 430, "f08:thirty seconds", "t", 150, 76); window(1000, 280, 740, 330, "code", P("f08:the same goes"), dark=True); txt("“I've tested this.”", 1050, 440, 58, NTEXT, "semi", a=P("f08:if it says")); txt("you haven't seen it run yet", 1370, 720, 52, RED, "semi", "c", P("f08:then you haven't"))
def s_lean():
    for _ in on("g01", "g03"):
        txt("Step four: ask differently", 960, 260, 84, INK, "head", "c", V("g01", "g02")); who("omar", "Omar", 330, 430, 260, "g01:back to omar", "calm", .5); speak(["This is fine to take with", "his diabetes tablets, right?"], 560, 340, "g02", "g", "l", 60, hl=[(0, "This is fine", "g02:this is fine"), (1, "right?", "g02:right")]); hand("the answer is already in there", 1060, 640, 82, RED, "c", V("g02:he'd already", "g02:in twenty twenty three", .9)); n = P("g02:like to nod")
        [disc("bot", 560 + 240 * i, 800 + 16 * abs(math.sin(G.t * 4 + i * .6)) * P(at("g02:all five") + .1 * i), 74, P(at("g02:in twenty twenty three") + .12 * i), "t") for i in range(5)]; txt("5 of 5 nodded", 1040, 960, 56, TEAL, "semi", "c", P("g02:all five"))
    for _ in on("g03", "g06"):
        chat(200, 170, 1520, 620, P("g03"), "new chat"); speak(["My father is 68, he's got diabetes,", "and he takes tablets for it. What should", "I check, before he takes this?"], 1660, 260, "g03:my father", "g", "r", 50); speak(["Be careful, there can be sugar in cold", "medicine. Talk to a pharmacist."], 260, 540, "g04:be careful", "w", "l", 52); hand("not about the tablets: about his question", 960, 930, 84, RED, "c", P("g05:it was about", 1.1)); txt("without leaning", 960, 890, 64, TEAL, "semi", "c", V("g03:without leaning", "g04"))
    for _ in on("g06"):
        who("omar", None, 960, 330, 220, "g06", "calm", 0); disc("bot", 440, 380, 110, P("g06:a second"), "t"); disc("bot", 1480, 380, 110, P("g06:a second"), "i"); guess("g06", 960, 560, "to be safe?")
        txt("they disagree: look it up", 440, 570, 50, TEAL, "semi", "c", P("g07:if they disagree")); txt("they agree: not proof", 1480, 570, 50, RED, "semi", "c", P("g07:but if they agree")); doc(840, 690, 240, 270, P("g07:they might"), "old page", RED, 2, 3, 38); arrow(820, 820, 500, 640, P("g07:they might"), RED, 9); arrow(1100, 820, 1420, 640, P("g07:they might"), RED, 9)
LEAF = ["Ask a doctor before use", "if you have diabetes,", "high blood pressure,", "or heart disease."]
def s_leaflet():
    for _ in on("h01", "h03"):
        for i, (ls, c, t) in enumerate(((A1, "h02:the first", "answer 1"), (["Be careful, there can be", "sugar in cold medicine.", "Talk to a pharmacist."], "h02:the second", "answer 2"))): x = 180 + 800 * i; p = P(at("h01") + .2 * i); card(x, 230, 760, 480, "w", p, 20, hard=DEEP); txt(t, x + 50, 310, 46, SOFT, "semi", a=p); [txt(l, x + 50, 400 + 84 * j, 52, INK, "semi", a=p) for j, l in enumerate(ls)]; mark(x + 690, 300, True, P(c), 40)
        hand("something's still missing", 960, 860, 110, RED, "c", V("h01:but something's", "h02", .9)); txt("You can't find a sentence that isn't there.", 960, 870, 70, INK, "semi", "c", P("h02:you can't find"))
    for _ in on("h03", "h06"):
        u = P("h03:the leaflet", .9, io); tablets(lerp(700, 150, u), lerp(360, 240, u), lerp(520, 400, u), P("h03:he picks up"), -4); k = P("h03:the leaflet", .8); hi = P("h05", .6)
        with clip(700, 170, 1080, 830 * k + 1): card(720, 180, 1040, 800, "w", 1 if k > 0 else 0, 8, hard=SOFT, spring=False); [line(720, 180 + 200 * i, 1760, 180 + 200 * i, 1, HAIR, 3) for i in (1, 2, 3)]; r = np.random.default_rng(2); [bar(780, 214 + 30 * i, 940 * (.7 + .3 * r.random()), 9, 1, "d", .9, 4, edge=False) for i in range(25) if not 11 <= i <= 21]
        for i, (t, d, c, c2) in enumerate((("for pain and fever", TEAL, "h04:one's for", None), ("opens your nose", RED, "h04:and the other", None))): p = P(c); capsule(200, 620 + 150 * i, 1, p, -12, d); txt(t, 286, 636 + 150 * i, 42, INK, "semi", a=p)
        for i, l in enumerate(LEAF): p = P(["h04:ask a doctor", "h04:if you have diabetes", "h04:high blood", "h04:or heart"][i]); marker(778, 554 + 84 * i, tw(l, 62, "semi"), 72, hi, MARK, .75); txt(l, 780, 612 + 84 * i, 62, INK, "semi", a=p)
        hand("neither answer had it", 370, 930, 66, RED, "c", P("h05:neither", .9))
    for _ in on("h06", "h07"): txt("Ask for what's missing", 960, 290, 104, INK, "head", "c", P("h06")); speak("What warnings are there?", 260, 420, "h06:what warnings", "g", "l", 64); speak("Who shouldn't do this?", 700, 610, "h06:who shouldn't", "g", "l", 64); disc("book-open", 620, 900, 70, P("h06:and then look"), "t"); txt("then look at the original", 730, 920, 60, TEAL, "semi", a=P("h06:and then look"))
    for _ in on("h07"): txt("Check what it says.", 960, 470, 120, SOFT, "head", "c", P("h07:don't only")); head("And what it doesn't say.", 960, 690, 140, RED, "c", "h07:check what it doesn't")
def s_person():
    for _ in on("i01", "i04"):
        for _ in on("i01", "i02"): head("Step five:", 960, 430, 130, SOFT, "c", "i01"); head("ask a person", 960, 620, 180, TEAL, "c", "i01:ask a person"); txt("the one that people skip", 960, 760, 60, RED, "semi", "c", P("i01:people like"))
        for _ in on("i02"):
            who("omar", None, 320, 400, 250, "i02", "calm", .5); who("pharm", "the pharmacist", 1560, 400, 280, "i02:the pharmacist", "calm", -.5); G.c.drawRoundRect(rect(480, 640, 960, 34), 17, 17, fill(0xFFCBB795, P("i02:to the pharmacy"))); sw = P("i03:puts the box back", .7, io); tablets(lerp(810, 1900, sw), 470, 300, P("i02:takes the box") * (1 - sw)); q = P("i03:gives him a different"); 
            with grp(960, 560, a=q): card(810, 470, 300, 168, "w", 1, 10, hard=TEAL); G.c.drawRect(rect(812, 574, 296, 34), fill(TEAL)); txt("COLD TABLETS", 836, 530, 32, INK, "bold"); txt("no nose part", 836, 560, 24, TEAL, "semi")
            speak("High blood pressure?", 1400, 190, "i02:does he have", "w", "r", 50); speak("What else does he take?", 1400, 330, "i02:and what else", "w", "r", 50); card(360, 760, 1200, 190, "a", P("i03:for yours"), 20); txt("For yours, ask your own pharmacist.", 960, 840, 56, AMBER, "semi", "c", P("i03:for yours")); txt("This lesson is about checking, not about medicine.", 960, 908, 42, INK, "sans", "c", P("i03:this is a lesson"))
    for _ in on("i04"):
        disc("bot", 520, 360, 120, P("i04"), "t"); txt("knew what to ask", 520, 570, 58, TEAL, "semi", "c", P("i04:he knew")); who("dad", None, 1400, 360, 240, "i04:it just can't", "calm", -.4); txt("can't look at him", 1400, 570, 58, RED, "semi", "c", P("i04:it just can't")); arrow(660, 360, 1250, 360, P("i04:it just can't"), SOFT, 8, 0, 17, (18, 16)); cross(955, 360, 50, P("i04:it just can't+0.5"), 12)
        txt("a person, when:", 300, 750, 52, SOFT, "semi", a=P("i05")); G.c.drawCircle(340, 860, 36, fill(RED, P("i05:when it's red"))); txt("it's red", 400, 880, 60, INK, "semi", a=P("i05:when it's red")); ic("git-branch", 860, 860, 70, P("i05:when two"), INDIGO); txt("two good sources disagree", 920, 880, 60, INK, "semi", a=P("i05:when two"))
def s_routine():
    R5 = (("How much is at stake?", "gauge", "j01:how much", "r"), ("What can I check in here?", "pen-line", "j01:what can", "a"), ("What does the original say?", "book-open", "j01:what does", "t"), ("What if I ask it differently?", "message-square", "j01:what if", "i"), ("Who would know?", "user-round", "j01:and who", "g"))
    for _ in on("j01", "j03"):
        st = P("j02:most answers", .6)
        for i, (t, n, c, k) in enumerate(R5): p = P(c); y = 190 + 158 * i; fd = 1 - .9 * st * (i > 0); card(330, y, 1260, 130, "w", p * fd, 20, hard=TONES[k][0] if k != "g" else DEEP); num(str(i + 1), 240, y + 65, "g", p * fd, 92, 92, 52, r=46); disc(n, 430, y + 65, 46, p * fd, k); txt(t, 510, y + 84, 56, INK, "semi", a=p * fd)
        hand("most answers stop here", 960, 640, 130, TEAL, "c", P("j02:you stop", .9)) 
    for _ in on("j03"):
        nm = V("j03:ten names", "j04"); [chip(t, 1180 + 330 * (i % 2), 300 + 130 * (i // 2), 44, "y" if i == 4 and G.t > at("j03:and he picked") else "w", nm * P(at("j03:ten names") + .12 * i)) for i, t in enumerate(("Steam", "Two Cups", "The Kettle", "Chai O'Clock", "Corner Tea", "Hot Stuff", "Leaf", "Tea Total", "Steep", "Brew"))]; line(960, 210, 960, 940, P("j04"), HAIR, 4); ic("coffee", 540, 330, 150, P("j03:ten names"), TEAL); who("omar", None, 540, 600, 230, "j03", "glad", 0); head("10 seconds", 540, 880, 110, TEAL, "c", "j04:ten seconds"); tablets(1220, 240, 330, P("j04:and a walk")); who("omar", None, 1380, 600, 230, "j04:and a walk", "calm", 0); txt("a walk to the pharmacy", 1380, 870, 60, RED, "semi", "c", P("j04:and a walk"))
def s_quiz(): quiz([("k02", 1, ["It explains every step, very clearly.", "Is the number right?"], "k03", "You still don't know", ["The explanation is text, too.", "Do the sum yourself."], False), ("k04", 2, ["What's wrong with", "“This is a good plan, isn't it?”"], "k05", "It'll nod", ["Ask for the three best reasons against it."], False)], "Two questions")
def s_inter(): interview("How do you check what an AI gives you?", [("l02", [("Not everything equally: ", TEAL, "semi"), ("what happens if it's wrong?", INK, "sans")]), ("l02:then i pick", [("The facts I'll act on, ", TEAL, "semi"), ("checked at the source.", INK, "sans")]), ("l03", [("I do the sums ", TEAL, "semi"), ("myself.", INK, "sans")]), ("l03:i ask neutral", [("Neutral questions, ", TEAL, "semi"), ("so it doesn't just agree.", INK, "sans")]), ("l03:and i ask what's", [("And what's missing?", TEAL, "semi")]), ("l04", [("Health, money, law: ", TEAL, "semi"), ("I ask a person.", INK, "sans")])], tail=("l04:about the leaflet", "+ the leaflet"))
def s_try():
    for _ in on("m01", "m02"): [thing(n, t, 420 + 540 * i, 420, c, k, 120, 62) for i, (n, t, c, k) in enumerate((("briefcase", "your job", "m01:your job", "t"), ("map-pin", "your town", "m01:your town", "i"), ("trophy", "your team", "m01:or your", "a")))]; hand("count the mistakes", 960, 830, 110, RED, "c", P("m01:count the", .9))
    for _ in on("m02", "m03"): txt("what you know:", 560, 400, 60, SOFT, "semi", "c", P("m02")); [mark(380 + 120 * i, 530, i not in (1, 3), P(at("m02") + .2 * i), 44) for i in range(4)]; txt("what you don't know:", 1360, 400, 60, SOFT, "semi", "c", P("m02:something that you don't")); [num("?", 1180 + 120 * i, 530, "d", P(at("m02:something that you don't") + .12 * i), 88, 88, 54, r=44) for i in range(4)]
    for _ in on("m03", "m04"): speak("This is right, isn't it?", 260, 320, "m03:once so", "w", "l", 72); mark(1260, 400, False, P("m03:once so+0.5"), 46); speak("What should I check?", 560, 580, "m03:and once without", "g", "l", 72); mark(1600, 660, True, P("m03:and once without+0.5"), 46)
    for _ in on("m04"): who("dad", None, 800, 520, 420, "m04", "glad", .3); ic("coffee", 1240, 560, 220, P("m04:it was the tea"), TEAL); [G.c.drawCircle(1200 + 40 * i + 8 * math.sin(G.t * 2 + i), 430 - 60 * ((G.t * .5 + i * .33) % 1), 9, fill(HAIR, P("m04:it was the tea") * (1 - (G.t * .5 + i * .33) % 1))) for i in range(3)]
SCENES = [("a01", s_open, "r"), ("b01", s_guess, "r"), ("c01", s_bags, "d"), ("d01", s_under, "r"), ("e01", s_source, "r"), ("f01", s_sum, "d"), ("g01", s_lean, "r"), ("h01", s_leaflet, "r"), ("i01", s_person, "d"), ("j01", s_routine, "r"), ("k01", s_quiz, "r"), ("l01", s_inter, "d"), ("m01", s_try, "r")]
