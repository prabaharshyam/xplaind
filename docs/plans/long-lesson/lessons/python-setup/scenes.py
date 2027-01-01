"""Set up Python and run your first file: the drawings. Every message is one that session.sh really prints."""
import math
import numpy as np, skia
import kit
from kit import *
from common import *
import timeline as TL
TITLE = ["Set up Python", "and run your first file"]; SUB = "goof morning"; SIGNS = ["chef-hat", "pencil", "concierge-bell", "inbox"]; NEXT = "Tables with pandas"
CHAPTERS = dict(a="goof morning", b="cook, desk, bell", c="the new cook", d="the desk", e="five lines", f="the wrong drawer", g="the old card", h="three arrows", i="from the bottom", j="whose package?", k="your turn", l="in an interview", m="try it")
kit.PEOPLE.update(tom=(0xFFE8B690, 0xFF3A2A22, 0xFF3E6FA8, "curly"), cook=(0xFFC98E68, 0xFF2B2024, 0xFFB8C4C2, "short"))
L5 = ['from datetime import date', '', 'name = "Tom"', 'print("Goo{} morning, I am", name)', 'print("Today is", date.today())']
def ed(x, y, w, h, a, d, dot=0.0, size=46, title="hello.py", hl=None, ha=0, arr=None, st=72):
    """Tom's editor with the five lines. dot: the mark of an unsaved file."""
    editor(x, y, w, h, title, a)
    if a <= .004: return
    if dot > 0: G.c.drawCircle(x + w / 2 + 84, y + 33, 11 * min(1, dot), fill(WHITE, a))
    with clip(x, y + 64, w, h - 64, 20):
        if hl is not None and ha > 0: G.c.drawRoundRect(rect(x + 16, y + 128 + st * hl - size * 1.02, w - 32, size * 1.4), 8, 8, fill(0xFF2C5A5E, ha))
        for i, t in enumerate(L5): codeline(t.format(d), x + 40, y + 128 + st * i, size, a if arr is None else P(arr[i]))
def cook(x, y, s, a, **k):
    person("cook", x, y, s, a, **k); ic("chef-hat", x, y - s * .56, s * .42, a, INK)
def kitchen(cues, y=330, hot=None):
    """The cook, the desk, the bell and the drawer, side by side."""
    T4 = (("cook", "the cook", "Python", "a"), ("pencil", "the desk", "editor", "i"), ("concierge-bell", "the bell", "terminal", "t"), ("inbox", "the drawer", "folder", "y"))
    for i, ((n, t, s, k), c) in enumerate(zip(T4, cues)):
        x = 300 + 440 * i; p = P(c); f = 1 if hot is None or hot == i else .35
        with grp(a=f):
            if n == "cook": cook(x, y, 230, p)
            else: disc(n, x, y, 115, p, k)
            txt(t, x, y + 200, 62, INK, "semi", "c", p); txt(s, x, y + 270, 50, TONES[k][0] if k != "y" else GOLDD, "semi", "c", p)
def s_open():
    for _ in on("a01", "a06"):
        fx = G.t > at("a02:puts in a d"); ed(130, 180, 1660, 440, P("a01"), "d" if fx else "f", hl=3, ha=P("a02:no problem") * (G.t < at("a03")), size=54, st=66)
        q = P("a01:it says goof"); term(130, 660, 1660, 320, [("a01:it says goof", "python hello.py", "$"), ("a01:it says goof+0.5", "Goof morning, I am Tom", "r"), ("a03", "python hello.py", "$"), ("a03+0.4", "Goof morning, I am Tom", "r"), ("a04", "python hello.py", "$"), ("a04:goof", "Goof morning, I am Tom", "r"), ("a04:he closes", "python hello.py", "$"), ("a04:goof#2", "Goof morning, I am Tom", "r")][:8], "terminal", q, 50) if q > 0 else None
        G.c.drawRoundRect(rect(372, 456, 178, 58), 14, 14, stroke(0xFFFFE566, 7, V("a05", "a06", .8))); guess("a05", 1540, 800, "so why?")
    for _ in on("a06"):
        for _ in on("a06", "a07"): who("tom", "Tom", 560, 460, 360, "a06", "oh", .4); num("?", 1280, 460, "y", P("a06:with one key"), 300, 260, 170, r=40); txt("one key", 1280, 700, 72, INK, "semi", "c", P("a06:with one key"))
        for _ in on("a07"): ic("moon", 960, 330, 190, P("a07"), INDIGO); head("the first evening", 960, 580, 140, INK, "c", "a07:they give up here"); txt("where people give up, and you won't", 960, 690, 60, TEAL, "semi", "c", P("a07:so let's"))
