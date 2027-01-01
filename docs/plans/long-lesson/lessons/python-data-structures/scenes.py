"""Lists and dictionaries: the drawings. Every program and output shown is one that numbers.py runs."""
import math
import numpy as np, skia
import kit
from kit import *
from common import *
import timeline as TL
TITLE = ["Lists and", "dictionaries"]; SUB = "the umbrella that changed its colour"; SIGNS = ["umbrella", "list", "tag", "search"]; NEXT = "Packages and virtual environments"
CHAPTERS = dict(a="blue or green?", b="the list", c="the little card", d="ten thousand cards", e="lines and piles", f="the oldest first", g="two smaller boxes", h="curly or square?", i="the strings", j="a second name", k="your turn", l="in an interview", m="try it")
kit.PEOPLE.update(leila=(0xFFCB9470, 0xFF241A1C, INDIGO, "bun"), chef=(0xFFE8B690, 0xFF8E9496, 0xFF33424A, "long"), man=(0xFFB98560, 0xFF2B2024, 0xFF8A4B86, "short"))
BLUE, GREEN = 0xFF2F6FC0, 0xFF2E9455
TH = {"umbrella": ("umbrella", BLUE, "blue", "North", 41), "phone": ("smartphone", INK, "black", "Harbour", 8), "hat": ("graduation-cap", RED, "red", "North", 120), "keys": ("key-round", GOLDD, "gold", "Airport", 94)}
CODE = 42
def tcard(what, x, y, w, a, colour=None, name=None, rows=4, hi=None, tag=None, tone="w", fade=1.0):
    """The little card of one lost thing. hi: which row to mark."""
    if a <= .004: return
    n, k, cn, st, d = TH[what]; k, cn = colour or k, name or cn; u = w / 400; h = (150 + 62 * rows) * u
    with grp(x + w / 2, y + h / 2, a=fade):
        card(x, y, w, h, tone, a, 16 * u + 4, hard=DEEP); ic(n, x + 74 * u, y + 76 * u, 92 * u, a, k); txt(what, x + 142 * u, y + 92 * u, 50 * u, INK, "semi", a=a)
        for i, (l, v) in enumerate((("colour", cn), ("station", st), ("days", str(d)), ("tag", tag or "T1"))[:rows - 0]):
            yy = y + (176 + 60 * i) * u; marker(x + 24 * u, yy - 40 * u, w - 52 * u, 52 * u, 1 if hi == i else 0, MARK, .9); txt(l, x + 32 * u, yy, 36 * u, SOFT, "mono", a=a); txt(v, x + w - 32 * u, yy, 40 * u, k if i == 0 else INK, "semi", "r", a)
def thing_(what, x, y, s, a, k=None): ic(TH[what][0], x, y, s, a, k or TH[what][1])
def box(x, y, w, h, a, kind="[", color=TEAL, size=None):
    """Big square or curly brackets around something."""
    if a <= .004: return
    size = size or h * .9; e = {"[": "]", "{": "}"}[kind]; f = font("monob", size); cw = f.measureText(kind); G.c.drawString(kind, x - cw * .5, y + h * .5 + size * .30, f, fill(color, a)); G.c.drawString(e, x + w - cw * .5, y + h * .5 + size * .30, f, fill(color, a))
def tray(x, y, w, h, a, label="", tone="t", n=0):
    if a <= .004: return
    G.c.drawRoundRect(rect(x, y, w, h), 22, 22, fill(mix(TONES[tone][1], WHITE, .45), a)); G.c.drawRoundRect(rect(x, y, w, h), 22, 22, stroke(TONES[tone][0], 7, a)); txt(label, x + 8, y - 22, 42, TONES[tone][0], "monob", a=a); log("t", x, y, w, h, a)
