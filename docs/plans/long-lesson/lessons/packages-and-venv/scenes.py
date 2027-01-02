"""Packages and virtual environments: the drawings. Every line in a terminal comes from session.sh."""
import math
import numpy as np, skia
import kit
from kit import *
from common import *
TITLE = ["Packages and", "virtual environments"]; SUB = "the program that broke overnight"; SIGNS = ["package", "cooking-pot", "house", "list-checks"]; NEXT = "What AI cannot do"
CHAPTERS = dict(a="it's right there", b="five boxes", c="one shelf", d="your own kitchen", e="who picks up?", f="locked door", g="the shopping list", h="which number?", i="start to finish", j="the new tool", k="your turn", l="in an interview", m="try it")
kit.PEOPLE.update(nikhil=(0xFFB57F58, 0xFF1E191B, 0xFF2F7F6A, "short"), friend=(0xFFE3B48E, 0xFF5A3524, 0xFFC9674E, "long"))
B5 = [("requests", "t"), ("certifi", "i"), ("charset-normalizer", "a"), ("idna", "r"), ("urllib3", "d")]
FREEZE = ["certifi==2026.11.20", "charset-normalizer==3.5.3", "idna==3.22", "requests==2.34.2", "urllib3==2.8.1"]
MISSING = "No module named 'requests'"
def parcel(x, y, w, h, a, tone="t", label="", size=36):
    """A cardboard box with tape and a label."""
    if a <= .004: return
    k, f = TONES[tone]
    with pop(x + w / 2, y + h / 2, a): G.c.drawRoundRect(rect(x, y, w, h), 10, 10, fill(f, a)); G.c.drawRoundRect(rect(x, y, w, h), 10, 10, stroke(k, 5, a)); G.c.drawRect(rect(x + w * .42, y + 3, w * .16, h * .30), fill(mix(f, k, .35), a)); line(x, y + h * .30, x + w, y + h * .30, a, mix(f, k, .35), 4)
    txt(label, x + w / 2, y + h * .76, size, INK, "semi", "c", a); log("b", x, y, w, h, a)
def jar(x, y, h, a, n, tone="t", dy=0):
    """A jar of pandas with its number on the lid; x, y is the middle of its foot."""
    if a <= .004: return
    w = h * .72; k, f = TONES[tone]; y += dy
    with pop(x, y - h / 2, a): G.c.drawRoundRect(rect(x - w / 2, y - h * .82, w, h * .82), h * .12, h * .12, fill(f, a)); G.c.drawRoundRect(rect(x - w / 2, y - h * .82, w, h * .82), h * .12, h * .12, stroke(k, 6, a)); G.c.drawRoundRect(rect(x - w * .42, y - h, w * .84, h * .2), 8, 8, fill(k, a))
    txt("pandas", x, y - h * .44, h * .17, INK, "semi", "c", a, 0); txt(n, x, y - h * .14, h * .28, k, "bold", "c", a, 0); log("b", x - w / 2, y - h, w, h, a)
def shelf(x, y, w, a, color=DEEP): line(x, y, x + w, y, a, color, 14); [line(x + d, y, x + d, y + 46, a, color, 9) for d in (40, w - 40)]
def room_(x, y, w, h, a, name="", tone="t", mono=True):
    """A kitchen: four walls with a name over the door."""
    if a <= .004: return
    k, f = TONES[tone]; G.c.drawRoundRect(rect(x, y, w, h), 24, 24, fill(mix(f, WHITE, .5), a)); G.c.drawRoundRect(rect(x, y, w, h), 24, 24, stroke(k, 7, a)); txt(name, x + 30, y + 64, 46, k, "monob" if mono else "semi", a=a); log("b", x, y, w, h, a)
def home(x, y, s, a, name="", tone="d", hot=0.0, has=True):
    """A house on the street; its door opens when it is the one that answers."""
    if a <= .004: return
    k, f = TONES[tone]; k = mix(k, TEAL, 0) if tone != "d" else SOFT
    with pop(x, y - s / 2, a):
        p = skia.Path(); p.moveTo(x - s * .5, y); p.lineTo(x - s * .5, y - s * .55); p.lineTo(x, y - s); p.lineTo(x + s * .5, y - s * .55); p.lineTo(x + s * .5, y); p.close(); G.c.drawPath(p, fill(mix(f, MARK, hot * .55), a)); pp = stroke(k, 7, a); pp.setStrokeJoin(skia.Paint.kRound_Join); G.c.drawPath(p, pp); G.c.drawRoundRect(rect(x - s * .13, y - s * .36, s * .26, s * .36), 6, 6, fill(mix(k, GOLD, hot), a))
    txt(name, x, y + 52, 38, INK if tone != "d" else SOFT, "monob", "c", a); log("b", x - s / 2, y - s, s, s, a)