def s_three():
    for _ in on("b01", "b05"):
        for _ in on("b01", "b02"): head("3 things", 960, 520, 220, TEAL, "c", "b01")
        for _ in on("b02"):
            kitchen(("b02:there's a cook", "b03:there's a desk", "b04:and there's a bell", "b05:a drawer"), 380)
            for i in range(3): card(190 + 0, 760 + 64 * i, 220 + 0, 50, "w", P(at("b02:line by line") + .25 * i), 8, soft=False); bar(205, 777 + 64 * i, 180, 14, 1, "a", P(at("b02:line by line") + .25 * i), 7, edge=False)
            card(660, 760, 160, 200, "w", P("b03:where you write"), 12, hard=INDIGO); [bar(682, 796 + 36 * i, [110, 80, 100, 60][i], 13, P(at("b03:where you write") + .2 * i), "i", 1, 6, edge=False) for i in range(4)]; speak("card 7, please!", 1000, 750, "b04:and you say", "t", "l", 42)
    for _ in on("b05"): kitchen(("b05", "b05:the desk", "b05:the bell", "b05:a drawer"), 380); hand("remember this one", 1480, 860, 84, RED, "c", P("b06", .9)); loop(1620, 480, 190, 270, P("b06:remember", .9), RED, 9); [card(1490 + 20 * i, 740 - 0 * i, 180, 44, "w", 0, 8) for i in range(2)]; txt("that's where the cards are kept", 700, 860, 60, GOLDD, "semi", "c", P("b05:that's where the cards"))
def s_cook():
    for _ in on("c01", "c03"):
        cook(960, 400, 260, V("c01", "c02")); head("python.org", 960, 690, 120, TEAL, "c", a=V("c01:you get him", "c02")); txt("the newest one that starts with a 3", 960, 800, 62, INK, "semi", "c", V("c01:take the", "c02"))
        for _ in on("c02"): [(card(150 + 560 * i, 250, 500, 560, "w", P(c), 24, hard=TONES[k][0]), disc(n, 400 + 560 * i, 420, 100, P(c), k), txt(t, 400 + 560 * i, 610, 72, INK, "semi", "c", P(c)), txt(s, 400 + 560 * i, 710, 46, SOFT, "semi", "c", P(at(c) + .5))) for i, (t, s, n, c, k) in enumerate((("Mac", "click through", "laptop", "c02:on a mac", "t"), ("Windows", "the install manager", "monitor", "c02:on windows", "i"), ("Linux", "usually there", "terminal", "c02:and on linux", "a")))]
    for _ in on("c03", "c06"):
        who("tom", "Tom", 350, 390, 280, "c03", "oh" if G.t > at("c03:and a shop") else "calm", .5); term(600, 200, 1180, 250, [("c03:he just types", "python", "$")], "terminal", P("c03:he's on"), 62); q = P("c03:and a shop"); window(600, 500, 1180, 440, "Store", q); ic("store", 870, 740, 220, q, INDIGO); bar(1060, 640, 560, 30, 1, "d", q, 14, edge=False); bar(1060, 700, 420, 30, 1, "d", q, 14, edge=False); chip("Get", 1180, 820, 56, "i", q); guess("c04", 350, 760, "has he broken it?")
        q = P("c05:windows has put"); card(1020, 590, 720, 300, "y", q, 18, hard=GOLDD); txt("no cook here:", 1380, 700, 66, INK, "semi", "c", q); txt("order one over there", 1380, 800, 66, INK, "semi", "c", P("c05:but you can")); txt("not installed yet", 330, 780, 54, TEAL, "semi", "c", P("c05:python isn't"))
    for _ in on("c06", "c09"):
        term(130, 200, 1100, 420, [("c06:python minus", "python --version", "$"), ("c07:python is not", "'python' is not recognized", "r")], "opened this morning", P("c06"), 58); q = P("c08:it gets a list"); card(1300, 200, 470, 560, "w", q, 18, hard=DEEP); txt("who works here", 1535, 280, 46, SOFT, "semi", "c", q); [txt(t, 1535, 370 + 80 * i, 52, INK, "semi", "c", P(at("c08:it gets a list") + .15 * i)) for i, t in enumerate(("git", "node", "code"))]; ghost(1350, 610, 370, 100, P("c08:it's never"), 14); txt("python?", 1535, 680, 52, RED, "semi", "c", P("c08:it's never"))
        ic("sun", 300, 790, 130, P("c08:since this morning"), GOLDD); arrow(420, 790, 760, 790, P("c08:since this morning"), SOFT, 8); cook(900, 800, 200, P("c08:of the new")); txt("came later", 1015, 820, 50, AMBER, "semi", a=P("c08:of the new"))
    for _ in on("c09"): term(260, 200, 1400, 400, [("c09:and open", "python --version", "$"), ("c09:python three", "Python 3.15.2", "g")], "a new window", P("c09"), 76); hand("installed something? open a new window", 960, 830, 104, TEAL, "c", P("c09:if you've installed", 1.3))
