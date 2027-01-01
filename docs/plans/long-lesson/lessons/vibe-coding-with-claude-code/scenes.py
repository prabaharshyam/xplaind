"""Vibe coding with Claude Code: the drawings. Both versions of the sum and both tests are run in split.test.mjs."""
import math
import numpy as np, skia
import kit
from kit import *
from common import *
import timeline as TL
TITLE = ["Vibe coding with Claude Code:", "build real apps by describing them"]; SUB = "the cent that disappeared"; SIGNS = ["smartphone", "pizza", "coins", "search"]; NEXT = "Set up Python and run your first file"
CHAPTERS = dict(a="the last cent", b="building a house", c="hands", d="half a page", e="a simpler way", f="what must be true", g="three thirty four", h="green and red", i="the front door", j="stuck", k="your turn", l="in an interview", m="try it")
kit.PEOPLE.update(nora=(0xFFE3B48E, 0xFF5A2F22, 0xFFB3475A, "long"), ben=(0xFFB87A55, 0xFF1E1A1D, 0xFF2F7F6A, "short"), ida=(0xFFF0C8A6, 0xFFC79A4B, 0xFF524BA6, "bun"))
TRIO = ("nora", "ben", "ida"); N3 = ("Nora", "Ben", "Ida")
def claude(x, y, r, a, k="t"): disc("bot", x, y + 3 * math.sin(G.t * 2), r, a, k)
def app(x, y, a, vals, cue=None, col=None, bill="$10.00", w=520, h=800, what="pizza"):
    phone(x, y, w, h, a, "split it")
    if a <= .004: return
    card(x + 40, y + 140, w - 80, 170, "t", a, 20, sw=0); ic(what, x + 110, y + 225, 84, a, TEAL); txt(bill, x + 180, y + 248, 68, TEAL, "bold", a=a)
    for i, (k, n, v) in enumerate(zip(TRIO, N3, vals)):
        p = P(at(cue) + .25 * i) if cue else a; yy = y + 400 + 124 * i; person(k, x + 92, yy, 88, p); txt(n, x + 156, yy + 16, 46, INK, "semi", a=p); txt(v, x + w - 46, yy + 17, 52, (col or [INK] * 3)[i], "bold", "r", p)