def street(y, a): line(150, y, 1770, y, a, HAIR, 12)
def chart(x, y, w, h, c):
    """Nikhil's chart growing in its window."""
    a = P(c); window(x, y, w, h, "chart.py", a)
    for i, v in enumerate((.35, .5, .42, .66, .78, .95)): vbar(x + 60 + (w - 120) / 6 * i, y + h - 50, (w - 120) / 6 - 24, (h - 170) * v, P(at(c) + .35 + .1 * i, .7), "ty"[i == 5], a)
def s_open():
    for _ in on("a01", "a02"): waiting(760, 240, 900, 620, V("a01", "a01:it drew him"), "?", 20, 110); w = lerp(0, 1, P("a01:then he closed", .6, io)); who("nikhil", "Nikhil", 420, 470, 300, "a01", "glad", .5); chart(760, 240, 900, 620, "a01:it drew him"); G.c.drawRect(rect(740, 220, 960, 680), fill(PAPER, .75 * w)); ic("moon", 1230, 520, 260, P("a01:then he closed"), INDIGO)
    for _ in on("a02", "a05"):
        for _ in on("a02", "a03"): ic("sun", 400, 300, 150, P("a02"), GOLDD); txt("the same program", 530, 322, 62, INK, "semi", a=P("a02:the same program")); txt("not one letter changed", 1120, 322, 62, TEAL, "semi", a=P("a02:he hasn't changed"))
        term(160, 420 if G.t < at("a03") else 420, 1600, 260, [("a02:the same program", "python3 chart.py", "$"), ("a02:no module", "ModuleNotFoundError: " + MISSING, "r")], "terminal", P("a02"), 46)
        who("nikhil", None, 300, 270, 210, "a03", "oh", .5); speak("But I installed it. Yesterday!", 430, 190, "a03", "w", "l", 60); parcel(560, 760, 280, 190, P("a03:it's really there"), "t", "requests", 46); tick(880, 850, 34, P("a03:it's really there", .5)); guess("a04", 1400, 850, "how can both be true?")
    for _ in on("a06"):
        [waiting(150 + 550 * i, 500, 520, 170, V("a06:nearly every", at("a06:just in different") + .5 + .35 * i)) for i in range(3)]
        txt("the same mistake", 960, 290, 88, INK, "bold", "c", P("a06:nearly every")); hand("just in different clothes", 960, 410, 96, INDIGO, "c", P("a06:just in different", .9)); [(card(150 + 550 * i, 500, 520, 170, k, P(at("a06:just in different") + .5 + .35 * i), 18, hard=TONES[k][0]), txt(s, 410 + 550 * i, 603, 44, TONES[k][0], "semi", "c", P(at("a06:just in different") + .5 + .35 * i))) for i, (s, k) in enumerate((("No module named…", "r"), ("the wrong version", "a"), ("works here, not there", "i")))]; ic("moon", 560, 840, 130, P("a06:you'll save"), INDIGO); txt("whole evenings, saved", 1040, 862, 72, TEAL, "semi", "c", P("a06:whole evenings"))
    for _ in on("a05", "a06"):
        p1, p2 = P("a05:there are two"), P("a05:there are two+0.3"); home(600, 720, 380, p1, "python", "t"); home(1300, 720, 380, p2, "python", "d"); r = math.sin(G.t * 36) * 5 * (G.t > at("a05:the wrong one")); ic("phone", 1300 + r, 230, 110, P("a05:the wrong one"), RED); hand("the wrong one answered", 960, 930, 100, RED, "c", P("a05:the wrong one", 1.0))