def s_desk():
    for _ in on("d01", "d03"):
        for _ in on("d01", "d02"): ed(260, 230, 1400, 520, P("d01"), "f", size=54, st=78); txt("VS Code, free", 960, 880, 76, INDIGO, "semi", "c", P("d01:most people")); loop(1260, 588, 60, 52, P("d01:and tells you") * 0, RED, 6)
        for _ in on("d02"):
            window(150, 190, 620, 760, "first-steps", P("d02:and then you make")); ic("folder-open", 290, 340, 110, P("d02:and then you make"), GOLDD); txt("first-steps", 370, 360, 60, INK, "semi", a=P("d02:first steps")); ic("file", 350, 500, 80, P("d02:and you open"), INDIGO); txt("hello.py", 420, 518, 54, SOFT, "semi", a=P("d02:and you open")); disc("puzzle" if 0 else "plug", 1240, 400, 130, P("d02"), "i"); txt("the Python extension", 1240, 620, 66, INDIGO, "semi", "c", P("d02")); txt("open the whole folder", 1240, 800, 66, GOLDD, "semi", "c", P("d02:and you open"))
    for _ in on("d03", "d05"):
        q = P("d03"); window(400, 190, 1120, 300, "", q); txt("Python: Select Interpreter", 460, 340, 62, INK, "semi", a=q); card(440, 385, 1040, 76, "t", P("d03:which cook"), 10, soft=False); txt("Python 3.15   the one you installed", 470, 438, 46, TEAL, "semi", a=P("d03:which cook"))
        cook(700, 720, 230, P("d03:which cook")); cook(1220, 720, 230, P("d03:there are two")); txt("3.15", 700, 920, 60, TEAL, "bold", "c", P("d03:which cook")); txt("3.9", 1220, 920, 60, SOFT, "bold", "c", P("d04")); mark(850, 660, True, P("d04:everything works"), 44); mark(1370, 660, False, P("d04:and in the other"), 44)
    for _ in on("d05"):
        for _ in on("d05", "d06"): term(150, 220, 1620, 300, [("d05:which python", "which python3", "$")], "on a Mac", P("d05"), 62); [(card(200, 580 + 190 * i, 1520, 150, k, P(c), 20, hard=TONES[k][0]), txt(t, 260, 676 + 190 * i, 50, TONES[k][0], "monob", a=P(c)), txt(s, 1660, 676 + 190 * i, 50, INK, "semi", "r", P(at(c) + 1.2))) for i, (t, s, c, k) in enumerate((("/Library/Frameworks/…", "the new one", "d05:if the answer", "t"), ("/usr/bin/python3", "the old one from Apple", "d05:if it only", "a")))]
        for _ in on("d06"): cook(960, 380, 300, P("d06")); disc("pencil", 420, 560, 120, P("d06:that the desk"), "i"); disc("concierge-bell", 1500, 560, 120, P("d06:and the bell"), "t"); flow(curve(550, 540, 790, 430, -.1), P("d06:that the desk+0.4"), INDIGO, 9, 3, 12); flow(curve(1370, 540, 1130, 430, .1), P("d06:both know"), TEAL, 9, 3, 12); head("one cook", 960, 760, 130, AMBER, "c", "d06")