def s_open():
    for _ in on("a01", "a04"):
        q = P("a02:now add", .8, io); app(lerp(330, 200, q), 170, P("a01"), ["$3.33"] * 3, "a01:three thirty")
        [chip(t, 1330, 380 + 150 * i, 58, k, V(c, "a02"), icon=n) for i, (t, n, k, c) in enumerate((("looks great", "sparkles", "t", "a01:it looks great"), ("every phone", "smartphone", "i", "a01:it works"), ("0 lines typed by hand", "keyboard", "a", "a01:and nobody")))]
        for i, c in enumerate(("a02:three thirty", "a02:and three thirty", "a02:and three thirty#2")): head("3.33", 1420, 330 + 130 * i, 120, INK, "r", c if i < 2 else None, a=None if i < 2 else P(TL.T("a02", "and three thirty", 2), .6)); txt("+", 1110, 322 + 130 * i, 90, SOFT, "semi", "c", P(c if i < 2 else TL.T("a02", "and three thirty", 2)) * (i > 0))
        line(1060, 640, 1460, 640, P("a02:and three thirty"), INK, 7); head("9.99", 1420, 780, 140, RED, "r", "a03:nine"); loop(1290, 735, 210, 90, P("a03:and ninety", .8), RED, 9); guess("a03", 1290, 930, "where's the last cent?")
    for _ in on("a04"):
        for _ in on("a04", "a05"):
            head("gone", 960, 560, 260, RED, "c", a=V("a04", "a04:we tried")); txt("every bill up to $50", 960, 260, 66, INK, "semi", "c", P("a04:we tried"))
            for i in range(50): x, y = 285 + 138 * (i % 10), 340 + 98 * (i // 10); wrong = (i + 1) % 3 != 0; p = P(at("a04:we tried") + .02 * i); q = P(at("a04:in two out") + .012 * i) * wrong; G.c.drawRoundRect(rect(x, y, 112, 74), 12, 12, fill(mix(0xFFD8EEE9, 0xFFF9C7BD, q), p)); txt("-1¢" if q > .5 else "", x + 56, y + 52, 40, RED, "semi", "c", q)
            head("2 out of 3 are wrong", 960, 950, 100, RED, "c", "a04:in two out")
        for _ in on("a05", "a06"): who("nora", "Nora", 560, 440, 360, "a05", "calm", .5); rows(900, 320, (("a05:in one evening", "moon", "i", "one evening"), ("a05:she isn't", "code" if 0 else "terminal", "r", "not a programmer"), ("a05:she draws", "pencil", "a", "draws posters"), ("a05:and she found", "search", "t", "and found the cent")), 150, 68, 58)
        for _ in on("a06"): ic("eye-off", 960, 380, 260, P("a06"), RED); head("a mistake you can't read", 960, 660, 120, INK, "c", "a06:that you can't read"); txt("and something that people can trust", 960, 800, 64, TEAL, "semi", "c", P("a06:something that people"))
def s_house():
    for _ in on("b01", "b03"):
        head("vibe coding", 960, 290, 170, TEAL, "c", "b01:vibe coding"); txt("named in 2025", 960, 380, 50, SOFT, "sans", "c", P("b01:in twenty"))
        [thing(n, t, 420 + 540 * i, 560, c, k, 110, 56) for i, (n, t, c, k) in enumerate((("message-circle", "you say it", "b01:you say", "t"), ("bot", "it writes it", "b01:the a i writes", "i"), ("eye-off", "you don't look", "b01:you don't", "a")))]
        ic("cake", 560, 900, 130, P("b02:for a birthday"), TEAL); mark(660, 860, True, P("b02:that's fine"), 40); ic("wallet", 1180, 900, 130, P("b02:but for something"), RED); ic("lock", 1380, 900, 120, P("b02:or their"), RED); hand("? ", 1530, 940, 150, RED, "c", P("b02:or their+0.4"))
    for _ in on("b03", "b04"):
        for r_ in range(6):
            for c_ in range(5): p = P(at("b03:think of a house") + .05 * (r_ * 5 + c_), .35); G.c.drawRoundRect(rect(190 + 108 * c_ + (26 if r_ % 2 else 0), 800 - 66 * r_, 100, 58), 6, 6, fill(mix(0xFFD9795F, 0xFFE9A98F, ((r_ * 7 + c_ * 3) % 5) / 5), p))
        q = skia.Path(); q.moveTo(150, 470); q.lineTo(470, 250); q.lineTo(790, 470); trim(q, P("b03:you can build", 1.0), DEEP, 18); G.c.drawRoundRect(rect(420, 640, 110, 220), 8, 8, fill(DEEP, P("b03:lots of people")))
        rows(960, 340, (("b03:you say what", "message-circle", "t", "say what you want"), ("b03:you come by", "eye", "i", "come by, and look"), ("b03:and you don't pay", "door-closed", "a", "pay when the door closes")), 190, 66, 66)
    for _ in on("b04"): who("nora", None, 560, 500, 380, "b04", "glad", .4); ic("hard-hat", 560, 300, 150, P("b04:you're not"), SOFT); strike("bricklayer", 1240, 430, 92, P("b04:you're not+0.8"), al="c"); txt("bricklayer", 1240, 430, 92, SOFT, "semi", "c", P("b04:you're not")); head("the one who's having", 1240, 620, 92, TEAL, "c", "b04:you're the one"); head("the house built", 1240, 735, 92, TEAL, "c", "b04:who's having")
def s_hands():
    for _ in on("c01", "c03"):
        claude(960, 330, 130, V("c01", "c02")); head("Claude Code", 960, 620, 150, TEAL, "c", a=V("c01:it's called", "c02"))
        for _ in on("c02", "c03"):
            card(130, 210, 760, 740, "w", P("c02:in a chat"), 26, hard=DEEP); txt("a chat", 510, 300, 62, SOFT, "semi", "c", P("c02:in a chat")); speak("a question", 200, 360, "c02:you ask", "t", "l", 48); speak("some text", 820, 530, "c02:and you get", "w", "r", 48); txt("the rest is up to you", 510, 830, 50, SOFT, "semi", "c", P("c02:what you do"))
            card(1010, 210, 780, 740, "t", P("c02:this one's"), 26, hard=TEAL); txt("this one's got hands", 1400, 300, 62, TEAL, "semi", "c", P("c02:this one's")); S = (("folder-open", "open", "c02:it opens"), ("pencil", "change", "c02:it changes"), ("zap", "start", "c02:it starts"), ("triangle-alert", "read", "c02:it reads"))
            for i, (n, t, c) in enumerate(S): u = -math.pi / 2 + i * math.pi / 2; x, y = 1400 + 230 * math.cos(u), 610 + 195 * math.sin(u); disc(n, x, y, 62, P(c), "w"); txt(t, x, y + 104, 42, INK, "semi", "c", P(c))
            with grp(1400, 610, r=(G.t * 60) % 360 * (G.t > at("c02:and then it tries"))): ic("refresh-cw", 1400, 610, 130, P("c02:and then it tries"), TEAL)
    for _ in on("c03", "c05"):
        q = V("c03", "c03:is called")
        with grp(960, 480, r=(G.t * 70) % 360): ic("refresh-cw", 960, 480, 260, q, TEAL)
        txt("it works in a loop", 960, 760, 84, INK, "semi", "c", q)
        head("an agent", 960, 320, 160, TEAL, "c", "c03:is called"); [thing(n, t, 300 + 440 * i, 560, c, k, 100, 52) for i, (n, t, c, k) in enumerate((("terminal", "terminal", "c03:in the terminal", "t"), ("file-text", "editor", "c03:in your editor", "i"), ("monitor", "app", "c03:in the app", "a"), ("globe", "browser", "c03:or in the", "t")))]
        q = P("c04"); card(420, 800, 1080, 150, "y", q, 22, hard=GOLDD); ic("receipt", 510, 875, 80, q, GOLDD); txt("not in the free plan: check today's price", 580, 892, 46, INK, "semi", a=q)
    for _ in on("c05"):
        term(130, 210, 780, 260, [("c05:type git init", "git init", "$")], "terminal", P("c05"), 60); 
        for i in range(4): p = P(at(("c05:that's the photo", "c05:every time", "c05:you take", "c05:then nothing")[i])); r_ = (-4, 3, -2, 4)[i]; x = 170 + 410 * i; 
        for i in range(4):
            p = P(("c05:that's the photo", "c05:every time", "c05:you take", "c05:then nothing")[i]); x = 180 + 405 * i
            with grp(x + 170, 740, r=(-4, 3, -2, 4)[i], a=p): card(x, 560, 340, 370, "w", 1, 10, hard=DEEP, spring=False); G.c.drawRect(rect(x + 24, 584, 292, 240), fill(0xFFD8EEE9)); app_ = [["pizza"], ["list"], ["coins"], ["check"]][i][0]; ic(app_, x + 170, 704, 130, 1, TEAL); txt(f"photo {i + 1}", x + 170, 892, 44, SOFT, "semi", "c")
        hand("you can always go back", 1350, 390, 92, TEAL, "c", P("c05:then nothing", 1.0))
def s_page():
    for _ in on("d01", "d03"):
        q = V("d01", "d01:build me"); person("nora", 960, 470, 320, q, "glad"); txt("Nora", 960, 720, 72, INK, "semi", "c", q)
        speak("Build me an app to split bills.", 300, 210, "d01:build me", "g", "l", 72); 
        for i, (t, n, c) in enumerate((("accounts", "users", "d02:accounts"), ("passwords", "lock", "d02:passwords"), ("dark mode", "moon", "d02:a dark"), ("4 currencies", "banknote", "d02:four"))): p = P(c); w = wob(i, 7); disc(n, 360 + 400 * i + w[0], 590 + w[1], 100, p, "r"); txt(t, 360 + 400 * i, 760, 54, INK, "semi", "c", p)
        hand("it has to guess, and it guesses big", 960, 930, 88, RED, "c", P("d02:but it has", 1.1)); guess("d01", 960, 560, "what would she get?")
    for _ in on("d03", "d06"):
        card(150, 180, 980, 800, "w", P("d03"), 20, hard=DEEP); txt("SPEC.md", 210, 260, 44, SOFT, "monob", a=P("d03")); grey(210, 340, 820, 4, V("d03", "d03:add a bill"), 84); R = (("What?", "add a bill", "d03:add a bill"), ("", "who paid, who's sharing", "d03:who paid"), ("", "who owes what", "d03:and then"), ("Where?", "on a phone", "d03:on a phone")); [(txt(h_, 210, 360 + 84 * i, 50, TEAL, "semi", a=P(c)), txt(t, 420, 360 + 84 * i, 52, INK, "semi", a=P(c))) for i, (h_, t, c) in enumerate(R)]
        ghost(200, 690, 880, 250, V("d04:what's still", "d05")); guess("d04", 1460, 480, "what's missing?"); card(200, 690, 880, 250, "r", P("d05"), 18, hard=RED); [(cross(260, 752 + 72 * i, 18, P(c), 9), txt(t, 310, 770 + 72 * i, 52, RED, "semi", a=P(c))) for i, (t, c) in enumerate((("no accounts", "d05:no accounts"), ("no payments", "d05:no payments"), ("no splitting by percent", "d05:no splitting")))]
        ic("timer", 1460, 480, 200, P("d05:every line"), TEAL); txt("one hour saved", 1460, 660, 58, TEAL, "semi", "c", P("d05:saves you")); txt("with every line", 1460, 735, 58, TEAL, "semi", "c", P("d05:saves you"))
    for _ in on("d06", "d07"): speak(["Ask me one question at a time,", "until you could write this page."], 200, 260, "d06:ask me", "g", "l", 66); claude(1600, 420, 110, P("d06:then let it")); [speak(t, 1560, 590 + 165 * i, c, "t", "r", 52) for i, (t, c) in enumerate((("Who pays if one of you is away?", "d06:until you"), ("What happens with the odd cent?", "d06:that's a really")))]
    for _ in on("d07"):
        card(180, 190, 1000, 780, "t", P("d07:it's called"), 20, hard=TEAL); txt("CLAUDE.md", 240, 285, 58, TEAL, "monob", a=P("d07:it's called")); [(G.c.drawCircle(290, 400 + 130 * i, 30, fill(WHITE, V("d07:it's called+0.4", c)))) for i, c in enumerate(("d07:always for", "d07:money is", "d07:keep it", "d07:and if you've"))]; [bar(360, 390 + 130 * i, [520, 640, 400, 700][i], 22, 1, "w", V("d07:it's called+0.4", c), 11, edge=False) for i, c in enumerate(("d07:always for", "d07:money is", "d07:keep it", "d07:and if you've"))]; [(ic(n, 290, 400 + 130 * i, 70, P(c), TEAL), txt(t, 360, 420 + 130 * i, 58, INK, "semi", a=P(c))) for i, (t, n, c) in enumerate((("phones first", "smartphone", "d07:always for"), ("money in whole cents", "coins", "d07:money is"), ("keep it short", "scissors", "d07:keep it"), ("whatever you've said twice", "repeat", "d07:and if you've")))]
        ic("house", 1480, 420, 250, P("d07:that's where"), INDIGO); txt("the house rules", 1480, 640, 62, INDIGO, "semi", "c", P("d07:that's where")); txt("read at every start", 1480, 720, 50, SOFT, "semi", "c", P("d07:it reads"))
def s_plan():
    for _ in on("e01", "e03"):
        term(130, 190, 800, 230, [("e01:slash plan", "/plan", "c")], "Claude Code", P("e01"), 62); txt("think first, change nothing", 530, 500, 54, TEAL, "semi", "c", P("e01:that means")); S = ("Set up a server", "Add a database", "Create user tables", "Build a login", "Add sessions", "Write an API", "Build the form", "Style everything", "Add a cache", "Test", "Deploy")
        card(1010, 190, 760, 790, "w", P("e02"), 20, hard=RED); [txt(f"{i + 1}.  {t}", 1060, 262 + 64 * i, 46, mix(INK, SOFT, .3), "semi", a=P(at("e02:with a server") + .13 * i)) for i, t in enumerate(S)]; [person(k, 300 + 200 * i, 720, 150, P(at("e02:for a list") + .12 * i), "oh") for i, k in enumerate(TRIO)]; hand("for three names?", 510, 920, 90, RED, "c", P("e02:for a list+0.5", .9))
    for _ in on("e03", "e05"):
        for _ in on("e03", "e04"): who("nora", None, 420, 480, 340, "e03", "oh", .5); speak(["Is there a", "simpler way?"], 700, 300, "e03:is there", "g", "l", 120); [(chip(s, X, Y, 58, "d", V(at("e03") + .25 + .22 * i, "e03:she's got one")), hand("? ", X + 130, Y - 60, 80, RED, "c", V(at("e03") + .9 + .22 * i, "e03:she's got one"))) for i, (s, X, Y) in enumerate((("server", 860, 300), ("sessions", 1260, 400), ("cache", 900, 540), ("API", 1330, 640), ("deploy", 960, 780), ("tables", 1600, 260)))]; head("one question", 1230, 480, 150, TEAL, "c", a=V("e03:she's got one", "e03:is there")); txt("that always works", 1230, 600, 70, INK, "semi", "c", V("e03:that always", "e03:is there")); txt("always works", 1180, 800, 60, TEAL, "semi", "c", P("e03:is there+0.8"))
        for _ in on("e04"): head("one page, no server", 960, 320, 110, TEAL, "c", "e04:one page"); [thing(n, t, 300 + 440 * i, 600, c, k, 120, 58) for i, (n, t, c, k) in enumerate((("list", "the list", "e04:the list", "t"), ("calculator", "the sum", "e04:the sum", "i"), ("database" if 0 else "download", "saving it", "e04:saving", "a"), ("globe", "online", "e04:putting", "t")))]
    for _ in on("e05", "e07"):
        D = ((0, "list", "the list"), (1, "calculator", "the sum"), (2, "download", "saving"), (3, "globe", "online")); [card(140, 210 + 180 * i, 560, 150, "t" if i == 0 and G.t > at("e05:it works") else "w", P(at("e05") + .1 * i), 20, hard=TEAL if i == 0 else DEEP) or (ic(n, 230, 285 + 180 * i, 80, P(at("e05") + .1 * i), TEAL if i == 0 else SOFT), txt(t, 310, 304 + 180 * i, 56, INK if i == 0 else SOFT, "semi", a=P(at("e05") + .1 * i))) for i, n, t in D]; mark(640, 285, True, P("e05:it works"), 40); 
        phone(900, 180, 420, 790, P("e05:she looks")); typed("pizza", 950, 400, 64, INK, "semi", "e05:she types", 8, True, P("e05:she looks")); G.c.drawRoundRect(rect(934, 330, 352, 100), 16, 16, stroke(TEAL, 5, P("e05:she looks"))); ic("pizza", 1110, 620, 170, P("e05:it works"), TEAL); ic("camera", 1560, 400, 190, P("e05:photo"), INDIGO); txt("photo", 1560, 560, 60, INDIGO, "semi", "c", P("e05:photo")); guess("e06", 1630, 780, "why not all four?")
    for _ in on("e07"):
        for i in range(44): p = P(at("e07") + .02 * i); G.c.drawRoundRect(rect(200, 230 + 16.5 * i, 520 * (.4 + .6 * abs(math.sin(i * 2.3))) * p, 9), 4, 4, fill(mix(SOFT, RED, P("e07:but you'd have")), .62 * p))
        log("s", 200, 225, 520, 740, P("e07"))
        mark(820, 330, False, P("e07:and nobody"), 60); [card(1020 + 380 * (i % 2), 280 + 300 * (i // 2), 320, 240, "t", P(at("e07:if the steps") + .15 * i), 18, hard=TEAL) or [bar(1050 + 380 * (i % 2), 330 + 300 * (i // 2) + 44 * j, 240 * (.5 + .5 * abs(math.sin(i + j))), 16, 1, "w", P(at("e07:if the steps") + .15 * i), 8, edge=False) for j in range(4)] for i in range(4)]; hand("small steps, and you really look", 1390, 950, 72, TEAL, "c", P("e07:you really", .9))
def s_rule():
    for _ in on("f01", "f03"):
        q0 = P("f01"); phone(240, 190, 460, 780, q0); q = P("f01:you can see"); card(280, 300, 380, 90, "d", q0, 16, sw=0, soft=False); ic("pizza", 330, 345, 50, q0, SOFT); txt("$10.00", 380, 362, 46, INK, "semi", a=q0)
        with grp(470, 510, r=9 * q): card(330, 460, 280, 100, "t", q0, 20, sw=0); txt("Save", 470, 528, 54, TEAL, "semi", "c", q0)
        txt("crooked: you see it", 1240, 400, 72, TEAL, "semi", "c", q); ic("eye", 1240, 260, 120, q, TEAL); w_ = P("f01:but you can't"); txt("a missing cent: you don't", 1240, 670, 72, RED, "semi", "c", w_); ic("eye-off", 1240, 525, 120, w_, RED); G.c.drawCircle(470, 740, 56, stroke(RED, 6, w_, [14, 12], -G.t * 20)); txt("1¢", 470, 758, 50, RED, "semi", "c", w_)
        for _ in on("f02"): pass
        q = P("f02:a test"); card(860, 790, 760, 160, "y", q, 20, hard=GOLDD); txt("a test: a program that checks", 1240, 886, 50, INK, "semi", "c", q)
    for _ in on("f03", "f06"):
        for i in range(9): u = P(at("f03:makes three") + .1 * i, .6, io); G.c.drawCircle(lerp(330 + 155 * i, 400 + 560 * (i // 3) + 92 * (i % 3) - 92, u), lerp(330, 480, u), 42, fill(0xFFF2C94C, P(at("f03:nine dollars") + .05 * i))); txt("$1", lerp(330 + 155 * i, 400 + 560 * (i // 3) + 92 * (i % 3) - 92, u), lerp(330, 480, u) + 13, 36, INK, "bold", "c", P(at("f03:nine dollars") + .05 * i))
        [person(k, 400 + 560 * i, 650, 150, P("f03:for three people")) or txt("$3", 400 + 560 * i, 800, 80, TEAL, "bold", "c", P("f03:makes three")) for i, k in enumerate(TRIO)]; chip("test: green", 960, 920, 56, "t", P("f03:and the test") * (1 - P("f05", .3)), icon="check"); head("too easy!", 960, 950, 130, RED, "c", "f05:it's too easy"); guess("f04", 1560, 920, "what's wrong with $9?")
    for _ in on("f06", "f08"):
        txt("not an example", 560, 290, 76, SOFT, "semi", "c", P("f06")); strike("not an example", 560, 290, 76, P("f06:think of a rule"), al="c", color=SOFT); head("a rule", 1380, 300, 140, TEAL, "c", "f06:think of a rule"); q = P("f06:whatever happens")
        for i, (w, k) in enumerate(((300, "t"), (300, "i"), (300, "a"))): p = P(at("f06:all the shares") + .15 * i); card(260 + 466 * i, 440, 456, 130, k, p, 14, soft=False); txt(N3[i], 488 + 466 * i, 528, 62, TONES[k][0], "semi", "c", p)
        p = P("f06:must be"); card(260, 620, 1388, 130, "y", p, 14, hard=GOLDD); txt("the whole bill", 954, 708, 66, INK, "bold", "c", p); hand("always. exactly.", 954, 900, 120, RED, "c", P("f06:exactly the bill", .8)); 
        for _ in on("f07"): pass
        [G.c.drawCircle(300 + 60 * i, 890 + 20 * math.sin(i * 2 + G.t * 2), 20, fill([0xFFE58A7B, 0xFFF0C766, 0xFF7CC0A8][i % 3], P(at("f07:every child") + .05 * i))) for i in range(5)]; [G.c.drawCircle(1380 + 60 * i, 890 + 20 * math.sin(i * 2 + G.t * 2), 20, fill([0xFF7CC0A8, 0xFFE58A7B, 0xFFF0C766][i % 3], P(at("f07:every child") + .05 * i))) for i in range(5)]
    for _ in on("f08"):
        term(160, 200, 1600, 480, [("f08", "npm test", "$"), ("f08:ten dollars", "the shares add up to the bill: $10, by 3", "o"), ("f08:red", "FAILED", "r"), ("f08:expected", "expected  1000", "g"), ("f08:got", "got        999", "r")], "terminal", P("f08"), 52); who("nora", None, 480, 840, 210, "f09", "glad", .4); hand("she knew what has to be true", 1160, 870, 100, TEAL, "c", P("f09:somebody who knew", 1.1))
def s_why():
    for _ in on("g01", "g02"):
        txt("1000 ÷ 3", 960, 300, 130, INK, "bold", "c", P("g01:a thousand")); rich([("333", INK, "bold"), (".333…", RED, "bold")], 960, 480, 150, "c", P("g01:that's three hundred")); ic("scissors", 1010 + 0, 620, 150, P("g01:so it cut"), RED); 
        for i in range(3): p = P(at("g01:three times") + .2 * i); txt("333", 620 + 340 * i, 860, 100, INK, "bold", "c", p); hand("snip", 620 + 340 * i, 950, 60, RED, "c", p)
    for _ in on("g02", "g03"):
        speak("Tell me why, first.", 180, 200, "g02:tell me why", "g", "l", 62); speak("And what would you do?", 180, 380, "g02:what would", "g", "l", 62); q = P("g02:three thirty four"); app(1160, 170, P("g02:it suggests"), ["$3.34" if q > .3 else "$3.33", "$3.33", "$3.33"], col=[TEAL if q > .3 else INK, INK, INK]); marker(1440, 530, 200, 76, q, MARK, .6) if 0 else None
        who("nora", "paid, so she takes it", 620, 720, 230, "g02:that whoever", "calm", .5); G.c.drawCircle(lerp(760, 1560, P("g02:takes the last", 1.0, io)), lerp(700, 505, P("g02:takes the last", 1.0, io)) - 120 * math.sin(math.pi * P("g02:takes the last", 1.0, io)), 34, fill(0xFFF2C94C, V("g02:takes the last", "g02:three thirty four"))); head("= 10.00", 620, 960, 0.1 or 90, TEAL, "c", a=0)
    for _ in on("g03"):
        n = int(5000 * clamp((G.t - at("g03:it tries")) / 1.8)); head(f"{n:,}", 960, 330, 190, TEAL, "c", "g03:it tries"); txt("bills, all green", 960, 430, 64, TEAL, "semi", "c", P("g03:all green"))
        for i in range(200): x, y = 285 + 34.5 * (i % 40), 520 + 44 * (i // 40); G.c.drawRoundRect(rect(x, y, 27, 34), 6, 6, fill(0xFF7CC0A8, clamp((G.t - at("g03:it tries")) * 110 - i) * .9))
        q = P("g04:this test turns"); card(360, 790, 1200, 170, "r" if q > 0 else "t", P("g04"), 22, hard=RED if q > 0 else TEAL); ic("bell-ring", 460, 875, 90, P("g04"), RED if q > 0 else TEAL); txt("the cent's gone again: red" if q > 0 else "it stays there, and keeps watch", 550, 895, 56, RED if q > 0 else TEAL, "semi", a=P("g04"))
def s_diff():
    for _ in on("h01", "h02"):
        p0 = P("h01"); wide = lerp(400, 760, P("h01:too wide", .8, io)); x0 = 960 - wide / 2; phone(720, 190, 480, 780, p0); txt("all bills", 960, 340, 60, INK, "semi", "c", p0); [(card(x0, 440 + 110 * i, wide, 84, "w", p0, 10, hard=RED if wide > 410 else DEEP, soft=False), txt(("pizza", "bread", "taxi")[i], x0 + 30, 497 + 110 * i, 46, INK, "semi", a=p0), txt(("$10.00", "$4.20", "$18.00")[i], x0 + wide - 30, 497 + 110 * i, 46, INK, "semi", "r", p0)) for i in range(3)]; hand("too wide!", 1560, 620, 110, RED, "c", P("h01:too wide", .7)); speak("Narrower, please.", 130, 260, "h01:make it", "g", "l", 50)
    for _ in on("h02", "h07"):
        window(150, 180, 1620, 620, "/diff", P("h02:she types"), dark=True); txt("table.css", 200, 320, 48, 0xFFBFD0CF, "monob", a=P("h02:it shows")); txt("-  width: 760px", 240, 390, 46, 0xFFFF9C8C, "mono", a=P("h02:red is")); txt("+  width: 100%", 240, 450, 46, 0xFF8FE0B5, "mono", a=P("h02:green is")); mark(1660, 360, True, P("h03:that's fine"), 46)
        q = P("h03:and the other"); txt("split.js", 200, 580, 48, 0xFFBFD0CF, "monob", a=q); txt("-  const share = …", 240, 650, 46, 0xFFFF9C8C, "mono", a=q); txt("+  const part = …", 240, 710, 46, 0xFF8FE0B5, "mono", a=q); G.c.drawRoundRect(rect(176, 496, 830, 262), 22, 22, stroke(0xFFFF9C8C, 8, P("h04"))); guess("h04", 1440, 905, "what's it doing there?")
        speak("Why did you change the sum?", 200, 850, "h05:and that's", "g", "l", 50) if G.t < at("h06") else None; q = P("h06"); chip("/rewind", 340, 900, 60, "a", q, f="monob"); arrow(520, 900, 660, 900, P("h06:and then again"), SOFT, 9); chip("only the table, nothing else", 1160, 900, 56, "t", P("h06:only change"))
    for _ in on("h07"):
        txt("red flags", 960, 240, 76, RED, "semi", "c", P("h07:there are five")); F = (("file", "a file you never talked about", "h07:a file"), ("test-tube", "a test that's gone, or softer", "h07:a test"), ("package", "a new package", "h07:a new"), ("key-round", "a key", "h07:a key"), ("layers", "a huge change, for a tiny wish", "h07:and a huge"))
        [(disc(n, 430, 340 + 124 * i, 50, P(c), "r"), txt(t, 520, 360 + 124 * i, 60, INK, "semi", a=P(c))) for i, (n, t, c) in enumerate(F)]; hand("why?", 1590, 640, 190, RED, "c", P("h08:ask why", .6))
def s_door():
    for _ in on("i01", "i02"):
        ic("globe", 960, 400, 320, P("i01"), INDIGO); [ic("user-round", 960 + 620 * math.cos(u) * (1 - .08 * math.sin(G.t * 2 + i)), 500 + 330 * math.sin(u), 90, P(at("i01:once it's") + .07 * i), SOFT) for i, u in enumerate(np.linspace(.8 * math.pi, 2.2 * math.pi, 9))]; head("stop.", 960, 800, 170, RED, "c", a=P("i01:stop"))
    for _ in on("i02", "i04"):
        card(150, 220, 760, 740, "w", P("i02"), 24, hard=RED); disc("key-round", 530, 390, 110, P("i02"), "r"); txt("1. keys", 530, 590, 72, RED, "semi", "c", P("i02:is keys")); txt("everything in the browser", 530, 690, 50, INK, "semi", "c", P("i02:everything that")); txt("can be read by everybody", 530, 760, 50, INK, "semi", "c", P("i02:can be read")); hand("never in there", 530, 890, 90, RED, "c", P("i02:must never", .9))
        card(1010, 220, 760, 740, "w", P("i03"), 24, hard=INDIGO); disc("table", 1390, 390, 110, P("i03"), "i"); txt("2. the database", 1390, 590, 72, INDIGO, "semi", "c", P("i03:is the database")); [(card(1100, 650 + 84 * i, 580, 68, "i" if i == 1 else "d", P("i03:but if you"), 10, soft=False), txt(("Ben's bills", "your bills", "Ida's bills")[i], 1150, 697 + 84 * i, 42, INDIGO if i == 1 else SOFT, "semi", a=P("i03:but if you")), ic("eye" if i == 1 else "lock", 1630, 684 + 84 * i, 44, P("i03:who's allowed"), INDIGO if i == 1 else SOFT)) for i in range(3)]
    for _ in on("i04"): speak(["Look for keys that anyone could see,", "for open tables,", "and for forms that believe everything.", "Give me a list, with the file."], 140, 220, "i04:look for", "g", "l", 54); ic("door-open", 1560, 400, 280, P("i05:but it finds"), RED); txt("the open front door", 1500, 640, 56, RED, "semi", "c", P("i05:but it finds")); txt("no replacement for an expert", 760, 900, 56, SOFT, "semi", "c", P("i05"))
def s_stuck():
    for _ in on("j01", "j04"):
        L = (("It's still broken.", "g", "l", "j01:you say"), ("Now it's fixed.", "t", "r", "j01:it says"), ("It's still broken.", "g", "l", "j01:and it isn't"), ("Now it's fixed!", "t", "r", "j01:and again")); k = 1 - P("j03:so slash clear", .5)
        for i, (t, tn, s, c) in enumerate(L): speak(t, 180 if s == "l" else 900, 200 + 180 * i, c, tn, s, 56, a=P(c) * k)
        guess("j02", 1400, 520, "after the second time?"); chip("/clear", 540, 420, 110, "a", P("j03:so slash clear"), f="monob"); txt("a fresh start", 540, 600, 66, AMBER, "semi", "c", P("j03:a fresh")); q = P("j03:and then one"); card(1010, 200, 760, 760, "w", q, 24, hard=TEAL); txt("one good message", 1390, 290, 56, TEAL, "semi", "c", q); [(num(str(i + 1), 1100, 400 + 140 * i, "t", P(c), 80, 80, 44, r=40), txt(t, 1170, 418 + 140 * i, 50, INK, "semi", a=P(c))) for i, (t, c) in enumerate((("what I did", "j03:this is what i did"), ("what I expected", "j03:this is what i expected"), ("what happened", "j03:this is what happened"), ("tell me the reason first", "j03:tell me the reason")))]; head("not a third time", 1400, 540, 96, RED, "c", a=V("j03", "j03:so slash clear"))
    for _ in on("j04"): claude(560, 420, 150, P("j04")); claude(1360, 420, 110, P("j04:a second"), "a"); ic("eye", 1360, 620, 120, P("j04:is watching"), AMBER); trim(curve(1230, 430, 730, 420), P("j04:is watching"), AMBER, 8); txt("works on its own", 560, 650, 56, TEAL, "semi", "c", P("j04:on its own")); head("no guarantee", 960, 860, 120, RED, "c", a=V("j04:that it's no", "j05")); q = P("j05"); ic("images", 700, 850, 130, q, TEAL); txt("the album, and you", 800, 875, 76, TEAL, "semi", a=q)
def s_quiz(): quiz([("k02", 1, ["Your app adds up hours for a team. You can't", "read the code. Which test do you ask for?"], "k03", "One with a rule", ["All the people together must be exactly the total."], True), ("k04", 2, ["You asked for a blue button, and the diff", "shows a deleted test. What do you do?"], "k05", "Ask why, and go back", ["A button doesn't need that."], True)], "Two questions")
def s_inter(): interview("Have you ever built something with an AI?", [("l02", [("A short page first, ", TEAL, "semi"), ("with what's not included.", INK, "sans")]), ("l02:then i ask", [("A plan, and small steps, ", TEAL, "semi"), ("with a commit after each one.", INK, "sans")]), ("l03", [("Tests with a rule ", TEAL, "semi"), ("that must always be true.", INK, "sans")]), ("l03:i read every", [("Every diff, ", TEAL, "semi"), ("and a question about what I didn't order.", INK, "sans")]), ("l03:and before it", [("Keys and database, ", TEAL, "semi"), ("before it goes online.", INK, "sans")])], tail=("l04:about the cent", "+ the cent"))
def s_try():
    for _ in on("m01", "m04"): [(num(str(i + 1), 250, 300 + 200 * i, "t", P(c), 120, 120, 66, r=60), txt(t, 360, 322 + 200 * i, 66, INK, "semi", a=P(c)), ic(n, 1690, 300 + 200 * i, 100, P(c), TEAL)) for i, (t, n, c) in enumerate((("half a page, and three lines of no", "file-text", "m01:write half"), ("a plan, a simpler way, the first step", "list-checks", "m02"), ("one sentence that's always true", "shield-check", "m03:find one")))]; hand("= your first test", 960, 920, 100, RED, "c", P("m03:and make", .9))
    for _ in on("m04"): who("nora", None, 620, 480, 360, "m04", "glad", .3); G.c.drawCircle(1200, 420 + 8 * math.sin(G.t * 2), 120, fill(0xFFF2C94C, P("m04:so now"))); G.c.drawCircle(1200, 420 + 8 * math.sin(G.t * 2), 120, stroke(GOLDD, 7, P("m04:so now"))); txt("1¢", 1200, 460 + 8 * math.sin(G.t * 2), 110, INK, "bold", "c", P("m04:so now")); head("it's hers now", 1200, 690, 110, TEAL, "c", "m04:so now"); [person(k, 1040 + 320 * i, 850, 150, P("m04:and her friends"), "glad") for i, k in enumerate(("ben", "ida"))]
SCENES = [("a01", s_open, "r"), ("b01", s_house, "r"), ("c01", s_hands, "d"), ("d01", s_page, "r"), ("e01", s_plan, "r"), ("f01", s_rule, "d"), ("g01", s_why, "r"), ("h01", s_diff, "r"), ("i01", s_door, "d"), ("j01", s_stuck, "r"), ("k01", s_quiz, "r"), ("l01", s_inter, "d"), ("m01", s_try, "r")]