def s_open():
    for _ in on("a01", "a05"):
        cp = P("a01:she makes a copy", .8, io); g = G.t > at("a02:it's green") - .1; x = lerp(700, 1130, cp); tray(190 if cp else 190, 330, 620, 470, P("a01"), "things"); tray(1110, 330, 620, 470, cp, "copy", "i")
        col_ = GREEN if g else BLUE; nm = "green" if g else "blue"; lk = G.t > at("a04:but it says") - .15; tcard("umbrella", 300, 390, 400, P("a01"), GREEN if lk else BLUE, "green" if lk else "blue", 3, 0 if G.t > at("a03:it should still") else None); tcard("umbrella", 1220, 390, 400, cp, col_, nm, 3, 0 if G.t > at("a02:opens the copy") else None)
        arrow(830, 560, 1090, 560, cp, SOFT, 9); txt("copy", 960, 535, 46, SOFT, "semi", "c", cp); ic("pencil", 1700, 560, 90, V("a02:changes one", "a03"), INDIGO); txt("the original", 500, 880, 52, TEAL, "semi", "c", P("a03:looks at the original")); hand("she never touched it", 500, 970, 74, RED, "c", P("a04:she never", .8)); spark(500, 560, "a04:but it says", 260, GREEN); guess("a04", 1420, 920, "what happened?")
    for _ in on("a05", "a06"): who("leila", "Leila", 960, 400, 360, "a05", "oh", 0); txt("nothing's broken", 960, 800, 76, TEAL, "semi", "c", P("a05:nothing's broken"))
    for _ in on("a06"):
        for i, (t, b, c, k) in enumerate((("list", "[", "a06:the list", TEAL), ("dictionary", "{", "a06:and the dictionary", INDIGO))): p = P(c); box(330 + 760 * i, 260, 500, 330, p, b, k, 300); txt(t, 580 + 760 * i, 450, 84, k, "semi", "c", p)
        head("one in ten thousand, in one step", 960, 830, 84, INK, "c", "a06:how to find one")
def s_list():
    for _ in on("b01", "b02"): who("leila", "Leila", 480, 450, 320, "b01", "calm", .4, ("b01:and every day", 2)); ic("phone", 1000 + 8 * math.sin(G.t * 38) * (math.sin(G.t * 3) > 0), 360, 190, P("b01:the phone rings"), RED); [thing_(w, 870 + 210 * i, 700, 130, P(at("b01:lost property") + .12 * i)) for i, w in enumerate(TH)]
    for _ in on("b02"):
        W3 = ["umbrella", "phone", "hat"]; ap = P("b03:it goes to the end", .8, io); n = 3 + (G.t > at("b03:if you want")); st = 400; x0 = 180
        editor(130, 170, 1660, 260, "found.py", P("b02:that's a list")); codeline('found = ["umbrella", "phone", "hat"]', 190, 300, 50, P("b02:it has square")); codeline('found.append("keys")', 190, 376, 50, P("b03:append"))
        for i, w in enumerate(list(TH)):
            p = P(at("b02:one after the other") + .25 * i) if i < 3 else P("b03:append"); x = x0 + st * i + (300 * (1 - ap) if i == 3 else 0); on_ = (i == 1 and G.t > at("b06") and G.t < at("b07")) or (i == 3 and G.t > at("b07:minus one")); card(x, 470, 350, 250, "y" if on_ else "w", p, 20, hard=GOLDD if on_ else DEEP); thing_(w, x + 175, 570, 120, p); txt(w, x + 175, 690, 48, INK, "semi", "c", p)
            q = P(at("b04:python starts") + .15 * i) if i < 3 else P("b04:python starts+0.5"); num(str(i), x + 175, 800, "t", q, 84, 76, 46); 
        num("-1", x0 + 3 * st + 175, 905, "i", P("b07:minus one"), 110, 76, 46); hand("always the last one", 980, 930, 84, INDIGO, "c", P("b07:always the last", .8)); guess("b05", 760, 930, "what's at number 1?"); hand("steps from the beginning", 560, 930, 76, TEAL, "c", V("b06:the number says", "b07", .9)); arrow(355, 870, 740, 870, V("b06:how many steps", "b07"), TEAL, 8)