def s_five():
    for _ in on("e01", "e04"):
        h_ = K(-1, ("e02", 0), ("e02:then there's", 2), ("e02:and then print", 3)) if G.t > at("e02") else None; ed(130, 190, 1660, 480, P("e01"), "f", size=54, st=72, hl=h_, ha=P("e02") * (1 - P("e03", .4)), arr=[f"e01+{.5 + .2 * i:.1f}" for i in range(5)], dot=0)
        [(disc(n, 420 + 540 * i, 810, 84, P(c), k), txt(t, 530 + 540 * i, 830, 56, INK, "semi", a=P(c))) for i, (n, t, c, k) in enumerate((("calendar", "a calendar", "e02:gets a calendar", "t"), ("tag", "a label", "e02:that's a label", "i"), ("megaphone", "say it aloud", "e02:that means say", "a")))] if G.t < at("e03") else None
        q = P("e03"); txt("hello", 960, 860, 150, INK, "bold", "r", q); txt(".py", 965, 860, 150, TEAL, "bold", a=P("e03:the ending's")); txt("a card for the Python cook", 960, 950, 52, TEAL, "semi", "c", P("e03:it tells"))
    for _ in on("e04"):
        for _ in on("e04", "e05"):
            window(200, 210, 1520, 560, "first-steps", P("e04")); ic("file-text", 420, 480, 180, P("e04"), INDIGO); txt("hello.py", 560, 510, 110, INK, "bold", a=P("e04:it hides")); w = tw("hello.py", 110, "bold"); q = P("e04:dot t x t"); marker(560 + w, 420, tw(".txt", 110, "bold") + 10, 120, q, 0xFFF9C7BD, 1); txt(".txt", 562 + w, 510, 110, RED, "bold", a=q); toggle(420, 690, P("e04:switch the endings"), P("e04:switch the endings"), 1.2); txt("show file name extensions", 580, 708, 54, TEAL, "semi", a=P("e04:switch the endings")); ic("timer", 760, 880, 90, P("e04:it takes ten"), SOFT); txt("ten seconds", 830, 900, 62, SOFT, "semi", a=P("e04:it takes ten"))
        for _ in on("e05"): kitchen(("e05:the cook's", "e05:the cook's", "e05:now ring", "e05:the card's"), 400)
