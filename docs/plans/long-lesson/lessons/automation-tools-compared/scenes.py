"""Make, Zapier and Power Automate: the drawings. The bills are in numbers.py; prices were read on 1 January 2027."""
import math
import numpy as np, skia
import kit
from kit import *
from common import *
import timeline as TL
TITLE = ["Make, Zapier", "and Power Automate"]; SUB = "the same job, and three very different bills"; SIGNS = ["zap", "car", "calculator", "users"]; NEXT = "Lists and dictionaries"
CHAPTERS = dict(a="three bills", b="which is the best?", c="four characters", d="four taxis", e="twelve invoices", f="the accounting firm", g="no door", h="in our own house", i="free?", j="before you build", k="your turn", l="in an interview", m="try it")
kit.PEOPLE.update(sofia=(0xFFE0AE86, 0xFF5A2E22, 0xFF0E7C74, "braid"), hannah=(0xFFF0C8A6, 0xFFC79A4B, INDIGO, "long"), bosz=(0xFFB98560, 0xFF4A4A4A, 0xFFB36B05, "short"))
TO = ("Zapier", "Make", "n8n", "Power Automate"); TK = dict(zip(TO, "aity")); DAY = "prices read on 1 January 2027, paid yearly"
def job(x, y, a, s=1.0, n=4, run=True, cues=None, gap=250):
    """The little job: a form, and what happens after it."""
    ic_ = ["clipboard-list", "folder", "list-checks", "table", "mail", "bell"]
    for i in range(n + 1):
        p = a if cues is None else P(cues[i]); X = x + gap * s * i
        if i: arrow(X - gap * s + 78 * s, y, X - 80 * s, y, p, SOFT, 7 * s)
        with grp(X, y, z=s): card(X - 70, y - 70, 140, 140, "y" if i == 0 else "w", p, 24, hard=GOLDD if i == 0 else DEEP); ic(ic_[i], X, y, 76, p, INK if i == 0 else DEEP)
    if run and a > .98 and (cues is None or G.t > at(cues[-1]) + .6):
        u = (G.t * .42) % 1.25
        if u < 1: G.c.drawCircle(x + gap * s * n * io(u), y - 92 * s, 13 * s, fill(TEAL, min(1, 8 * u, 8 * (1 - u))))
def tool(n, cx, cy, a, size=50, w=None): chip(n, cx, cy, size, TK[n], a, w=w)
def s_open():
    for _ in on("a01", "a03"): job(400, 430, 1 if G.t > at("a01") else 0, 1.15, cues=["a01:somebody fills", "a01:a folder", "a01:a task", "a01:a row", "a01:and a welcome"]); head("2,000 times a month", 960, 730, 130, TEAL, "c", "a01:it runs two"); txt("three tools, and the same result every time", 960, 850, 56, INK, "semi", "c", P("a02:and it does"))
    for _ in on("a03", "a05"):
        job(700, 260, 1, .52)
        for i, (v, c, d) in enumerate((("$12", "a03:twelve dollars", "a month"), ("€20", "a03:twenty euros", "a month"), ("$129", "a03:a hundred and", "a month"))):
            x = 150 + 560 * i; ghost(x, 390, 500, 400, P("a03") * (1 - P(c, .3)), 20); p = P(c); card(x, 390, 500, 400, "w", p, 20, hard=[INDIGO, TEAL, AMBER][i]); txt(f"tool {i + 1}", x + 250, 470, 46, SOFT, "semi", "c", p); head(v, x + 250, 660, 180 if i < 2 else 170, [INDIGO, TEAL, AMBER][i], "c", c); txt(d, x + 250, 745, 46, SOFT, "semi", "c", p)
        txt(DAY, 960, 845, 36, SOFT, "sans", "c", P("a03:twelve dollars")); guess("a04", 960, 930, "where does that come from?")
    for _ in on("a05"):
        for _ in on("a05", "a06"): head("They don't count", 960, 480, 170, INK, "c", "a05"); head("the same thing.", 960, 680, 170, TEAL, "c", "a05:the same")
        for _ in on("a06"): rows(560, 300, (("a06:you can work out", "calculator", "t", "the bill, before you build"), ("a06:there are three", "circle-help", "i", "three other questions"), ("a06:and one of them", "user-round", "r", "one that nearly everybody forgets")), 180, 64, 64)