CARD = [("what", '"umbrella"', "c01:what"), ("colour", '"blue"', "c01:colour"), ("station", '"North"', "c01:station"), ("days", "41", "c01:days")]
def s_dict():
    for _ in on("c01", "c06"):
        tcard("umbrella", 150, 230, 480, P("c01:a little card"), rows=3, hi=0 if G.t > at("c03:what colour") and G.t < at("c04") else None); a = P("c02"); editor(740, 190, 1040, 470, "card.py", a); txt("{", 790, 330, 54, CC[5], "monob", a=P("c02:curly")); txt("}", 790, 620, 54, CC[5], "monob", a=P("c02:curly"))
        for i, (k, v, c) in enumerate(CARD): y = 396 + 58 * i; codeline(f'"{k}"', 850, y, 46, P(at("c02:the name") + .12 * i)); codeline(":", 1120, y, 46, P(at("c02:always two") + .1 * i)); codeline(v + ",", 1180, y, 46, P(at("c02:and on the right") + .12 * i))
        b = V("c02:that's the key", "c03"); brace(850, 1110, 690, b, 20, TEAL, True, 6) if b > .02 else None; txt("key", 980, 750, 56, TEAL, "semi", "c", b); b = V("c02:that's the value", "c03"); brace(1180, 1500, 690, b, 20, INDIGO, True, 6) if b > .02 else None; txt("value", 1340, 750, 56, INDIGO, "semi", "c", b)
        term(740, 700, 1040, 290, [("c03:what colour", 'card["colour"]', ">"), ("c03:and it says", "'blue'", "g")] if G.t < at("c04") - .1 else [("c04:who's the owner", 'card["owner"]', ">"), ("c04:key error", "KeyError: 'owner'", "r")] if G.t < at("c05") - .1 else [("c05:get owner", 'card.get("owner", "unknown")', ">"), ("c05:unknown", "'unknown'", "g")], "python", V("c03", None), 46) if G.t > at("c03") else None
        hand("it stops the whole program", 390, 800, 64, RED, "c", V("c04:it stops", "c05", .9)); hand("ask more politely", 390, 800, 76, TEAL, "c", P("c05:then ask more", .9)); txt("and it keeps running", 390, 890, 46, TEAL, "semi", "c", P("c05:now the program"))
    for _ in on("c06"):
        for i, w in enumerate(list(TH)): tcard(w, 210 + 385 * i, 330, 350, P(at("c06:a card for every") + .2 * i), rows=3)
        box(150, 230, 1630, 560, P("c06:in a list"), "[", TEAL, 560); hand("a list of dictionaries", 960, 920, 110, INDIGO, "c", P("c06:a list of dictionaries", 1.0))
def s_find():
    for _ in on("d01", "d05"):
        ic("tag", 960, 560, 260, V("d01:a tag", "d01:when somebody"), GOLDD); who("man", None, 230, 300, 190, "d01:when somebody calls", "calm", .5, ("d01:t nine thousand", 2.6)); speak("T9812", 350, 220, "d01:t nine thousand", "w", "l", 66, f="monob"); who("leila", None, 1680, 300, 190, "d01:they tell her", "calm", -.5)
        m = clamp((G.t - at("d02:so what does")) / (at("d04") + 1.2 - at("d02:so what does"))); cur = 1 + 9811 * m ** 3; i0 = int(cur)
        with clip(130, 480, 1660, 330):
            for j in range(-3, 9):
                n = i0 + j; x = 760 + (n - cur) * 300; 
                if 1 <= n <= 10000: hot = abs(n - cur) < .5; hit = n == 9812 and m >= 1; card(x, 520, 270, 220, "t" if hit else "y" if hot else "w", P("d02"), 16, soft=False, hard=TEAL if hit else None, spring=False); txt(f"T{n}", x + 135, 610, 54, INK, "monob", "c", P("d02"), 0); txt("yes!" if hit else "no" if n < cur else "?", x + 135, 695, 46, TEAL if hit else RED if n < cur else SOFT, "semi", "c", P("d02"), 0)
        log("t", 130, 520, 1660, 220, P("d02")); txt("10,000 cards", 960, 440, 60, SOFT, "semi", "c", P("d02:ten thousand")); guess("d03", 960, 900, "how many looks?"); q = P("d02:is it you"); txt(f"{i0:,} looks", 960, 920, 84, RED, "bold", "c", q if G.t < at("d03") or G.t > at("d04") - .1 else q * (1 - P("d03<", .3)), 0); hand("and tomorrow, from the beginning again", 960, 1000 if 0 else 860, .1 or 60, RED, "c", 0)
    for _ in on("d05", "d06"):
        line(240, 330, 1680, 330, P("d05:think of"), DEEP, 14)
        for i in range(12): x = 300 + 120 * i; p = P(at("d05:every single coat") + .05 * i); hot = P("d05:walks to the hook", .9) if i == 8 else 0; line(x, 330, x, 372, p, DEEP, 7); q = skia.Path(); q.moveTo(x - 20, 376); q.lineTo(x + 20, 376); q.lineTo(x + 46, 430); q.lineTo(x + 34, 590); q.lineTo(x - 34, 590); q.lineTo(x - 46, 430); q.close(); G.c.drawPath(q, fill(mix([0xFF8FA9A6, 0xFFB7A48C, 0xFF7F8FB5, 0xFFA78BA8][i % 4], GOLD, hot), p)); G.c.drawPath(q, stroke(INK, 3.5, p)); txt(str(9804 + i), x, 300, 34, TEAL if hot > .5 else SOFT, "monob", "c", p)
        walk = io((G.t - at("d05:he walks")) / 1.4); person("boss", lerp(360, 1260, walk), 780, 200, P("d05:the man there"), "calm", .6); chip("9812", 620, 900, 54, "y", P("d05:your ticket") * (1 - walk)); hand("straight to the hook", 960, 1000 if 0 else 960, 88, TEAL, "c", P("d05:and there's", .9)); log("t", 240, 280, 1440, 310, 1)
    for _ in on("d06"):
        for _ in on("d06", "d09"):
            editor(130, 190, 1660, 190, "by_tag.py", P("d06:one line")); codeline('by_tag = {card["tag"]: card for card in things}', 190, 322, 50, P("d06:one line")); num("T9812", 400, 600, "y", P("d06:the tag as the key"), 300, 120, 64, "monob"); flow(curve(560, 600, 1060, 600, -.12), P("d06:and the whole card"), TEAL, 9, 3, 12); tcard("umbrella", 1080, 440, 400, P("d06:and the whole card"), rows=3, name="blue"); guess("d07", 700, 860, "how many looks now?")
            head("1", 700, 920, 230, TEAL, "c", "d08:one"); txt("thousands of times faster", 1240, 940, 60, TEAL, "semi", "c", P("d08:it was thousands"))
        for _ in on("d09"):
            B = (("10 cards", 31, "d09:as with ten"), ("10,000 cards", 31, "d09"), ("10 million", 39, "d09:ten million"))
            for i, (t, v, c) in enumerate(B): y = 230 + 120 * i; p = P(c); txt(t, 560, y + 56, 54, INK, "semi", "r", p); bar(600, y, 14 * v * p, 80, 1, "t", p, 12); txt(f"{v} billionths of a second", 600 + 14 * v + 28, y + 54, 44, SOFT, "semi", a=p)
            txt("measured on my computer", 1000, 640, 38, SOFT, "sans", "c", P("d09:ten million")); [card(160 + 820 * i, 720, 780, 210, k, P(c), 22, hard=TONES[k][0]) or (txt(t, 550 + 820 * i, 810, 54, INK, "semi", "c", P(c)), txt(s, 550 + 820 * i, 890, 64, TONES[k][0], "bold", "c", P(c2))) for i, (t, s, c, c2, k) in enumerate((("you ask for the place", "list", "d10:if you ask for the place", "d10:take a list", "t"), ("you ask for a name", "dictionary", "d10:if you ask for a name", "d10:take a dictionary", "i")))]