def s_boxes():
    for _ in on("b01", "b02"):
        waiting(1210, 250, 300, 300, V("b01:somebody wanted to talk", "b01:somebody wanted to work"), "?", 150, 90)
        for i, (t, d, n, c) in enumerate((("requests", "talks to websites", "globe", "b01:somebody wanted to talk"), ("pandas", "works with tables", "table", "b01:somebody wanted to work"))): x = 560 + 800 * i; disc(n, x, 400, 150, P(c), "ti"[i]); txt(t, x, 660, 84, INK, "bold", "c", P(c + "+0.3")); txt(d, x, 750, 54, SOFT, "semi", "c", P(c + "+0.5"))
    for _ in on("b02", "b03"):
        waiting(1230, 320, 300, 300, V("b02:in a big warehouse", "b02:you send somebody"), "?", 150, 90)
        room_(150, 260, 820, 560, P("b02:in a big warehouse"), "PyPI", "i"); [parcel(200 + 185 * (i % 4), 400 + 130 * (i // 4), 150, 100, P(at("b02:in a big warehouse") + .05 * i), "tiard"[(i * 3) % 5]) for i in range(12)]; disc("user", 1380, 470, 150, P("b02:you send somebody"), "y"); txt("pip", 1380, 730, 110, INK, "monob", "c", P("b02:that's pip")); arrow(1210, 470, 1000, 470, P("b02:you send somebody"), SOFT, 9)
    for _ in on("b03", "b06"):
        waiting(130, 500, 310, 220, V("b03:pip install", "b03:comes back"), "?", 20, 70); waiting(466, 500, 1324, 220, V("b03:he isn't", at("b04:carrying five") - .2), "?", 20, 90)
        term(150, 190, 1620, 210, [("b03:pip install", "pip install requests", "$")], "terminal", P("b03"), 56)
        for i, (n, k) in enumerate(B5): c = "b03:comes back" if i == 0 else at("b04:carrying five") - .35 + .16 * i; u = P(c, .8, io); parcel(lerp(1900, 130 + 336 * i, u), 500, 310, 220, min(1, u * 3), k, n, 29 if len(n) > 10 else 46)
        guess("b04", 960, 860, "why five?")
        for i, (t, c) in enumerate((("the one you asked for", "b05"), ("encryption", "b05:one for the enc"), ("strange letters", "b05:one for strange"), ("web addresses", "b05:one for web"), ("the connection", "b05:one for the conn"))): txt(t, 285 + 336 * i, 780, 32 if i == 0 else 40, TEAL if i == 0 else SOFT, "semi", "c", P(c))
        b = P("b05:people call them"); brace(470, 1790, 820, b, 24, INDIGO, True, 6) if b > .02 else None; txt("dependencies", 1130, 900, 64, INDIGO, "semi", "c", b)
    for _ in on("b06"): waiting(560, 640, 800, 150, V("b06", "b06:where does he"), "?", 20, 70); parcel(760, 260 + 14 * math.sin(G.t * 2), 400, 280, P("b06"), "t", "requests", 64); head("Where does he put them?", 960, 740, 130, INK, "c", "b06:where does he")
def s_shelf():
    for _ in on("c01", "c02"): room_(300, 200, 1320, 660, P("c01:there's one kitchen"), "one kitchen", "a", False); shelf(480, 650, 960, P("c01:and one shelf")); [(thing(n, t, 640 + 320 * i, 470, at("c01:there's room") + .2 * i, k, 70, 44)) for i, (n, t, k) in enumerate((("coffee", "coffee", "a"), ("leaf", "tea", "t"), ("soup", "soup", "r")))]; waiting(480, 400, 960, 250, V("c01:there's one kitchen", "c01:and one shelf"), "?", 20, 110); [waiting(550 + 320 * i, 390, 180, 230, V("c01:and one shelf", at("c01:there's room") + .2 * i)) for i in range(3)]; txt("one jar of each", 960, 800, 62, AMBER, "semi", "c", P("c01:exactly one jar"))
    for _ in on("c02", "c05"):
        waiting(1350, 240, 420, 420, V("c02:the first one", "c02:the second one"), "?", 24, 110); waiting(852, 400, 216, 300, V("c02:the first one", "c02:it needs pandas"), "?", 20, 70)
        for i, (t, n, c, c2) in enumerate((("the old project", "2", "c02:the first one", "c02:it needs pandas"), ("the new project", "3", "c02:the second one", "c02:and it needs"))):
            x = 360 + 1200 * i; bad = i == 0 and G.t > at("c04:and the old one is"); good = i == 1 and G.t > at("c04:the new project's"); card(x - 210, 240, 420, 420, "r" if bad else "t" if good else "w", P(c), 24, hard=RED if bad else TEAL if good else DEEP); ic("folder", x, 360, 130, P(c), RED if bad else TEAL if good else DEEP); txt(t, x, 510, 50, INK, "semi", "c", P(c)); txt(f"needs pandas {n}", x, 590, 44, SOFT, "semi", "c", P(c2)); mark(x + 190, 260, not bad, P("c04:and the old one is" if i == 0 else "c04:the new project's"), 42)
        shelf(680, 700, 560, P("c02:the first one")); g = io((G.t - at("c04:pip takes")) / .9); jar(960 - 420 * g * 0, 700, 300, P("c02:it needs pandas") * (1 - g), "2", "i", -160 * g); k2 = io((G.t - at("c04:and puts the new")) / .9); jar(960, 700, 300, k2, "3", "t", -160 * (1 - k2)); guess("c03", 960, 890, "what happens to the old one?"); hand("he'll notice in three weeks", 960, 900, 92, RED, "c", P("c04:and he'll only", 1.0))
    for _ in on("c05", "c06"):
        waiting(200, 500, 640, 330, V("c05:a year from now", "c05:the program is"), "?", 22, 110)
        ic("calendar", 360, 300, 150, P("c05:a year from now"), INDIGO); txt("a year later", 480, 320, 64, INDIGO, "semi", a=P("c05:a year from now")); card(200, 500, 640, 330, "w", P("c05:the program is"), 22, hard=TEAL); ic("file", 340, 660, 130, P("c05:the program is"), TEAL); txt("the program", 440, 640, 56, INK, "semi", a=P("c05:the program is")); txt("the same", 440, 720, 60, TEAL, "bold", a=P("c05:the program is the same"))
        card(1000, 500, 720, 330, "w", P("c05:he installs"), 22, hard=RED); [parcel(1040 + 220 * i, 560, 190, 130, P(at("c05:he installs") + .15 * i), "tia"[i], ["v2", "v5", "v1"][i] if G.t < at("c05:but everything") else ["v3", "v6", "v4"][i], 44) for i in range(3)]; txt("everything around it: changed", 1360, 780, 46, RED, "semi", "c", P("c05:but everything"))
    for _ in on("c06"): head("Stop sharing", 960, 480, 180, INK, "c", "c06:you'd stop"); head("the shelf", 960, 690, 180, TEAL, "c", "c06:you'd stop+0.5")
def s_kitchen():
    for _ in on("d01", "d02"):
        waiting(380, 770, 880, 120, V("d01:its own kitchen", "d01:a virtual"), "?", 20, 70)
        for i in range(3): room_(180 + 540 * i, 300, 480, 380, P(at("d01:every project gets") + .2 * i), f"project {i + 1}", "tia"[i], False); ic("cooking-pot", 420 + 540 * i, 530, 170, P(at("d01:its own kitchen") + .2 * i), TONES["tia"[i]][0])
        txt("virtual environment", 820, 850, 88, TEAL, "bold", "c", P("d01:a virtual")); ic("folder", 1480, 820, 110, P("d01:but it's only"), GOLDD)
        txt("a folder", 1480, 940, 50, GOLDD, "semi", "c", P("d01:but it's only"))
    for _ in on("d02", "d05"):
        waiting(420, 580, 1080, 380, V("d02", "d02:build me a"), "?", 24, 110); waiting(140, 620, 1640, 230, V("d04", "d04:and look at the"), "?", 18, 90)
        term(140, 190, 1640, 340, [("d02:python three", "python3 -m venv .venv", "$"), ("d04:source", "source .venv/bin/activate", "$")], "terminal", P("d02"), 54)
        b = V("d02:build me a", "d03"); txt("build me a kitchen", 560, 650, 62, TEAL, "semi", "c", b); txt("call it .venv", 1180, 650, 62, INDIGO, "semi", "c", V("d02:and call it", "d03"))
        q = V("d03", "d04"); room_(420, 580, 1080, 380, q, ".venv", "t"); ic("terminal", 640, 800, 120, V("d03:there's a python", "d04"), TEAL); txt("its own Python", 640, 910, 46, INK, "semi", "c", V("d03:there's a python", "d04")); shelf(880, 800, 500, V("d03:and an empty", "d04")); txt("an empty shelf", 1130, 910, 46, INK, "semi", "c", V("d03:and an empty", "d04"))
        q = P("d04:and look at the"); term(140, 620, 1640, 230, [], "terminal", q, 64) if q > 0 else None; marker(176, 742, 290, 74, P("d04:it says venv"), 0xFFFFE566, 1); txt("(.venv)", 190, 800, 64, INK if G.t > at("d04:it says venv") + .2 else NTEXT, "monob", a=q); txt("$", 500, 800, 64, 0xFF7FD6C6, "monob", a=q); hand("you're in your kitchen", 960, 950, 84, TEAL, "c", P("d04:so you can always", .9))
    for _ in on("d05", "d06"):
        waiting(980, 230, 790, 590, V("d05", "d05:the second project"), "?", 24, 110)
        for i, (t, k, c) in enumerate((("project 1", "t", "d05"), ("project 2", "i", "d05:the second project"))):
            x = 150 + 830 * i; room_(x, 230, 790, 590, P(c), t, k, False); shelf(x + 60, 560, 670, P(c)); jar(x + 640, 560, 210, P("d05:pandas two" if i == 0 else "d05:pandas three"), "23"[i], k)
        [parcel(225 + 98 * i, lerp(150, 462, P(at("d05:the five boxes") + .15 * i, .7, io)), 84, 92, P(at("d05:the five boxes") + .15 * i), k) for i, (n, k) in enumerate(B5)]; txt("requests and its four", 440, 690, 44, SOFT, "semi", "c", P("d05:the five boxes+0.8")); hand("they never meet", 960, 930, 100, TEAL, "c", P("d05:and they never", .8))
    for _ in on("d06"):
        waiting(420, 680, 1080, 140, V("d06", "d06:a few seconds"), "?", 20, 70)
        term(200, 240, 1520, 340, [("d06:delete the folder", "rm -rf .venv", "$"), ("d06:build a new", "python3 -m venv .venv", "$")], "terminal", P("d06"), 54); ic("timer", 620, 750, 120, P("d06:a few seconds"), TEAL); txt("a few seconds, and nothing's broken", 720, 772, 62, TEAL, "semi", a=P("d06:a few seconds"))
def s_street():
    X = [640, 1030, 1420]; N = ["/usr/local/bin", "/usr/bin", "/bin"]
    for _ in on("e01", "e02"): term(260, 300, 1400, 230, [("e01", "source .venv/bin/activate", "$")], "terminal", P("e01"), 62); head("What does it really do?", 960, 720, 120, INK, "c", "e01:this is the most")
    for _ in on("e02", "e07"):
        [waiting(x - 150, 340, 300, 300, V("e02", at("e02:it has a list") + .2 * i), "?", 20, 90) for i, x in enumerate(X)]
        nw = P("e04:it puts a new", .9) * (1 - P("e06:the new house", .6)); t = G.t; street(640, P("e02")); k2 = at("e05") - .1
        for i, x in enumerate(X): home(x, 640, 300, P(at("e02:it has a list") + .2 * i), N[i], "d", P("e02:and the first one", .4) * (i == 1) * (1 - P("e04", .4)))
        home(250, 640, 300, nw, ".venv/bin", "t", P("e05:your python", .4) * nw)
        if t < at("e04"): px = K(X[0] - 170, ("e02:and it knocks", 640, .7), ("e02:and the first one", 1030, .8)); dy = 0; a = P("e02:your computer walks")
        else: px = K(60, ("e05:knocks there first", 250, .9)) if t > at("e05") - .2 else 1030; a = V("e04", at("e04") + .4) if t < at("e05") else P("e05") * (1 - P("e06", .4))
        disc("laptop", px, 830, 62, a, "y"); txt("?", px + 96, 800, 70, RED, "bold", a=a * (V("e02:and it knocks", "e02:and the first one") if t < at("e04") else 0)); 
        speak("Yes!", 1110, 250, "e02:that says yes", "t", "l", 52, a=V("e02:that says yes", "e04")); hand("gets the job", 1310, 850, 72, TEAL, "c", V("e02:gets the job", "e03", .7)); txt("no boxes here", 1330, 850, 56, RED, "semi", "c", V("e03:and its shelf", "e04")) if t > at("e03") else None
        speak("Yes!", 330, 250, "e05:your python", "t", "l", 52, a=V("e05:your python", "e06")); [parcel(360 + 116 * i, 850, 100, 86, V(at("e05:there's your shelf") + .1 * i, "e06"), k) for i, (n, k) in enumerate(B5)]; shelf(350, 942, 590, V("e05:there's your shelf", "e06")); hand("only for that one window", 960, 860, 92, RED, "c", P("e06:for that one", .9))
    for _ in on("e07", "e10"):
        waiting(150, 520, 1620, 330, V("e07", "e08"), "?", 18, 110); waiting(1070, 300, 680, 610, V("e09", "e09:and there's"), "?", 18, 110)
        who("nikhil", None, 290, 320, 230, "e07", "calm" if G.t < at("e09") else "glad", .6); guess("e07", 760, 320, "what did Nikhil do?"); rows_ = [("e08:he opened", "a new window"), ("e08:and he forgot", "no activate")]
        for i, (c, s) in enumerate(rows_): q = V(c, "e09"); chip(s, 720 + 520 * i, 320, 60, "wr"[i], q)
        if G.t < at("e09") - .1: term(150, 520, 1620, 330, [("e08:he opened", "python3 chart.py", "$"), ("e08:it told the truth", "ModuleNotFoundError: " + MISSING, "r")], "a new window", P("e08"), 46); hand("it told the truth", 960, 960, 92, RED, "c", P("e08:it told the truth", .8))
        else: term(150, 520, 860, 390, [("e09:activate", "source .venv/bin/activate", "$"), ("e09:and there's", "python chart.py", "$")], "the same window", P("e08"), 42); chart(1070, 300, 680, 610, "e09:and there's")
    for _ in on("e10"):
        waiting(980, 225, 620, 110, V("e10:no module", "e10:don't install"), "?", 20, 70); waiting(300, 640, 1320, 290, V("e10:no module", "e10:which python"), "?", 18, 110)
        speak("No module named…", 200, 210, "e10:no module", "r", "l", 62); txt("installing it again", 1290, 300, 58, INK, "semi", "c", P("e10:don't install")); strike("installing it again", 1290, 300, 58, P("e10:don't install+0.5", .5), al="c"); head("Who am I talking to?", 960, 530, 130, TEAL, "c", "e10:who am i"); term(300, 640, 1320, 290, [("e10:which python", "which python", "$"), ("e10:and it gives", "/home/nikhil/chart/.venv/bin/python", "y")], "terminal", P("e10:which python"), 46)
def s_locked():
    for _ in on("f01", "f03"):
        txt("you can't come in", 960, 740, 90, RED, "semi", "c", V("f01:your computer+0.4", "f01:you type")); waiting(560, 590, 800, 360, V("f01:you type", "f02:that shelf belongs"), "?", 24, 110)
        ic("lock", 960, 500, 260, V("f01:your computer", "f01:you type"), RED); term(150, 210, 1620, 300, [("f01:you type", "pip install requests", "$"), ("f01:it says", "error: externally-managed-environment", "r")], "terminal", P("f01:you type"), 54); room_(560, 590, 800, 360, P("f02:that shelf belongs"), "the computer's own shelf", "r", False); ic("lock", 1240, 800, 130, P("f02:that shelf belongs"), RED); shelf(620, 840, 480, P("f02:that shelf belongs")); [ic(n, 700 + 150 * i, 770, 90, P(at("f02:it cooks") + .15 * i), DEEP) for i, n in enumerate(("cog", "wifi", "printer"))]; hand("a favour!", 340, 780, 110, TEAL, "c", P("f02:but it's a favour", .8)); hand("parts can stop working", 1590, 780, 50, RED, "c", P("f02:parts of your system", .8))
    for _ in on("f03"):
        waiting(360, 650, 1200, 290, V("f03:break system", "f04:build a kitchen"), "?", 18, 110)
        txt("there's a way to do it anyway", 960, 420, 76, SOFT, "semi", "c", V("f03:there's a way", "f03:break system")); card(360, 250, 1200, 200, "r", P("f03:break system"), 100, hard=RED); txt("--break-system-packages", 960, 375, 72, RED, "monob", "c", P("f03:break system")); 
        cross(960, 350, 110, P("f04:then don't press", .6), 20); hand("don't press it", 960, 560, 100, RED, "c", P("f04:then don't press", .8)); term(360, 650, 1200, 290, [("f04:build a kitchen", "python3 -m venv .venv", "$"), ("f04:it's two lines", "source .venv/bin/activate", "$")], "terminal", P("f04:build a kitchen"), 50)
def s_list():
    for _ in on("g01", "g03"):
        waiting(1430, 250, 260, 260, V("g01", "g01:to a friend"), "?", 130, 80); waiting(360, 640, 1200, 230, V("g01:so he sends", "g02"), "?", 18, 90)
        who("nikhil", "Nikhil", 360, 380, 260, "g01", "calm", .6); who("friend", "a friend", 1560, 380, 260, "g01:to a friend", "oh" if G.t > at("g01:and what does") else "calm", -.6); u = io((G.t - at("g01:so he sends")) / 1.0); [ic("file", lerp(560, 1340, u), 370, 130, P("g01:so he sends"), TEAL)]; arrow(540, 480, 1370, 480, P("g01:so he sends"), HAIR, 7); txt("chart.py", lerp(560, 1340, u), 290, 42, TEAL, "monob", "c", P("g01:so he sends"))
        term(360, 640, 1200, 230, [("g02:no module", "ModuleNotFoundError: " + MISSING, "r")], "her terminal", P("g02"), 38); hand("she needs a shopping list", 960, 960, 88, TEAL, "c", P("g02:so he has to", .9))
    for _ in on("g03", "g06"):
        term(140, 190, 1000, 250, [("g03:pip freeze", "pip freeze > requirements.txt", "$")], "his terminal", P("g03"), 44); window(1200, 190, 580, 560, "requirements.txt", P("g03:it's called req")); 
        grey(1240, 322, 490, 5, V("g03:it's called req", "g03:writes down"), 82, 26); waiting(140, 490, 1000, 320, V("g03", "g03:and two lines"), "?", 18, 110)
        for i, l in enumerate(FREEZE): q = P(at("g05") + .12 * i) if G.t >= at("g04") else 0; mine = i == 3; marker(1226, 296 + 82 * i, 528, 58, P("g05:the one that", .5) * mine + P("g05:and the four", .5) * (not mine), MARK if mine else 0xFFDCD9F5, 1); txt(l, 1240, 340 + 82 * i, 31, INK, "mono", a=P(at("g03:writes down") + .25 * i) if G.t < at("g04") - .3 or G.t > at("g05") - .1 else 1)
        term(140, 490, 1000, 320, [("g03:and two lines", "python3 -m venv .venv", "$"), ("g03:she's got the same", "pip install -r requirements.txt", "$")], "her terminal", P("g03:and two lines"), 44); guess("g04", 640, 890, "he chose one. how many lines?"); txt("1 he chose + 4 that came along", 640, 910, 54, INK, "semi", "c", V("g05:the one that", "g05:with a real")); hand("50 lines: which ones did you choose?", 760, 920, 76, RED, "c", P("g05:with a real", .9))
    for _ in on("g06"):
        for _ in on("g06", "g07"):
            waiting(1000, 220, 720, 700, V("g06:a short one", "g06:and a long one"), "?", 24, 110); doc_ = (("the short one", "you write it", "pen-line", "t", "g06:a short one"), ("the long one", "a tool writes it", "lock", "i", "g06:and a long one"))
            for i, (t, s, n, k, c) in enumerate(doc_): x = 200 + 800 * i; card(x, 220, 720, 700, "w", P(c), 24, hard=TONES[k][0]); disc(n, x + 120, 340, 66, P(c), k); txt(t, x + 220, 330, 56, INK, "semi", a=P(c)); txt(s, x + 220, 392, 42, TONES[k][0], "semi", a=P(c + "+0.4"))
            txt("requests", 270, 540, 58, INK, "mono", a=P("g06:i need")); [txt(l, 1060, 520 + 74 * i, 40, INK, "mono", a=P(at("g06:with every") + .12 * i)) for i, l in enumerate(FREEZE)]; chip("lock", 1600, 860, 60, "i", P("g06:that one's called"), f="monob")
        for _ in on("g07"): waiting(500, 655, 920, 110, V("g07:the kitchen itself", "g07:it's big"), "?", 20, 70); room_(620, 210, 680, 400, P("g07:the kitchen itself"), ".venv", "a"); ic("cooking-pot", 960, 430, 190, P("g07:the kitchen itself"), AMBER); txt("big, and only for his computer", 960, 720, 64, INK, "semi", "c", P("g07:it's big")); cross(1330, 240, 56, P("g07:so dot venv", .5), 15); txt(".venv stays out of Git", 960, 870, 92, RED, "bold", "c", P("g07:so dot venv"))
def s_numbers():
    for _ in on("h01", "h05"):
        [waiting(200, 200 + 200 * i, 1520, 170, V("h02", c), str(i + 1), 22) for i, c in enumerate(("h02:just pandas", "h02:two equals", "h02:at least"))]
        W3 = (("pandas", "whatever's newest today", "a", "h02:just pandas", "h02:whatever's newest"), ("pandas==2.3.3", "exactly this one", "t", "h02:two equals", "h02:exactly this"), ("pandas>=2.2,<3", "at least 2.2, below 3", "i", "h02:at least", "h02:but below"))
        for i, (c_, t, k, a1, a2) in enumerate(W3): y = 200 + 200 * i; win = i == 1 and G.t > at("h04"); card(200, y, 1520, 170, "t" if win else "w", P(a1), 22, hard=TONES[k][0]); txt(c_, 260, y + 106, 62, TONES[k][0], "monob", a=P(a1)); txt(t, 920, y + 104, 56, INK, "semi", a=P(a2)); tick(1650, y + 85, 36, P("h04", .5) * (i == 1)) if i == 1 else None
        guess("h03", 960, 890, "for a server?"); txt("the server gets what you've tested", 960, 900, 62, TEAL, "semi", "c", V("h04:then the server", "h04:change one")); [chip(s, 480 + 480 * i, 890, 54, "wty"[i], P(c)) for i, (s, c) in enumerate((("change one number", "h04:change one"), ("test it", "h04:test it"), ("save it", "h04:and save it")))]
    for _ in on("h05"): window(480, 280, 960, 330, "README", P("h05:write down")); txt("Python 3.12", 960, 490, 130, TEAL, "bold", "c", P("h05:which python")); txt("the list doesn't say that", 960, 760, 76, RED, "semi", "c", P("h05:the list doesn't"))
def s_four():
    for _ in on("i01", "i02"): who("friend", "a friend", 460, 420, 280, "i01:a friend", "glad", .6); ic("folder", 1240, 430, 360, P("i01:a project"), GOLDD); txt("never seen it before", 1240, 720, 70, INK, "semi", "c", P("i01:that you've never")); arrow(660, 430, 1000, 430, P("i01:a project"), SOFT, 10)
    for _ in on("i02", "i04"):
        [waiting(201, 300 + 84 * i, 78, 70, V("i02", c), str(i + 1), 12, 44) for i, c in enumerate(("i02:build", "i02:go in", "i02:unpack", "i02:start it"))]
        R = [("i02:build", "python3 -m venv .venv", "$"), ("i02:go in", "source .venv/bin/activate", "$"), ("i02:unpack", "pip install -r requirements.txt", "$"), ("i02:start it", "python chart.py", "$"), ("i03:and then it just", "requests 2.34.2 works", "g")]
        term(360, 190, 1400, 560, R, "terminal", P("i02"), 52, 1.62); [num(str(i + 1), 240, 335 + 84 * i, "ty"[i == 3], P(c), 78, 70, 44) for i, (c, t, k) in enumerate(R[:4])]; txt("-r means: read it from the file", 1060, 830, 54, TEAL, "semi", "c", V("i02:minus r", "i03")); ic("timer", 620, 860, 130, P("i03:all four"), TEAL); head("under ten seconds", 720, 890, 100, TEAL, "l", "i03:under ten")
    for _ in on("i04"):
        waiting(1190, 360, 260, 260, V("i04", "i04:your editor's talking"), "?", 20, 70); waiting(1510, 360, 260, 260, V("i04", "i04:show it the right"), "?", 20, 70)
        editor(200, 230, 900, 430, "chart.py", P("i04")); codeline("import requests", 260, 400, 56, P("i04")); codeline("r = requests.get(url)", 260, 510, 56, P("i04")); t = G.t; ok = P("i04:show it the right", .5)
        for (x0, x1, y) in ((496, 765, 418), (395, 665, 528)):
            p = skia.Path(); p.moveTo(x0, y); [p.lineTo(x0 + 12 * j, y + (7 if j % 2 else 0)) for j in range(1, int((x1 - x0) / 12))]; trim(p, P("i04:red lines") , 0xFFFF7A66, 5, 1 - ok)
        home(1320, 620, 260, P("i04:your editor's talking"), "the wrong one", "d", 1 - ok if G.t > at("i04:your editor's talking") else 0); home(1640, 620, 260, P("i04:show it the right"), ".venv", "t", ok); head("You know that one already", 960, 860, 96, TEAL, "c", "i04:you know that")
def s_uv():
    for _ in on("j01"):
        [waiting(400 + 480 * i, 560, 160, 160, V("j01:it's called", c), "?", 80, 60) for i, c in enumerate(("j01:it builds", "j01:does the", "j01:and writes"))]
        txt("uv", 960, 470, 280, INDIGO, "monob", "c", P("j01:it's called")); [thing(n, t, 480 + 480 * i, 640, c, k, 80, 50) for i, (n, t, k, c) in enumerate((("cooking-pot", "the kitchen", "t", "j01:it builds"), ("package", "the shopping", "a", "j01:does the"), ("lock", "the lock", "i", "j01:and writes")))] ; ic("zap", 1330, 360, 150, P("j01:and it's very fast"), GOLDD); txt("one kitchen per project, one list", 960, 920, 72, TEAL, "semi", "c", P("j02:one kitchen"))
def s_quiz(): quiz([("k02", 1, ["No module named pandas. But you installed it", "an hour ago. What do you check first?"], "k03", "Which Python is answering", ["You probably opened a new window,", "and forgot to activate."], True), ("k04", 2, ["Your friend wants your project.", "Do you send her the folder .venv?"], "k05", "No. Send the list", ["She builds her own kitchen, in two lines."], False)], "Two questions")
def s_inter(): interview("What's a virtual environment, and why?", [("l02", [("A folder ", TEAL, "semi"), ("with its own Python and its own packages.", INK, "sans")]), ("l02:for one project", [("For one project. ", TEAL, "semi"), ("Nothing is shared.", INK, "sans")]), ("l02:without it", [("Without it: ", TEAL, "semi"), ("one place, one version of each package.", INK, "sans")]), ("l03", [("Versions go in a file, ", TEAL, "semi"), ("so everybody gets the same.", INK, "sans")]), ("l03:and if a module", [("A module is missing? ", TEAL, "semi"), ("First, which Python is running?", INK, "sans")])], tail=("l04", "+ that morning"))
def s_try():
    for _ in on("m01", "m02"):
        term(160, 220, 1600, 640, [("m01:make an empty", "python3 -m venv .venv", "$"), ("m01:ask", "which python3", "$"), ("m01:ask+1.0", "/usr/bin/python3", "o"), ("m01:before you go", "source .venv/bin/activate", "$"), ("m01:and again", "which python3", "$"), ("m01:and again+1.1", "/home/you/test/.venv/bin/python3", "y")], "an empty folder", P("m01"), 50, 1.75)
    for _ in on("m02", "m03"): [waiting(272, 250 + 170 * i, 1400, 96, V("m02", c), str(i + 1), 16, 52) for i, c in ((1, "m02:then write"), (2, "m02:delete"), (3, "m02:and build it"))]; [(num(str(i + 1), 320, 300 + 170 * i, "t", P(c), 96, 90, 52), txt(s, 420, 322 + 170 * i, 66, INK, "semi", a=P(c))) for i, (s, c) in enumerate((("install requests, count the boxes", "m02"), ("write the list", "m02:then write"), ("delete the whole kitchen", "m02:delete"), ("build it again, from the list", "m02:and build it")))]
    for _ in on("m03", "m04"): waiting(500, 590, 920, 140, V("m03", "m03:on purpose"), "?", 20, 70); term(260, 240, 1400, 290, [("m03:start your", "python3 chart.py", "$"), ("m03:let it break", "ModuleNotFoundError: " + MISSING, "r")], "a new window", P("m03"), 42); hand("on purpose!", 960, 690, 130, RED, "c", P("m03:on purpose", .7)); txt("so much nicer when you know why", 960, 870, 68, TEAL, "semi", "c", P("m03:it's so much"))
    for _ in on("m04"): who("nikhil", "Nikhil", 420, 480, 300, "m04", "glad", .6); ic("laptop", 1250, 560, 760, P("m04:he's put"), DEEP, 1.1); q = P("m04:a little note"); card(970, 330, 560, 300, "y", q, 8, hard=GOLDD); hand("Who's picking", 1250, 460, 92, INK, "c", P("m04:who's picking", .7)); hand("up the phone?", 1250, 560, 92, INK, "c", P("m04:who's picking+0.5", .7))
SCENES = [("a01", s_open, "r"), ("b01", s_boxes, "r"), ("c01", s_shelf, "d"), ("d01", s_kitchen, "r"), ("e01", s_street, "r"), ("f01", s_locked, "d"), ("g01", s_list, "r"), ("h01", s_numbers, "r"), ("i01", s_four, "d"), ("j01", s_uv, "r"), ("k01", s_quiz, "r"), ("l01", s_inter, "d"), ("m01", s_try, "r")]