CUST = (("calculator", "an accounting firm", "b01:a small accounting", "a"), ("printer" if 0 else "package", "a factory", "b01:a factory", "i"), ("heart", "a health company", "b01:and a young", "r"))
def s_best():
    for _ in on("b01", "b05"):
        who("sofia", "Sofia", 360, 430, 300, "b01", "calm", .5); [disc(n, 900 + 330 * i, 330, 100, P(c), k) or txt(t, 900 + 330 * i, 500, 40, INK, "semi", "c", P(c)) for i, (n, t, c, k) in enumerate(CUST)]; speak("Which tool is the best one?", 760, 590, "b02:which tool", "w", "l", 62); guess("b03", 1230, 830, "what would you say?")
        for i, (n, t, c) in enumerate((("users", "a family of five?", "b04:for a family"), ("trophy", "a race?", "b04:or for a race"))): p = P(c); ic("car", 860 + 480 * i, 860, 120, p, TEAL if i == 0 else RED); txt(t, 860 + 480 * i, 965, 46, INK, "semi", "c", p)
    for _ in on("b05"): [tool(n, 560 + 800 * (i % 2), 420 + 260 * (i // 2), P(["b05:zapier", "b05:make", "b05:n eight", "b05:and microsoft"][i]), 72, 680) for i, n in enumerate(TO)]
def s_chars():
    for _ in on("c01", "c02"):
        tool("Zapier", 960, 270, P("c01"), 76); card(260, 400, 560, 220, "y", P("c01:when this"), 24, hard=GOLDD); txt("when this happens", 540, 530, 56, INK, "semi", "c", P("c01:when this")); arrow(840, 510, 1070, 510, P("c01:do that"), AMBER, 12); card(1100, 400, 560, 220, "w", P("c01:do that"), 24, hard=AMBER); txt("do that", 1380, 530, 64, INK, "semi", "c", P("c01:do that")); q = P("c01:it knows"); [ic(n, 420 + 180 * i, 750, 74, P(at("c01:it knows") + .08 * i), SOFT) for i, n in enumerate(("mail", "calendar", "table", "message-circle", "credit-card", "camera", "store"))]; hand("as easy as a shopping list", 960, 930, 90, AMBER, "c", P("c01:a shopping list", .9))
    for _ in on("c02", "c03"):
        tool("Make", 960, 250, P("c02"), 76); a = P("c02:and you draw", 1.0); pts = {"a": (360, 600), "b": (700, 600), "c": (1040, 460), "d": (1040, 740), "e": (1400, 600)}
        for u, v, c, b in (("a", "b", "c02:and you draw", 0), ("b", "c", "c02:your data", -.12), ("b", "d", "c02:your data", .12), ("c", "e", "c02:and come back", -.12), ("d", "e", "c02:and come back", .12)): (x0, y0), (x1, y1) = pts[u], pts[v]; flow(curve(x0, y0, x1, y1, b), P(c, .8), INDIGO, 7, 2, 10)
        for i, (k, (x, y)) in enumerate(pts.items()): c = ["c02:and you draw", "c02:and you draw+0.3", "c02:your data", "c02:your data+0.2", "c02:and come back+0.4"][i]; disc(["inbox", "git-branch", "table", "mail", "check"][i], x, y, 72, P(c), "i")
        ic("refresh-cw", 1180, 850, 84, P("c02:go round"), INDIGO); txt("an afternoon longer to learn", 560, 950, 52, SOFT, "semi", "c", P("c02:it takes")); txt("and then you can do more", 1300, 950, 52, INDIGO, "semi", "c", P("c02:and then you can"))
    for _ in on("c03", "c04"):
        tool("n8n", 960, 250, P("c03"), 76); f = P("c03:but behind", .8, io)
        for i in range(3): x = 300 + 260 * i; card(x, 440, 190, 170, "w", P(at("c03") + .12 * i), 24, hard=TEAL); ic(["inbox", "cog", "mail"][i], x + 95, 525, 84, P(at("c03") + .12 * i), TEAL); arrow(x - 64, 525, x - 8, 525, P(at("c03") + .12 * i), SOFT, 7) if i else None
        window(300, 690, 710, 260, "code", f, dark=True); codeline("total = price * 1.19", 340, 830, 44, f); arrow(655, 630, 655, 680, f, TEAL, 8); q = P("c03:you can put it"); ic("house", 1400, 560, 300, q, DEEP); disc("laptop", 1400, 610, 66, P("c03:you can put it+0.4"), "t"); txt("on your own computer", 1400, 800, 54, INK, "semi", "c", q); hand("keep that in mind", 1400, 920, 84, RED, "c", P("c03:keep that", .8))
    for _ in on("c04"):
        tool("Power Automate", 960, 250, P("c04"), 76); [disc(n, 560 + 260 * i, 470, 84, P(at("c04:if a company") + .15 * i), "i") or txt(t, 560 + 260 * i, 610, 42, SOFT, "semi", "c", P(at("c04:if a company") + .15 * i)) for i, (n, t) in enumerate((("users", "Teams"), ("mail", "Outlook"), ("table", "Excel"), ("building-2", "Windows")))]; m = P("c04:it can move"); window(430, 690, 1060, 280, "", m); u = .5 + .5 * math.sin(G.t * 1.5); bx = lerp(560, 1260, u); [card(500 + 330 * i, 790, 260, 100, "d", m, 14, soft=False) for i in range(3)]; ic("mouse-pointer", bx, 850 + 26 * math.cos(G.t * 2.1), 110, m, RED)
M4 = (("Zapier", "every stop", "task", "getting in is free"), ("Make", "every stop, and getting in", "credit", "but small coins"), ("n8n", "the whole ride", "execution", "one ride, one price"), ("Power Automate", "a monthly pass", "per person", "doesn't count"))
def s_taxi():
    cu = ["d02", "d03", "d04", "d05"]; c2 = ["d02:a stop is called", "d03:he calls them", "d04:a ride is", "d05:for every person"]
    for _ in on("d01", "d06"):
        for i, (n, w, u, x_) in enumerate(M4):
            y = 250 + 200 * i; p = P(at("d01:think of four") + .12 * i); q = P(cu[i]); line(560, y + 56, 1240, y + 56, p, HAIR, 8); go = clamp((G.t - at(cu[i])) / 2.6); cx = lerp(600, 1200, io(go)); ic("car", cx, y + 8, 110, p, TONES[TK[n]][0] if TK[n] != "y" else GOLDD); tool(n, 340, y + 14, p, 40, 380)
            for j in range(4): sx = 690 + 150 * j; G.c.drawCircle(sx, y + 56, 13, fill(mix(HAIR, INK, q), p)); hit = clamp((cx - sx) / 20) * q; num("1", sx, y - 52, "a" if i == 0 else "i", hit, 50, 50, 32, r=25) if i < 2 else None
            num("1", 600, y - 52, "i", q, 50, 50, 32, r=25) if i == 1 else None; num("1", 900, y - 52, "t", clamp(go * 4 - 3), 50, 50, 32, r=25) if i == 2 else None; chip("pass", 900, y - 48, 32, "y", q) if i == 3 else None
            txt(u, 1300, y + 4, 56, INK, "semi", a=P(c2[i])); txt(x_, 1300, y + 60, 38, SOFT, "sans", a=q)
    for _ in on("d06"):
        sh = P("d08", .8, io); job(lerp(400, 420, sh), lerp(300, 250, sh), 1, lerp(1.1, .6, sh)); txt("how many is that?", 960, 490, 66, INK, "semi", "c", V("d06:how many", "d07")); guess("d06", 960, 660, "three numbers")
        for i, (n, v, t, b, c, c8, c9) in enumerate((("Zapier", 4, "8,000 tasks", "$129", "d07", "d08:eight thousand", "d09:a hundred and"), ("Make", 5, "10,000 credits", "$12", "d07:make five", "d08:ten thousand", "d09:twelve dollars"), ("n8n", 1, "2,000 rides", "€20", "d07:and n eight", "d08:two thousand rides", "d09:twenty euros"))):
            y = 480 + 165 * i; p = P(c); card(200, y - 70, 1520, 145, "w", p, 20, hard=TONES[TK[n]][0]); tool(n, 360, y + 2, p, 44, 250); head(str(v), 590, y + 36, 108, INK, "c", c); txt("×  2,000", 790, y + 20, 52, SOFT, "semi", "c", P("d08:times two")); txt(t, 940, y + 20, 56, INK, "semi", a=P(c8)); head(b, 1670, y + 32, 96, TONES[TK[n]][0], "r", c9)
        txt("the plan these fit in, a month. Read on 1 January 2027, paid yearly.", 960, 965, 36, SOFT, "sans", "c", P("d09:a hundred and")); hand("count first!", 1560, 270, 96, RED, "c", P("d10:so always count", .9))
def s_twelve():
    for _ in on("e01", "e04"):
        x0 = 330; card(x0 - 150, 260, 300, 200, "w", P("e01:somebody sends"), 20, hard=DEEP); ic("mail", x0, 360, 120, P("e01:somebody sends"), DEEP)
        for i in range(12): p = P(at("e01:with twelve") + .06 * i); x, y = 760 + 150 * (i % 6), 250 + 180 * (i // 6); doc(x, y, 116, 150, p, "", AMBER, i, 2, top=30); ic("paperclip", x + 92, y + 124, 34, p, SOFT)
        guess("e02", 960, 720, "what does it cost now?"); tool("n8n", 330, 700, P("e03:for n eight"), 50, 250); txt("still one ride", 500, 718, 58, TEAL, "semi", a=P("e03:it's still one")); tool("Make", 330, 860, P("e03:but make"), 50, 250)
        for t, x, c in (("1", 540, "e03:one for the email"), ("+ 1", 660, "e03:one to split"), ("+ 12", 820, "e03:and then twelve")): txt(t, x, 880, 70, INK, "semi", "c", P(c))
        head("= 14", 1080, 896, 130, INDIGO, "c", "e03:that's fourteen"); txt("the email", 540, 950, 34, SOFT, "sans", "c", V("e03:one for the email", "e03:one to split")); txt("the split", 660, 950, 34, SOFT, "sans", "c", V("e03:one to split", "e03:and then twelve")); txt("each invoice", 820, 950, 34, SOFT, "sans", "c", P("e03:and then twelve"))
    for _ in on("e04"):
        for _ in on("e04", "e05"): head("How many things go through", 960, 480, 120, INK, "c", "e04:how many"); head("on a normal day?", 960, 640, 120, TEAL, "c", "e04:go through"); txt("not just: how often does it start?", 960, 790, 58, SOFT, "semi", "c", P("e04:not just"))
        for _ in on("e05"):
            ic("inbox", 480, 430, 240, P("e05:into the mailbox"), DEEP); ic("eye", 480 + 30 * math.sin(G.t * 2), 250, 90, P("e05:into the mailbox"), INDIGO); txt("empty", 480, 630, 54, SOFT, "semi", "c", P("e05:even if"))
            for i, (t, d, c, k) in enumerate((("before", "looking cost a coin", "e05:it used to", "r"), ("today", "looking is free", "e05:today their", "t"))): p = P(c); card(860, 250 + 210 * i, 860, 170, k, p, 22, hard=TONES[k][0]); txt(t, 920, 356 + 210 * i, 48, TONES[k][0], "semi", a=p); txt(d, 1130, 356 + 210 * i, 56, INK, "semi", a=p)
            txt("their help page, 1 January 2027", 1290, 715, 36, SOFT, "sans", "c", P("e05:today their")); hand("don't believe an old video. Or this one, in a year!", 960, 890, 80, RED, "c", P("e05:so don't believe", 1.6))
def s_firm():
    for _ in on("f01", "f04"):
        disc("calculator", 330, 350, 120, P("f01"), "a"); txt("accounting firm", 330, 560, 48, INK, "semi", "c", P("f01")); rows(620, 250, (("f01:twenty five", "users", "t", "25 people"), ("f01:no technician", "wrench", "r", "no technician"), ("f01:and about a hundred", "user", "i", "150 new clients a month")), 120, 56, 48)
        txt("150 × 4 = 600 tasks", 480, 730, 68, INK, "semi", "c", P("f02:a hundred and fifty")); bar(900, 680, 780, 72, 1, "d", P("f02:zapier's first"), 12); bar(900, 680, 780 * .8, 72, P("f02:so that fits", .9, io), "a", 1, 12); txt("of 750", 1700, 800, 42, SOFT, "semi", "r", P("f02:zapier's first")); txt("about $20 a month", 1200, 810, 50, AMBER, "semi", "c", P("f02:about twenty")); txt("n8n: about the same", 480, 820, 46, TEAL, "semi", "c", P("f02:and n eight")); guess("f03", 960, 930, "then what does?")
    for _ in on("f04", "f07"):
        for _ in on("f04", "f05"): head("Who looks after it,", 960, 480, 140, INK, "c", "f04:who's going"); head("when I'm gone?", 960, 660, 140, RED, "c", "f04:when i'm gone")
        for _ in on("f05"):
            who("hannah", "Hannah, front office", 380, 430, 300, "f05:hannah", "glad" if G.t > at("f06") else "calm", .5); brk = P("f05:and then it stops"); job(780, 330, 1, .8, 4, G.t < at("f05:somebody will") - .2, gap=245); [loop(780, 330, 90, 86, P("f05:somebody will", .7), RED, 9), cross(780 + 98, 330, 34, brk, 11)]; txt("somebody changed the form", 1110, 500, 50, RED, "semi", "c", P("f05:somebody will")); txt("great with people, no code", 380, 760, 46, SOFT, "semi", "c", P("f05:she's great"))
            tool("Zapier", 1170, 680, P("f06:that's zapier"), 84); txt("she can open it, and understand it", 1170, 830, 54, AMBER, "semi", "c", P("f06:and understand")); txt("and it still runs in two years", 1170, 920, 54, TEAL, "semi", "c", P("f06:but it'll still"))
    for _ in on("f07"): head("Not the one you like.", 960, 470, 130, SOFT, "c", "f07"); head("The one they can fix.", 960, 680, 160, TEAL, "c", "f07:it's the one")
def oldapp(x, y, w, h, a, typed_=0):
    """A grey program from 2004."""
    if a <= .004: return
    with pop(x + w / 2, y + h / 2, a):
        c = G.c; c.drawRect(rect(x, y, w, h), fill(0xFFC9CCCB, a)); c.drawRect(rect(x, y, w, h), stroke(0xFF6C7372, 5, a)); c.drawRect(rect(x + 6, y + 6, w - 12, 56), fill(0xFF35507A, a)); txt("WAREHOUSE 2004", x + 26, y + 46, 36, WHITE, "monob", a=a, rise=0); log("b", x, y, w, h, a)
        for i, l in enumerate(("item", "boxes", "shelf")): yy = y + 110 + 92 * i; txt(l, x + 40, yy + 44, 38, INK, "mono", a=a, rise=0); c.drawRect(rect(x + 210, yy, w - 260, 64), fill(WHITE, a)); c.drawRect(rect(x + 210, yy, w - 260, 64), stroke(0xFF8A9190, 4, a)); v = ("TEA 250G", "1,240", "B-17")[i]; n = int(clamp(typed_ * 3 - i) * len(v)); txt(v[:n], x + 230, yy + 46, 40, INK, "mono", a=a, rise=0) if n else None
def s_door():
    ty = .5 + .5 * math.sin(G.t * .7)
    for _ in on("g01", "g05"):
        disc("package", 330, 330, 110, P("g01"), "i"); txt("the factory", 330, 530, 50, INK, "semi", "c", P("g01")); chip("Microsoft for everything", 330, 640, 36, "i", P("g01:they use")); txt("5 people for the computers", 330, 750, 40, SOFT, "semi", "c", P("g01:and they've got"))
        oldapp(720, 200, 760, 420, P("g02:a program for"), ((G.t * .28) % 1.3) if G.t > at("g03") else 0); [(ic(n, 1610, 300 + 200 * i, 90, P(c), SOFT), cross(1610, 300 + 200 * i, 50, P(at(c) + .2), 10)) for i, (n, c) in enumerate((("door-open", "g02:no door"), ("image", "g02:no window")))]; who("bosz", None, 860, 790, 170, "g02:and type", "calm", .2); ic("keyboard", 1060, 800, 110, P("g02:and type"), DEEP); ic("moon", 1260, 790, 90, P("g03:every evening"), INDIGO); txt("every evening, the whole day", 1100, 950, 50, INK, "semi", "c", P("g03:every evening")); guess("g04", 1560, 800, "no door?")
    for _ in on("g05", "g07"):
        oldapp(130, 190, 860, 420, P("g05"), (G.t * .22) % 1.25); k = (G.t * .22) % 1.25; i = min(2, int(k * 3)); ic("mouse-pointer", 840 + 20 * math.sin(G.t * 3), 360 + 92 * i, 100, P("g05:it opens"), RED); disc("bot", 1120, 330, 80, P("g05:you teach"), "t"); head("RPA", 1480, 400, 170, TEAL, "c", "g05:that's called"); txt("a robot with a mouse", 1480, 490, 50, SOFT, "semi", "c", P("g05:that's called"))
        for j, (n, t, d, c, k) in enumerate((("hand", "somebody presses start", "1 ×", "g06:either", "t"), ("moon", "all alone, at 11 at night", "10 ×", "g06:or it runs", "a"))): p = P(c); card(130 + 840 * j, 680, 800, 170, "w", p, 22, hard=TONES[k][0]); disc(n, 230 + 840 * j, 765, 56, p, k); txt(t, 305 + 840 * j, 780, 40, INK, "semi", a=p); head(d, 912 + 840 * j, 790, 68, TONES[k][0], "r", "g06:the second one" if j else "g06:the second one-0.2")
        hand("would it really bother you to press a button?", 960, 950, 84, RED, "c", P("g06:would it", 1.2))
    for _ in on("g07"): tool("Power Automate", 960, 400, P("g07:so that's"), 110); txt("already paid for, and they know it", 960, 600, 66, INK, "semi", "c", P("g07:they're already")); disc("package", 960, 790, 100, P("g07"), "i")
def s_house():
    for _ in on("h01", "h04"):
        for _ in on("h01", "h02"): [doc(230 + 34 * i, 250 + 26 * i, 320, 400, P(at("h01") + .1 * i), "", RED, i, 7) for i in range(5)]; head("20,000 forms", 1210, 380, 130, INK, "c", "h01"); txt("filled in by patients", 1210, 470, 56, SOFT, "semi", "c", P("h01:filled in")); card(840, 570, 740, 240, "r", P("h01:this data"), 24, hard=RED); ic("lock", 930, 690, 90, P("h01:this data"), RED); txt("must not leave", 1010, 672, 58, INK, "semi", a=P("h01:this data")); txt("our own computers", 1010, 748, 58, INK, "semi", a=P("h01:this data"))
        for _ in on("h02"):
            ic("house", 380, 470, 300, P("h02"), DEEP); disc("file-text", lerp(380, 960, io(((G.t - at("h02")) * .3) % 1)), 500, 54, P("h02:when it runs"), "r")
            for i, (n, t, c, y) in enumerate((("Zapier", "the United States", "h02:with zapier", 300), ("Make", "Europe, or America", "h02:with make", 500))): p = P(c); tool(n, 1180, y, p, 50, 250); txt(t, 1340, y + 18, 50, INK, "semi", a=p)
            txt("always somebody else's computer", 1310, 660, 50, RED, "semi", "c", P("h02:but it's always")); guess("h03", 960, 850, "on your own?")
    for _ in on("h04", "h06"):
        q = P("h05:through the back", 1.0, io); G.c.drawRoundRect(rect(260, 300, 980, 560), 30, 30, fill(TEALF, .55 * P("h04"))); G.c.drawRoundRect(rect(260, 300, 980, 560), 30, 30, stroke(DEEP, 12, P("h04"))); txt("their own house", 750, 380, 46, DEEP, "semi", "c", P("h04")); tool("n8n", 560, 560, P("h04"), 70); who("leo", None, 980, 520, 150, "h04:and they've got", "glad", -.3); txt("developers", 980, 650, 42, INK, "semi", "c", P("h04:and they've got"))
        ins = P("h05:so that has", .9, io); disc("bot", lerp(1540, 980, ins), lerp(560, 760, ins), 84, P("h05:they also"), "r" if ins < .5 else "t"); txt("somebody else's AI", 1550, 760, 44, RED, "semi", "c", P("h05:and if that") * (1 - ins)); pth = curve(600, 640, 1470, 620, .2); flow(pth, P("h05:then the data", 1.0) * 1.0, RED, 8, 3, 12, fade=1 - ins) if ins < 1 else None; hand("the back door", 1540, 400, 84, RED, "c", V("h05:through the back", "h05:so that has", .8)); txt("so it runs inside, too", 750, 960, 54, TEAL, "semi", "c", P("h05:so that has")); line(1240, 660, 1240, 780, P("h05:then the data"), PAPER, 16, fade=1 - ins)
    for _ in on("h06"): txt("open source?", 960, 320, 120, INK, "head", "c", P("h06:you'll often")); mark(1390, 285, False, P("h06:it isn't"), 54); rows(430, 480, (("h06:you can read", "eye", "t", "read the code"), ("h06:and use it", "check", "t", "use it in your own company"), ("h06:but if you", "message-circle", "r", "sell it as your service: talk to them")), 150, 58, 56)
def s_free():
    for _ in on("i01", "i02"): who("bosz", "the boss", 420, 460, 320, "i01", "glad", .5); speak("So it's free? No more bills!", 700, 360, "i01", "w", "l", 72)
    for _ in on("i02", "i06"):
        card(330, 180, 900, 620, "w", P("i02:sofia takes"), 10, hard=DEEP); pay = P("i04", .6)
        for i, (t, v, c) in enumerate((("the computer", "$35", "i02:thirty five"), ("updates, backups,", "", "i02:the updates"), ("and when it breaks", "", "i02:and look"), ("4 h × $60", "$240", "i02:four hours"))): y = 290 + 96 * i; hand(t, 390, y, 72, INK if i != 3 else INDIGO, a=P("i02:the computer" if i == 0 else c, .7)); hand(v, 1170, y, 78, INK if i == 0 else INDIGO, "r", P(c, .5)) if v else None
        line(390, 640, 1170, 640, P("i04"), INK, 5); guess("i03", 1520, 480, "how much is free?"); head("$275", 1170, 750, 130, RED, "r", "i04"); hand("a month", 400, 740, 72, SOFT, a=P("i04", .6)); bar(1400, 300, 200, 440, 1, "i", P("i04:and most of it"), 16); bar(1400, 740 - 440 * 35 / 275, 200, 440 * 35 / 275, 1, "d", P("i04:and most of it"), 10); txt("the person", 1500, 510, 36, INDIGO, "semi", "c", P("i04:it's the person")); txt("the computer", 1500, 790, 38, SOFT, "semi", "c", P("i04:and most of it")); txt("example numbers", 780, 850, 36, SOFT, "sans", "c", P("i02:let's say")); txt("still fine. But now they know it.", 960, 945, 60, TEAL, "semi", "c", P("i05"))
    for _ in on("i06"): head("total cost of ownership", 960, 480, 120, INK, "c", "i06:the total"); head("don't forget the people", 960, 680, 130, TEAL, "c", "i06:don't forget")
def s_before():
    for _ in on("j01", "j02"): ic("house", 560, 470, 300, P("j01"), DEEP); ic("lock", 560, 510, 90, P("j01:you can't move"), RED); arrow(780, 480, 1120, 480, P("j01:if you build"), SOFT, 10, 0, 20, (20, 18)); cross(950, 480, 54, P("j01:you can't take"), 13); ic("house", 1360, 470, 300, P("j01:if you build"), SOFT); txt("moving = starting again", 960, 780, 66, RED, "semi", "c", P("j01:you'd have")); hand("choose as if you'll stay", 960, 920, 92, TEAL, "c", P("j01:so choose", .9))
    for _ in on("j02", "j04"):
        rows(260, 260, (("j02:a password", "key", "a", "a password expires"), ("j02:somebody renames", "table", "i", "somebody renames a column")), 130, 58, 54)
        for i in range(21): p = P(at("j02:for three weeks") + .035 * i); G.c.drawRoundRect(rect(260 + 62 * i, 560, 50, 70), 8, 8, fill(REDF, p)); G.c.drawRoundRect(rect(260 + 62 * i, 560, 50, 70), 8, 8, stroke(RED, 3, p))
        txt("3 weeks, and nobody noticed", 260, 530, 50, RED, "semi", a=P("j02:nobody notices")); disc("siren", 400, 800, 90, P("j03:build an alarm"), "r"); who("hannah", "Hannah", 820, 790, 180, "j03:a real person", "calm", -.3); arrow(510, 800, 710, 800, P("j03:a real person"), RED, 9); txt("not “the team”", 1060, 815, 58, SOFT, "semi", a=P("j03:not the team"))
    for _ in on("j04"): [card(260, 190 + 200 * i, 1400, 165, "w", P(c), 22, hard=TONES[k][0]) or disc(n, 370, 272 + 200 * i, 58, P(c), k) or txt(t, 470, 294 + 200 * i, 62, INK, "semi", a=P(c)) for i, (t, n, c, k) in enumerate((("What's already there?", "building-2", "j04:what's already", "i"), ("Where may the data go?", "lock", "j04:where may", "r"), ("How much will run through it?", "calculator", "j04:how much", "a"), ("Who'll fix it, when I'm gone?", "user-round", "j04:and who'll", "t")))]
def s_quiz(): quiz([("k02", 1, ["A start and five steps, a thousand times.", "How many tasks, credits, and rides?"], "k03", "5,000, 6,000 and 1,000", ["Zapier counts the steps, Make the start as well,", "and n8n only the ride."], True), ("k04", 2, ["“n8n is free, so we'll take that.”", "What do you ask?"], "k05", "Who looks after it?", ["If there's nobody, free is the most expensive one."], True)], "Two questions")
def s_inter(): interview("Which automation tool would you take?", [("l02", [("It depends, so I ask:", TEAL, "semi")]), ("l02:what do they", [("What do they already use? ", INK, "sans"), ("Where may the data go?", INK, "sans")]), ("l02:how many runs", [("How many runs and steps? ", INK, "sans"), ("Who looks after it?", INK, "sans")]), ("l03", [("One run, ", TEAL, "semi"), ("in tasks, credits or executions.", INK, "sans")]), ("l03:and only then", [("Only then the prices, ", TEAL, "semi"), ("with the date.", INK, "sans")])], tail=("l04:about the three", "+ three bills"))
def s_try():
    for _ in on("m01", "m03"):
        ic("repeat", 300, 330, 130, P("m01:that you do"), TEAL); job(560, 330, P("m01:write down"), .95, 4, cues=["m01:what starts it"] + ["m01:and then every"] * 4)
        for i, (n, c) in enumerate((("Zapier", "m02:once like zapier"), ("Make", "m02:once like make"), ("n8n", "m02:and once like"))): p = P(c); card(200 + 520 * i, 560, 480, 300, "w", p, 22, hard=TONES[TK[n]][0]); tool(n, 440 + 520 * i, 640, p, 48, 240); txt(["4 stops", "1 + 4 stops", "1 ride"][i], 440 + 520 * i, 790, 62, INK, "semi", "c", p)
    for _ in on("m03", "m04"): head("If I were gone tomorrow,", 960, 470, 120, INK, "c", "m03:if i were"); head("who could fix this?", 960, 650, 140, RED, "c", "m03:who could")
    for _ in on("m04"): who("hannah", "Hannah", 420, 470, 340, "m04", "glad", .5); mark(560, 320, True, P("m04:hannah fixed"), 56); txt("fixed before lunch", 1180, 400, 80, TEAL, "semi", "c", P("m04:hannah fixed")); who("sofia", None, 1180, 680, 240, "m04:sofia only", "oh" if 0 else "glad", -.5); txt("heard about it at the Christmas party", 1180, 870, 48, SOFT, "semi", "c", P("m04:sofia only"))
SCENES = [("a01", s_open, "r"), ("b01", s_best, "r"), ("c01", s_chars, "d"), ("d01", s_taxi, "r"), ("e01", s_twelve, "r"), ("f01", s_firm, "d"), ("g01", s_door, "r"), ("h01", s_house, "r"), ("i01", s_free, "d"), ("j01", s_before, "r"), ("k01", s_quiz, "r"), ("l01", s_inter, "d"), ("m01", s_try, "r")]