ST6 = ["North", "Harbour", "North", "Airport", "Harbour", "North"]
def s_count():
    for _ in on("e01", "e04"):
        who("chef", "the boss", 260, 330, 220, "e01", "calm", .5); speak("Which station loses the most?", 420, 220, "e01:which station", "w", "l", 54)
        tot = {"North": 3, "Harbour": 2, "Airport": 1}; seen = {k: 0 for k in tot}
        for i, s in enumerate(ST6): p = P(at("e01:where all of this") + .1 * i); t = clamp((G.t - at("e02:it makes the lines") + .4 - .42 * i) / .5); chip(s, 480 + 236 * i, 480, 40, "t" if t > 0 else "w", p)
        for j, (k, n) in enumerate(tot.items()):
            y = 660 + 110 * j; p = P("e02:make little lines"); txt(k, 560, y, 56, INK, "semi", "r", p); c = 0
            for i, s in enumerate(ST6):
                if s == k: q = clamp((G.t - at("e02:it makes the lines") + .4 - .42 * i) / .4); line(630 + 46 * c, y - 46, 622 + 46 * c, y + 8, q, TEAL, 9); c += 1
            head(str(n), 880, y + 14, 92, TEAL, "c", ["e03:north three", "e03:harbour two", "e03:airport one"][j])
        window(1060, 590, 700, 330, "python", P("e02:it's called counter"), dark=True); codeline("n = Counter(stations)", 1100, 730, 44, P("e02:you give it")); codeline('n["Castle"]', 1100, 800, 44, P("e03:a station that")); codeline("0", 1100, 870, 48, P("e03:it says zero"))
    for _ in on("e04"):
        pl = {"North": ["umbrella", "hat"], "Harbour": ["phone"], "Airport": ["keys"]}; 
        for j, (k, v) in enumerate(pl.items()):
            x = 170 + 560 * j; p = P(("e04:one pile", "e04:one for harbour", "e04:and one for airport")[j]); card(x, 560, 480, 360, "i", p, 22, hard=INDIGO); txt(f'"{k}"', x + 240, 890, 46, INDIGO, "monob", "c", p); txt("[  ]", x + 240, 760, 110, INDIGO, "monob", "c", V("e05:every value", "e05:you take a card"))
            for i, w in enumerate(v): o = list(TH).index(w); u = io((G.t - at("e05:you take a card") - .55 * o) / .8); sx, sy = 330 + 340 * o, 250; tx, ty = x + 40 + 205 * i, 600; X, Y = lerp(sx, tx, u), lerp(sy, ty, u); q = P(at("e04:now you don't") + .12 * o); card(X, Y, 195, 190, "w", q, 14, soft=False, hard=DEEP); thing_(w, X + 97, Y + 76, 96, q); txt(TH[w][3], X + 97, Y + 168, 34, SOFT, "semi", "c", q)
        hand("every value is a list", 960, 1000 if 0 else 250, 92, INDIGO, "c", P("e05:every value", .9) if G.t < at("e05:you take a card") + 2.4 else 0) if 0 else None
        head("a list of cards, a dictionary of piles", 960, 380, 88, TEAL, "c", "e06:a list of cards")