def s_folder():
    for _ in on("f01", "f05"):
        term(130, 190, 1660, 380, [("f01", "python hello.py", "$"), ("f02", "can't open file '/home/tom/hello.py'", "r"), ("f02:no such", "No such file or directory", "r")], "terminal", P("f01"), 58); guess("f03", 960, 760, "what's wrong?"); q = P("f04:in the kitchen"); marker(880 + 0, 0, 0, 0, 0)
        thing("cooking-pot", "the kitchen: nothing", 560, 740, "f04:in the kitchen", "r", 100, 56, RED); thing("inbox", "the drawer: hello.py", 1360, 740, "f04:but the card's", "y", 100, 56, GOLDD); under(130 + 36 + 17 * 58 * .6, 434, 58 * .6 * 10, P("f04:it tells you"), 0xFFFFE566, 7)
    for _ in on("f05", "f07"):
        kd = io((G.t - at("f06:c d")) / 1.2); R = [("f05:where am i", "pwd", "$"), ("f05:p w d", "/home/tom", "o"), ("f05:l s", "ls", "$"), ("f05:l s+0.5", "first-steps", "o"), ("f06:c d", "cd first-steps", "$"), ("f06:python hello", "python hello.py", "$")]; term(130, 190, 1000, 640, R, "terminal", P("f05"), 56)
        [(card(1230, 220 + 330 * i, 540, 270, k, P("f05"), 24, hard=TONES[k][0] if k != "y" else GOLDD), txt(t, 1280, 300 + 330 * i, 54, TONES[k][0] if k != "y" else GOLDD, "semi", a=P("f05"))) for i, (t, k) in enumerate((("/home/tom", "d"), ("first-steps", "y")))]; ic("file", 1660, 700, 90, P("f05"), INDIGO); txt("hello.py", 1660, 790, 40, INDIGO, "semi", "c", P("f05")); who("tom", None, 1400, lerp(410, 740, kd), 130, "f05"); hand("you are here", 1610, lerp(450, 640, kd) - 40, 56, RED, "c", V("f05:where am i", "f06", .8)); txt("change directory", 630, 920, 62, TEAL, "semi", "c", P("f06:change directory"))
    for _ in on("f07"): term(160, 200, 1600, 450, [("f07", "python hello.py", "$"), ("f07+0.5", "Goof morning, I am Tom", "g"), ("f07+0.8", "Today is 2027-01-04", "o")], "first-steps", P("f07"), 72); hand("his first program", 800, 800, 130, TEAL, "c", P("f07:that's his first", 1.0)); [ic("sparkles", 1300 + 130 * i, 770 + 40 * math.sin(G.t * 2 + i), 90, P(at("f07:enjoy that") + .15 * i), GOLDD) for i in range(3)]
def s_saved():
    for _ in on("g01", "g02"): ed(130, 200, 1660, 440, P("g01"), "d", dot=1, size=54, st=66, hl=3, ha=P("g01:he's corrected")); term(130, 690, 1660, 260, [("g01:and it still", "python hello.py", "$"), ("g01:and it still+0.5", "Goof morning, I am Tom", "r")], "terminal", P("g01:and it still"), 54)
    for _ in on("g02", "g05"):
        q = P("g04:the new one's", .6); who("tom", None, 330, 330, 240, "g02", "calm", .5); card(560, 230, 520, 320, "w", P("g02:with a pencil"), 16, hard=INDIGO); txt("the desk", 820, 620, 54, INDIGO, "semi", "c", P("g02:with a pencil")); txt("Goo", 640, 420, 96, INK, "bold", a=P("g02:with a pencil")); fx = P("g02:he corrects"); gw = tw("Goo", 96, "bold"); txt("f", 640 + gw, 420, 96, RED, "bold", a=(1 - fx) * P("g02:with a pencil")); txt("d", 640 + gw, 420, 96, TEAL, "bold", a=fx); ic("pencil", 950 + 10 * math.sin(G.t * 9) * (fx < 1), 300, 90, P("g02:with a pencil"), INDIGO); disc("concierge-bell", 1560, 360, 110, P("g02:and then he rings"), "t")
        dr = P("g04:in the drawer", .7, io); card(560, 760, 520, 200, "y", P("g03"), 16, hard=GOLDD); txt("the drawer", 1130, 930, 54, GOLDD, "semi", a=P("g03")); card(600, 720 - 60 * dr, 440, 130, "w", P("g04:the old card"), 12, hard=RED); txt("Goof", 820, 808 - 60 * dr, 80, RED, "bold", "c", P("g04:the old card")); G.c.drawRoundRect(rect(560, 800, 520, 160), 16, 16, fill(MARK, P("g03"))); G.c.drawRoundRect(rect(560, 800, 520, 160), 16, 16, stroke(INK, 4, P("g03"))); bar(770, 870, 100, 20, 1, "n", P("g03"), 10, edge=False); cook(300, 800, 190, P("g03")); flow(curve(410, 810, 550, 840, .1), P("g04"), AMBER, 8, 2, 11); guess("g03", 1520, 760, "where does he look?"); hand("nobody put it away", 1480, 660, 80, RED, "c", P("g04:nobody has", .9))
    for _ in on("g05", "g08"):
        sv = at("g07"); ed(130, 200, 1660, 440, P("g05"), "d", dot=1 - P("g07+0.3", .3), size=54, st=66); loop(960 + 84, 234, 70, 42, V("g06:there's a little", "g07", .8), 0xFFFFE566, 9); arrow(1500, 340, 1130, 250, V("g06:there's a little", "g07"), 0xFFFFE566, 9, .15); txt("not saved yet", 1560, 400, 56, 0xFFFFE566, "semi", "c", V("g06:that dot", "g07"))
        txt("Python reads what's on the disk", 960, 800, 76, INK, "semi", "c", V("g05:python doesn't", "g07")); txt("not what's on your screen", 960, 890, 60, SOFT, "semi", "c", V("g05:it reads", "g07")); 
        for i, t in enumerate(("Ctrl", "S")): p = P(at("g07") + .15 * i); card([150, 360][i], 740, [180, 130][i], 130, "w", p, 20, hard=DEEP); txt(t, [240, 425][i], 826, 60, INK, "bold", "c", p)
        term(560, 670, 1230, 310, [("g07:and now run", "python hello.py", "$"), ("g07:good morning", "Good morning, I am Tom", "g")], "terminal", P("g07:and now run"), 56)
    for _ in on("g08"):
        for _ in on("g08", "g09"): [person(["tom", "asha", "jonas", "divya", "lucas", "boss", "sana"][i], 330 + 210 * i, 420 + 30 * math.sin(G.t * 1.5 + i), 180, P(at("g08:every programmer") + .1 * i), "glad") for i in range(7)]; head("everybody", 960, 740, 150, TEAL, "c", "g08:every programmer"); G.c.drawCircle(960, 860, 24, fill(INK, P("g08:they just"))); txt("they just see the dot sooner", 960, 960, 56, INK, "semi", "c", P("g08:they just"))
        for _ in on("g09"): toggle(480, 430, P("g09:auto save", .6), P("g09"), 2.6); txt("File, Auto Save", 860, 460, 110, INK, "semi", a=P("g09:file auto")); card(560, 700, 800, 190, "y", P("g09:now every"), 18, hard=GOLDD); txt("into the drawer, by itself", 960, 815, 60, INK, "semi", "c", P("g09:now every"))