def s_sort():
    O = ["hat", "keys", "umbrella", "phone"]; S0 = list(TH)
    for _ in on("f01", "f06"):
        s = io((G.t - at("f05:so the biggest")) / 1.4); ic("calendar", 300, 260, 100, P("f01:on friday"), TEAL); txt("older than 90 days: to charity", 390, 282, 60, INK, "semi", a=P("f01:older than")) 
        for w in S0:
            i, j = S0.index(w), O.index(w); x = lerp(210 + 385 * i, 210 + 385 * j, s); y = 380 - 60 * math.sin(math.pi * s) * (1 if j > i else -1) * (i != j); go = P(at("f05:two of them")) * (j < 2); tcard(w, x, y, 350, P(at("f01:in order") + .1 * i), rows=3, hi=2 if G.t > at("f03:look at the days") else None, tone="a" if go > .5 else "w")
        [chip(t, X_, 850, 54, k, V(c, "f03:sorted")) for t, X_, k, c in (("the colour?", 420, "i", "f02:by the colour"), ("the tag?", 850, "a", "f02:by the tag"))]; guess("f02", 1380, 850, "by what?"); e = P("f03:sorted"); editor(130, 800, 1660, 190, "friday.py", e); x = codeline("sorted(things, key=lambda card: card[\"days\"], reverse=True)", 190, 932, 42, e, n=7 if G.t < at("f03:and then key") else 44 if G.t < at("f05:reverse") else None); cw = font("mono", 42).measureText("m")
        b = V("f04:that little word", "f05"); G.c.drawRoundRect(rect(190 + cw * 19 - 8, 888, cw * 25 + 16, 62), 8, 8, stroke(GOLD, 6, b)); hand("a tiny function without a name", 1100, 780, 72, GOLDD, "c", P("f04:a tiny function", .9) * (b > 0))
    for _ in on("f06"):
        for i, (t, d, c, k) in enumerate((("new = sorted(things)", "gives you a new list", "f06:sorted gives", "t"), ("things.sort()", "tidies the old one, gives you nothing", "f06:sort tidies", "i"))): p = P(c); window(160 + 820 * i, 230, 780, 250, "", p, dark=True); codeline(t, 210 + 820 * i, 400, 48, p); txt(d, 550 + 820 * i, 560, 42, TONES[k][0], "semi", "c", p)
        q = P("f06:so if you write"); window(460, 650, 1000, 300, "", q, dark=True); codeline("things = things.sort()", 520, 800, 54, q); codeline("None", 520, 890, 54, P("f06:your whole list")); hand("gone!", 1290, 890, 100, 0xFFFF9C8C, "c", P("f06:is gone", .6))