def s_arrows():
    for _ in on("h01", "h04"):
        term(130, 190, 1660, 470, [("h01:he only", "python", "$"), ("h01:there are three", "", ">"), ("h02:python hello", "python hello.py", ">") if 0 else ("h02:python hello", "python hello.py", ">"), ("h02:and it says", "SyntaxError: invalid syntax", "r")], "terminal", P("h01"), 62); loop(222, 410, 92, 44, V("h01:there are three", "h02", .8), 0xFFFFE566, 8)
        thing("concierge-bell", "$  the bell", 560, 790, "h03:he's not at", "t", 84, 56); cross(560, 790, 100, P("h03:he's not at+0.7"), 12); cook(1240, 830, 160, P("h03:he's standing")); txt(">>>  the kitchen", 1350, 825, 56, AMBER, "semi", a=P("h03:he's standing")); txt("he only speaks Python", 1350, 900, 48, SOFT, "semi", a=P("h03:and the cook"))
    for _ in on("h04"):
        term(160, 190, 1600, 400, [("h04", "2 + 3", ">"), ("h04:five", "5", "g"), ("h04:say exit", "exit()", ">"), ("h04:with two", "", "$")], "python", P("h04"), 64)
        [(card(200 + 800 * i, 680, 720, 260, k, P(c), 22, hard=TONES[k][0]), txt(t, 300 + 800 * i, 840, 100, TONES[k][0], "monob", a=P(c)), txt(s, 880 + 800 * i, 830, 62, INK, "semi", "r", P(c))) for i, (t, s, c, k) in enumerate(((">>>", "the kitchen", "h05", "a"), ("$", "the counter", "h05:between the two", "t")))]; loop(385, 805, 122, 80, P("h06:three arrows", .8), RED, 9)