def s_small():
    for _ in on("g01", "g02"):
        txt("set", 560, 260, 84, AMBER, "head", "c", P("g01:a set")); 
        for i, s in enumerate(ST6): dup = i in (2, 4, 5); u = io((G.t - at("g01:six stations") - .25 * i) / .8); X, Y = lerp(300, 560 + 0 * i, u), lerp(360 + 90 * i, 560 + 110 * ([0, 1, 9, 2, 9, 9][i]) - 60, u) if not dup else lerp(360 + 90 * i, 360 + 90 * i, u); chip(s, lerp(300, 1150, u) if not dup else 300, Y, 46, "a" if not dup and u > .5 else "d" if dup and u > .5 else "w", P(at("g01:a set") + .1 * i) * (1 - .7 * u * dup))
        G.c.drawRoundRect(rect(900, 410, 500, 400), 40, 40, stroke(AMBER, 9, P("g01:a bag"))); txt("6 in, 3 out", 1150, 900, 62, AMBER, "semi", "c", P("g01:and three come")); speak("Is it in there?", 1420, 260, "g01:is it in", "g", "l", 48)
    for _ in on("g02"):
        txt("tuple", 960, 270, 92, INDIGO, "head", "c", P("g02:and a tuple")); p = P("g02:like the two"); [card(560 + 420 * i, 380, 380, 180, "i", P("g02:glued shut"), 20, hard=INDIGO) or txt(v, 750 + 420 * i, 495, 76, INDIGO, "monob", "c", p) for i, v in enumerate(("53.96", "-1.08"))]; ic("lock", 1440, 470, 90, P("g02:glued shut"), RED); ic("map-pin", 480, 470, 100, p, RED); term(420, 640, 1080, 290, [("g02:you can't change it", "place[0] = 1", ">"), ("g02:nobody should", "TypeError: does not support item assignment", "r")], "python", P("g02:you can look"), 38)
def s_json():
    for _ in on("h01"):
        x0, y0, sz = 180, 300, 46; cw = font("mono", sz).measureText("m"); L = ['{', '  "choices": [', '    {', '      "message": {', '        "role": "assistant",', '        "content": "York is in England."', '      }', '    }', '  ]', '}']; a = P("h01:this is what"); editor(130, 180, 1180, 800, "reply.json", a); hl = [("h03:it's a dictionary", 1, TEAL), ("h03:that's a list", 2, INDIGO), ("h03:that's a dictionary again", 3, TEAL), ("h03:and then content", 5, GOLD)]
        for i, (c, l, k) in enumerate(hl): nx = hl[i + 1][0] if i < 3 else None; G.c.drawRoundRect(rect(150, y0 + 66 * l - 48, 1140, 64), 8, 8, fill(0xFF2C5A5E, V(c, nx)))
        [codeline(t, x0, y0 + 66 * i, sz, P(at("h01:this is what") + .08 * i)) for i, t in enumerate(L)]
        c1, c2 = P("h02:curly"), P("h02:square"); txt("{ }", 1420, 300, 76, TEAL, "monob", "c", c1 * (1 - P("h03", .3))); txt("dictionary: ask by name", 1560, 380, 40, TEAL, "semi", "c", c1 * (1 - P("h03", .3))); txt("[ ]", 1420, 520, 76, INDIGO, "monob", "c", c2 * (1 - P("h03", .3))); txt("list: ask by number", 1560, 600, 40, INDIGO, "semi", "c", c2 * (1 - P("h03", .3))); hand("where's the sentence?", 1560, 800, 62, RED, "c", V("h02:where's the", "h03", .8))
        for i, (t, c, k) in enumerate((('"choices"', "h03:so ask for choices", "t"), ("0", "h03:so take number", "i"), ('"message"', "h03:message", "t"), ('"content"', "h03:and then content", "t"))): p = P(c); chip(f"[{t}]", 1560, 290 + 130 * i, 48, k, p, f="monob", w=380); arrow(1560, 290 + 130 * i - 84 + 6, 1560, 290 + 130 * i - 50, p, SOFT, 6) if i else None
        speak("York is in England.", 1340, 800, "h04:york is", "t", "l", 42); hand("curly, or square?", 1560, 1000 if 0 else 985, 62, INDIGO, "c", 0); hand("one level at a time", 1560, 775, 62, RED, "c", P("h05:print one level", .9) * 1)
def refs(a, cp, green, two=True):
    """Two lists holding strings to the same card."""
def s_strings():
    for _ in on("i01", "i03"):
        who("leila", None, 260, 330, 220, "i01", "oh", .5); [(ic("umbrella", X_, 360, 230, V(c, "i02"), GREEN if G.t > at(g) else BLUE), txt(t, X_, 590, 54, INK, "semi", "c", V(c, "i02"))) for X_, t, c, g in ((860, "the copy", "i01:she'd made", "i01:and she'd changed"), (1420, "the original", "i01:so why", "i01:original change"))]; tray(480, 250, 620, 450, P("i02"), "things"); tcard("umbrella", 590, 300, 380, P("i02:like this"), GREEN, "green", 3); hand("we always draw it like this", 800, 830, 84, SOFT, "c", P("i02:we always", .9)); cross(1030, 300, 60, 0, 10)
    for _ in on("i03", "i10"):
        dp = P("i09:deep copy", .9, io); h8 = V("i08", "i09"); cp = P("i04:so now she"); gr = G.t > at("i07:and she writes") + .3; W2 = ["umbrella", "phone", "hat"]
        tray(150, 230, 460, 590, P("i03"), "things"); tray(1310, 230, 460, 590, cp, "copy", "i")
        for i, w in enumerate(W2):
            y = 275 + 200 * i; p = P("i03"); cy = 230 + 212 * i; q = P(at("i03:the cards are") + .12 * i); back_ = P("i09") * 1
            card(190, y, 380, 100, "w", p, 16, soft=False); G.c.drawCircle(530, y + 50, 14, fill(TEAL, P("i03:there are only strings"))); txt(str(i), 240, y + 68, 50, SOFT, "monob", "c", p); card(1350, y, 380, 100, "w", cp, 16, soft=False); txt(str(i), 1680, y + 68, 50, SOFT, "monob", "c", cp); G.c.drawCircle(1390, y + 50, 14, fill(INDIGO, cp))
            X = lerp(820, 690, dp); g = gr and i == 0; gg = g if dp < .5 else True and i == 0 and G.t < at("i09") ; k = GREEN if g else None; card(X, cy, 280 - 60 * dp, 184, "w", q, 18, hard=GREEN if g else DEEP); thing_(w, X + (140 - 30 * dp), cy + 74, 92, q, k); txt("green" if g else w, X + 140 - 30 * dp, cy + 160, 40, GREEN if g else INK, "semi", "c", q)
            if dp > 0: card(1010, cy, 220, 184, "i", dp, 18, hard=INDIGO); thing_(w, 1120, cy + 74, 92, dp, k if 0 else (GREEN if i == 0 else None)); txt("green" if i == 0 else w, 1120, cy + 160, 40, GREEN if i == 0 else INK, "semi", "c", dp)
            s1 = P(at("i03:one string to each") + .15 * i, .8); pul = 14 * pulse("i07:so she pulls", 1.2) * (i == 0); c1 = curve(544, y + 50, X - 6, cy + 100, .05); trim(c1, s1, TEAL, 7)
            s2 = P(at("i06:to the same") + .15 * i, .9); c2 = curve(1376, y + 50 + pul, lerp(1108, 1236, dp), cy + 100, -.05); trim(c2, s2, INDIGO, 7); ghost(1150, y + 20, 140, 60, 0)
        guess("i05", 1230, 930, "where do they go?"); txt("one umbrella", 960, 1000 if 0 else 230, 44, RED, "semi", "c", 0); hand("only one umbrella!", 480, 945, 88, RED, "c", V("i06:but there's only", "i08", .9)); hand("the first list sees it, too", 1400, 945, 76, TEAL, "c", V("i07:the first list", "i08", .9)); ic("house", 620, 925, 110, h8, GREEN if G.t > at("i08:somebody paints") else DEEP); txt("two people, one address", 720, 945, 56, INK, "semi", a=h8); q = P("i09:deep copy"); card(600, 880, 740, 104, "n", q, 16, soft=False); codeline("copy.deepcopy(things)", 655, 948, 50, q)
    for _ in on("i10"): [card(200 + 800 * i, 280, 720, 460, k, P(c), 26, hard=TONES[k][0]) or (txt(t, 560 + 800 * i, 410, 66, TONES[k][0], "monob", "c", P(c)), [txt(l, 560 + 800 * i, 530 + 80 * j, 54, INK, "semi", "c", P(at(c) + .3)) for j, l in enumerate(ls)]) for i, (t, ls, c, k) in enumerate((("copy()", ["add things,", "or take them out"], "i10:if you only", "t"), ("deepcopy()", ["change something", "on the cards"], "i10:if you want to change", "i")))]