def s_red():
    for _ in on("i01", "i02"): ic("triangle-alert", 960, 400, 280, P("i01:red text"), RED); head("red text", 960, 720, 170, RED, "c", "i01:red text"); hand("the friendliest thing in the program", 960, 870, 92, TEAL, "c", P("i01:but it's", 1.1))
    for _ in on("i02", "i04"):
        ed(130, 180, 1660, 360, P("i02"), "d", size=46, st=50, hl=4, ha=P("i02:takes a bracket")); cut = P("i02:takes a bracket"); cw = font("mono", 46).measureText("m"); G.c.drawRect(rect(170 + cw * 30 - 2, 180 + 128 + 200 - 46, cw + 6, 62), fill(0xFF2C5A5E, cut)) if cut > 0 else None; hand(")", 170 + cw * 30 + 120 * cut, 510 - 90 * math.sin(math.pi * cut), 90, 0xFFFFE566, "c", cut)
        term(130, 580, 1660, 400, [("i02:nothing happens", "python hello.py", "$"), ("i02:and if there's", '  File "hello.py", line 5', "o"), ("i02:and if there's+0.3", '    print("Today is", date.today()', "o"), ("i02:and if there's+0.5", "         ^", "y" if 0 else "g"), ("i02:and if there's+0.7", "SyntaxError: '(' was never closed", "r")], "terminal", P("i02:nothing happens"), 46, 1.36)
        for c, n, y in (("i03:from the bottom", "1", 894), ("i03:the line above", "2", 800), ("i03:and at the top", "3", 706)): num(n, 1690, y - 16, "y", P(c), 60, 54, 38)
    for _ in on("i04", "i06"):
        term(130, 200, 1660, 500, [("i04", 'print("Good morning, I am", nane)', "o"), ("i04:instead of", "                            ^^^^", "g"), ("i04:name error", "NameError: name 'nane' is not defined.", "r"), ("i04:did you", "Did you mean: 'name'?", "g")], "terminal", P("i04"), 58); hand("how kind!", 960, 880, 140, TEAL, "c", P("i04:did you+0.5", .9)); guess("i05", 1560, 900, "more friendly?")
    for _ in on("i06", "i07"): [(num(str(i + 1), 400, 340 + 210 * i, "y", P(c), 120, 120, 66, r=60), txt(t, 510, 364 + 210 * i, 84, INK, "semi", a=P(c))) for i, (t, c) in enumerate((("the last line first", "i06"), ("then the number", "i06:then the number"), ("then one line higher", "i06:look one line")))]
    for _ in on("i07"):
        R = 290; cx, cy = 560, 560; S = (("write", "pencil", "i07:write a little"), ("save", "download", "i07:save it"), ("run", "zap", "i07:run it"), ("read", "eye", "i07:read what"))
        q = P("i07:and then again"); G.c.drawCircle(cx, cy, R, stroke(mix(TEAL, PAPER, .6), 7, q, [26, 20], -G.t * 30)); sp = (G.t * (2.6 if G.t > at("i08:they just go") else 1.0)); 
        for i, (t, n, c) in enumerate(S): u = -math.pi / 2 + i * math.pi / 2; disc(n, cx + R * math.cos(u), cy + R * math.sin(u), 88, P(c), "tiay"[i]); txt(t, cx + R * math.cos(u) * (1.62 if i % 2 else 1), cy + R * math.sin(u) + (150 if i == 2 else -110 if i == 0 else 20), 54, INK, "semi", "c", P(c))
        [G.c.drawCircle(cx + R * math.cos(sp + k * 2.1), cy + R * math.sin(sp + k * 2.1), 15, fill(TEAL, q)) for k in range(3)]
        txt("a circle", 1450, 420, 90, TEAL, "semi", "c", P("i07:it's a circle")); txt("not fewer mistakes", 1450, 600, 62, SOFT, "semi", "c", P("i08")); txt("just faster round", 1450, 690, 72, TEAL, "semi", "c", P("i08:they just go")); txt("so break it on purpose", 1450, 860, 62, RED, "semi", "c", P("i09"))