def s_name():
    for _ in on("j01", "j02"):
        editor(130, 220, 560, 210, "", P("j01:this here")); codeline("b = a", 200, 370, 72, P("j01:b equals")); tray(900, 350, 720, 380, P("j01:this here"), "", "t"); [thing_(w, 1040 + 220 * i, 540, 130, P("j01:this here")) for i, w in enumerate(["umbrella", "phone", "hat"])]; chip("a", 1100, 300, 64, "t", P("j01:this here"), f="monob"); chip("b", 1400, 300, 64, "i", P("j01:with a second"), f="monob"); hand("one list, two names", 960, 900, 110, RED, "c", P("j01:it's the same list", .9))
    for _ in on("j02"):
        tcard("umbrella", 760, 400, 400, P("j02:in her dictionary"), rows=3, hi=0 if G.t > at("j02:so if she corrects") else None); num("list", 300, 420, "t", P("j02:it's right in the list"), 220, 110, 54); num("T9812", 300, 720, "y", P("j02:in her dictionary"), 260, 110, 54, "monob"); flow(curve(420, 420, 750, 520, -.1), P("j02:it's right in the list"), TEAL, 8, 2, 11); flow(curve(440, 720, 750, 620, .1), P("j02:in her dictionary"), GOLDD, 8, 2, 11); head("one card,", 1500, 480, 84, INK, "c", "j02:one card"); head("two ways", 1500, 590, 84, TEAL, "c", "j02:and two ways")
def s_quiz(): quiz([("k02", 1, ["100,000 email addresses. Again and again:", "have I seen this one? What do you take?"], "k03", "A set", ["It goes straight there.", "A list would start at the beginning every time."], True), ("k04", 2, ["−10% on every price, but keep the old ones.", "Copy, or deep copy?"], "k05", "Deep copy", ["You're changing something on the cards."], True)], "Two questions")
def s_inter(): interview("List or dictionary: what's the difference?", [("l02", [("List: ", TEAL, "semi"), ("an order, things by their place.", INK, "sans")]), ("l02:a dictionary", [("Dictionary: ", TEAL, "semi"), ("key and value, things by their name.", INK, "sans")]), ("l02:if i have to", [("Looking up again and again? ", TEAL, "semi"), ("Build a dictionary once.", INK, "sans")]), ("l03", [("A list looks ", TEAL, "semi"), ("at one after the other.", INK, "sans")]), ("l03:in a dictionary", [("A dictionary goes straight there, ", TEAL, "semi"), ("however big it is.", INK, "sans")])], tail=("l04:about the umbrella", "+ umbrella"))
def s_try():
    for _ in on("m01", "m03"):
        V5 = (("book", "book", TEAL, 3), ("lamp", "lightbulb", GOLDD, 7), ("cup", "coffee", RED, 1), ("camera", "camera", INDIGO, 9), ("headset", "headphones", DEEP, 2)); s = io((G.t - at("m02:sort them")) / 1.2); order = sorted(range(5), key=lambda i: -V5[i][3])
        for i, (t, n, k, d) in enumerate(V5): x = lerp(160 + 325 * i, 160 + 325 * order.index(i), s); p = P(at("m01:five things") + .15 * i); hot = i == 1 and G.t > at("m02:and get one"); card(x, 340, 300, 400, "y" if hot else "w", p, 20, hard=GOLDD if hot else DEEP); ic(n, x + 150, 460, 120, p, k); txt(t, x + 150, 600, 52, INK, "semi", "c", p); txt(f"{d} years", x + 150, 680, 44, SOFT, "semi", "c", P("m01:how old"))
        q = P("m02:then build"); card(560, 830, 800, 110, "n", q, 16, soft=False); codeline('by_name["lamp"]', 620, 902, 50, q)
    for _ in on("m03", "m04"): txt("make a copy", 480, 420, 66, INK, "semi", "c", P("m03:make a copy")); arrow(700, 400, 800, 400, P("m03:change one"), SOFT, 8); txt("change one thing", 1080, 420, 66, INK, "semi", "c", P("m03:change one")); txt("look at the original", 960, 620, 92, RED, "semi", "c", P("m03:and look at"))
    for _ in on("m04"): ic("umbrella", 640, 520, 380, P("m04"), BLUE if G.t > at("m04:it was blue") - .1 else SOFT); who("man", None, 1260, 480, 300, "m04:somebody came", "glad", -.5); head("It was blue.", 1260, 800, 110, BLUE, "c", "m04:it was blue")
SCENES = [("a01", s_open, "r"), ("b01", s_list, "r"), ("c01", s_dict, "d"), ("d01", s_find, "r"), ("e01", s_count, "r"), ("f01", s_sort, "d"), ("g01", s_small, "r"), ("h01", s_json, "r"), ("i01", s_strings, "d"), ("j01", s_name, "r"), ("k01", s_quiz, "r"), ("l01", s_inter, "d"), ("m01", s_try, "r")]