def s_pack():
    for _ in on("j01", "j03"):
        disc("package", 960, 330, 140, V("j01", "j02"), "a"); txt("built by other people", 960, 560, 68, INK, "semi", "c", V("j01:that other people", "j02")); 
        q = P("j01:pip install"); editor(260, 680, 1400, 200, "terminal", q); pw = font("mono", 66).measureText("m"); z = P("j02:python minus", .7, io); codeline("python -m ", 330, 812, 66, z); codeline("pip install requests", 330 + pw * 10 * z, 812, 66, q); cook(660, 360, 250, P("j02:this cook")); ic("package", 920, 370, 130, P("j02:this cook"), AMBER); cook(1420, 360, 170, P("j02:not another")); cross(1420, 350, 100, P("j02:not another+0.6"), 12)
    for _ in on("j03", "j04"): speak("But I've just installed it!", 260, 240, "j03:but i've", "w", "l", 84); cook(600, 700, 240, P("j03")); cook(1320, 700, 240, P("j03:it went")); ic("package", 1540, 700, 130, P("j03:it went"), AMBER); txt("you run this one", 600, 900, 50, TEAL, "semi", "c", P("j03:it went")); txt("it went to this one", 1400, 900, 50, RED, "semi", "c", P("j03:it went"))
    for _ in on("j04"): window(260, 200, 1400, 540, "Google Colab", P("j04:then start")); card(330, 320, 1260, 130, "d", P("j04:google colab"), 14, sw=0, soft=False); disc("zap", 400, 385, 40, P("j04:google colab"), "t"); txt('print("Good morning")', 480, 402, 50, INK, "mono", a=P("j04:google colab")); txt("Good morning", 480, 560, 54, TEAL, "monob", a=P("j04:google colab+0.7")); ic("globe", 1480, 620, 130, P("j04:then start"), INDIGO); hand("and later, your own kitchen", 960, 900, 104, AMBER, "c", P("j04:but sooner", 1.1)); ic("laptop", 960, 420, 280, V("j04", "j04:then start"), SOFT)
def s_quiz(): quiz([("k02", 1, ["You've changed a line, but the output stays", "the same. What do you look at first?"], "k03", "The dot: is it saved?", ["Python only reads what's in the drawer."], True), ("k04", 2, ["It says: can't open file.", "What's probably wrong?"], "k05", "The folder", ["You're standing at the wrong drawer."], True)], "Two questions")
def s_inter(): interview("What do you do if it doesn't run?", [("l02", [("The last line of the error, ", TEAL, "semi"), ("then the file and the line.", INK, "sans")]), ("l02:i check that", [("The right folder? ", TEAL, "semi"), ("Is the file saved?", INK, "sans")]), ("l03", [("Which Python is running?", TEAL, "semi")]), ("l03:and i always", [("Packages go in with that same one: ", TEAL, "semi"), ("python -m pip", INK, "mono")])], tail=("l04:that sounds", "calm and in order"))
def s_try():
    for _ in on("m01", "m04"): [(num(str(i + 1), 250, 300 + 200 * i, "t", P(c), 120, 120, 66, r=60), txt(t, 360, 322 + 200 * i, 66, INK, "semi", a=P(c)), ic(n, 1690, 300 + 200 * i, 100, P(c), TEAL)) for i, (t, n, c) in enumerate((("install it, and open a new window", "download", "m01"), ("five lines, with your name", "pencil", "m02:write these"), ("break it, read it, put it back", "triangle-alert", "m03")))]; hand("tonight!", 960, 930, 130, RED, "c", P("m01:tonight", .8) * (G.t > at("m01:tonight")))
    for _ in on("m04"): who("tom", "Tom", 480, 470, 340, "m04", "glad", .4); card(880, 260, 860, 420, "w", P("m04:he's kept"), 14, hard=GOLDD); txt("hello.py", 940, 340, 46, SOFT, "monob", a=P("m04:he's kept")); txt("Goof morning", 1310, 520, 108, INK, "bold", "c", P("m04:goof morning")); hand("where he started", 1310, 830, 100, TEAL, "c", P("m04:where he", .9))
SCENES = [("a01", s_open, "r"), ("b01", s_three, "r"), ("c01", s_cook, "d"), ("d01", s_desk, "r"), ("e01", s_five, "r"), ("f01", s_folder, "d"), ("g01", s_saved, "r"), ("h01", s_arrows, "r"), ("i01", s_red, "d"), ("j01", s_pack, "r"), ("k01", s_quiz, "r"), ("l01", s_inter, "d"), ("m01", s_try, "r")]
