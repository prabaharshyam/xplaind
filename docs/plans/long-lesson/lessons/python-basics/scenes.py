"""Python basics: the drawings. The programs and outputs shown are the ones numbers.py runs."""
import math
import numpy as np, skia
from kit import *
from common import quiz, interview, editor, code, codeline, term
import timeline as TL
TITLE = ["Variables, loops and", "functions in Python"]; SUB = "twenty lines, and the one that loses money"; SIGNS = ["package", "repeat", "cog"]; NEXT = "Write your own functions"
CHAPTERS = dict(a="where did the money go?", b="a box with a name", c="numbers and text", d="choosing", e="cards in a row", f="again and again", g="a small machine", h="the whole program", i="the line that moved", j="reading an error", k="your turn", l="in an interview", m="try it")
PROG = ['PRICE_VEG = 100', 'PRICE_MEAT = 140', '', 'orders = [', '    {"customer": "Tom",  "meals": 2, "veg": True},', '    {"customer": "Sana", "meals": 1, "veg": False},', '    {"customer": "Leo",  "meals": 3, "veg": True},', ']', '', 'def bill(order):', '    if order["veg"]:', '        price = PRICE_VEG', '    else:', '        price = PRICE_MEAT', '    return order["meals"] * price', '',
    'total = 0', 'for order in orders:', '    total = total + bill(order)', '', 'print(f"Total: ${total / 100:.2f}")']
WHO = [("Tom", "tom", 2, True, 200), ("Sana", "sana", 1, False, 140), ("Leo", "leo", 3, True, 300)]
SZ, ST = 30, 40.5
def rowy(i):
    """How far down a line of the program sits; empty lines take less room."""
    k = int(i); f = sum(.42 if not PROG[j] else 1 for j in range(k)); return (f + (i - k)) * ST
def program(a=1.0, moved=0.0, hl=None, x=130, y=150, arrive=None, z=1.0, mark16=0.0):
    """The whole program. moved: 0 the zero stands before the loop, 1 it stands inside it."""
    if a <= 0: return
    editor(x, y, 1010, 880, "bill.py", a); y0 = y + 64 + 40
    if hl is not None: h = hl; G.c.drawRoundRect(rect(x + 14, y0 - 31 + rowy(h), 982, ST), 8, 8, fill(0xFF2C5A5E, a))
    if mark16: q = lerp(16, 17, moved); G.c.drawRoundRect(rect(x + 14, y0 - 31 + rowy(q), 982, ST), 8, 8, fill(0xFF6E3A32, mark16 * a))
    for i, l in enumerate(PROG):
        yy = i; dx = 0
        if i == 16: yy = 16 + moved; dx = 72 * moved
        if i == 17: yy = 17 - moved
        aa = a if arrive is None else a * P(arrive + .045 * i, .35); codeline(l, x + 36 + dx, y0 + rowy(yy), SZ, aa)
def vbox(name, val, cx, cy, a=1.0, s=1.0, tone="y", drop=1.0, w=260, h=190, size=84):
    """A variable: an open box with its name on the front and a value inside."""
    if a <= 0: return
    with grp(cx, cy, z=s):
        with pop(cx, cy, a):
            x, y = cx - w / 2, cy - h / 2; G.c.drawRoundRect(rect(x + 8, y + 8, w, h), 14, 14, fill(DEEP, a)); G.c.drawRoundRect(rect(x, y, w, h), 14, 14, fill(WHITE, a)); 
            with clip(x, y - 160, w, h + 160 - 62): txt(val, cx, cy + 12 - 130 * (1 - drop), size, INK, "bold", "c", a * min(1, drop * 2), 0)
            G.c.drawRect(rect(x, y + h - 62, w, 62), fill(TONES[tone][1], a)); G.c.drawLine(x, y + h - 62, x + w, y + h - 62, stroke(INK, 4, a)); G.c.drawRoundRect(rect(x, y, w, h), 14, 14, stroke(INK, 4, a)); txt(name, cx, y + h - 18, 40, TONES[tone][0], "monob", "c", a, 0); log("b", x, y, w, h, a)
def lunch(cx, cy, s, veg, a=1.0):
    """A lunch box."""
    if a <= 0: return
    with grp(cx, cy, z=s):
        with pop(cx, cy, a): card(cx - 80, cy - 46, 160, 106, "t" if veg else "r", a, 22, soft=False, hard=mix(TEAL if veg else RED, PAPER, .5), spring=False); line(cx - 80, cy - 14, cx + 80, cy - 14, 1, TEAL if veg else RED, 3, fade=a); G.c.drawRoundRect(rect(cx - 34, cy - 66, 68, 24), 12, 12, stroke(TEAL if veg else RED, 6, a)); ic("leaf" if veg else "drumstick", cx, cy + 24, 56, a, TEAL if veg else RED)
def ordercard(i, cx, cy, a=1.0, z=1.0, hot=0, w=460):
    n, who, m, v, _ = WHO[i]
    if a <= 0: return
    with grp(cx, cy, z=z):
        card(cx - w / 2, cy - 130, w, 260, "w", a, 20, hard=mix(DEEP, GOLD, hot)); person(who, cx - w / 2 + 62, cy - 72, 84, a, "glad")
        for k, (f, x_) in enumerate((("customer", f'"{n}"'), ("meals", str(m)), ("veg", str(v)))): yy = cy - 60 + 66 * k + (0 if k == 0 else 10); txt(f, cx - w / 2 + (120 if k == 0 else 40), yy + (0), 31, SOFT, "mono", a=a, rise=0); txt(x_, cx + w / 2 - 28, yy, 34, INK, "monob", "r", a, 0)
def screen(x, y, w, h, s, a, tone=TEAL, size=64): window(x, y, w, h, "output", a); txt(s, x + w / 2, y + 64 + (h - 64) / 2 + size * .33, size, tone, "monob", "c", a)

def s_open():
    mv = P("a03:move it down", 1.3, io); program(P("a01", .7), mv, arrive=at("a01") + .2, mark16=P("a03:one line"))
    o1 = V("a02:it says", "a04"); screen(1240, 190, 550, 300, "Total: $6.40", o1); mark(1740, 220, True, P("a02:that's right") * o1, 40); o2 = P("a04:it says three"); screen(1240, 190, 550, 300, "Total: $3.00", o2, RED); mark(1740, 220, False, o2, 40)
    for i, (n, w, m, v, b) in enumerate(WHO): p = P(at("a01:three customers") + .2 * i); x = 1330 + 185 * i; person(w, x, 610, 130, p, "glad" if o2 < .5 else "oh"); txt(f"${b / 100:.2f}", x, 730, 40, INK, "semi", "c", P(at("a02") + .2 * i))
    run = V("a04", "a04:it says"); hand("no error!", 1240, 880, 84, RED, a=P("a04:no error", .6) * (1 - P("a05-0.4", .4))); 
    m = P("a05:more than half"); 
    if m > 0:
        for i in range(32): c = i < 17; u = P(at("a05:is gone") + .03 * i, .8, io) if c else 0; x, y = 1262 + 33 * (i % 16), 800 + 50 * (i // 16); r = 15; G.c.drawCircle(x, y + 150 * u, r, fill(GOLD, m * (1 - u))); G.c.drawCircle(x, y + 150 * u, r, stroke(GOLDD, 3, m * (1 - u)))
    hand("where did it go?", 1240, 960, 74, RED, a=P("a05:where did", .8) * (1 - P("a06-0.4", .4))); guess("a05", 1660, 1000 - 25, "any idea?") if 0 else None; hand("from nothing, in one go", 1240, 960, 66, TEAL, a=P("a06:built this", .8))
def s_box():
    z_ = K(1.55, ("b02:remember", 1.0, 1.0)); g_ = grp(130, 190, dy=60 * (z_ - 1), z=z_); g_.__enter__(); person("divya", 270, 330, 230, P("b01"), "glad", .4, talk=False); txt("Divya's lunch boxes", 420, 300, 60, INK, "head", a=P("b01:divya"))
    for i, (v, p_, c) in enumerate(((True, "$1.00", "b01:a vegetarian"), (False, "$1.40", "b01:one with meat"))): p = P(c); x = 520 + 380 * i; lunch(x, 420, .9, v, p); txt(p_, x + 96, 436, 52, INK, "bold", a=p)
    g_.__exit__()
    a = P("b03"); card(130, 620, 760, 130, "n", a, 18); typed("price = 100", 180, 705, 60, NTEXT, "mono", "b03", 14) if a > 0 else None; hand("a variable", 130, 860, 84, AMBER, a=P("b03:a variable", .7)); d = P("b03:something inside", .8, io)
    ghost(1230, 420, 420, 330, V("b02:remember+1.0", at("b03") + .3), 24); vbox("price", "100", 1440, 590, P("b03:it's a box"), 1.5, drop=d); arrow(1700, 760, 1610, 690, V("b03:a name on it", "b03:something"), RED, 6, .2); hand("its name", 1640, 830, 60, RED, a=V("b03:a name on it", "b03:something", .5)); hand("what's inside", 1440, 370, 60, RED, "c", P("b03:something inside", .6))
def s_cents():
    txt("$1.00", 420, 380, 130, INK, "head", "c", P("b04")); arrow(620, 340, 820, 340, P("b04:she counts"), DEEP, 8); txt("100 cents", 1180, 380, 130, TEAL, "head", "c", P("b04:she counts")); [ (G.c.drawCircle(860 + 34 * (i % 20), 460 + 34 * (i // 20), 13 * back(P(at("b04:a hundred cents") + .012 * i, .3)), fill(GOLD)), G.c.drawCircle(860 + 34 * (i % 20), 460 + 34 * (i // 20), 13 * back(P(at("b04:a hundred cents") + .012 * i, .3)), stroke(GOLDD, 2.5))) for i in range(100) if G.t > at("b04:a hundred cents") + .012 * i]
    term(230, 640, 1460, 300, [("b04:look at this", "0.1 + 0.2", ">"), ("b05", "0.30000000000000004", "r")], "python", P("b04:strange things"), 56, 1.5); loop(1020 - 40, 868, 120, 44, P("b05:quite", .6), RED, 6) if 0 else None
    hand("so, cents", 420, 530, 90, TEAL, "c", P("b05:so cents", .6)); chip("one lunch: who cares", 450, 990, 42, "t", P("b05:who cares")); chip("a whole year of bills: exact, please", 1090, 990, 42, "r", P("b05:whole year"))
def s_assign():
    card(130, 200, 900, 140, "n", P("b06:price equals"), 18); typed("price = price + 10", 180, 292, 62, NTEXT, "mono", "b06:price equals", 16) if G.t > at("b06:price equals") else None; sw = P("b06:put it back", .8, io)
    v = "100" if sw < .5 else "110"; out = P("b06:take what's", .9, io); vbox("price", v, 1440, 560, P("b06"), 1.6, drop=1 if sw > .5 else 1 - .999 * out * (1 - 0) if out < 1 else 0.0)
    if 0 < out and sw < 1: x, y = lerp(1440, 580, out), lerp(500, 620, out) - 160 * math.sin(math.pi * out); x, y = (lerp(700, 1440, sw), lerp(620, 470, sw) - 200 * math.sin(math.pi * sw)) if sw > 0 else (x, y); num("100" if G.t < at("b06:add ten") + .4 else "110", x, y, "y", 1 - (sw > .97), 190, 120, 72)
    p = P("b06:add ten") * (1 - sw); txt("+ 10", 740, 645, 84, TEAL, "bold", a=V("b06:add ten", at("b06:add ten") + .5)); [arrow(700 - 0, 370, 420, 370, P("b06:from the right"), RED, 6)]; hand("from the right", 760, 385, 54, RED, a=P("b06:from the right", .6))
    q = P("b07"); txt("=", 330, 890, 200, INK, "bold", "c", q); x0 = 470; txt("is the same as", x0, 830, 56, SOFT, "semi", a=P("b07:is the same")); line(x0 - 8, 812, x0 + 380, 812, P(at("b07:is the same") + .5), RED, 8); txt("put this in there", x0, 920, 64, TEAL, "semi", a=P("b07:put this")); tick(x0 + 570, 900, 28, P("b07:put this")); hand("everyone trips here", 1130, 850, 62, RED, a=P("b07:the first thing", .8)); hand("not you, now", 1130, 930, 62, TEAL, a=P("b07:you've just", .7))
def s_types():
    for i, (n, v, l, c, t) in enumerate((("price", "100", "a number", "c01:numbers", "y"), ("name", '"Tom"', "text", "c01:text", "i"), ("veg", "True", "true or false", "c01:true or", "t"))): x = 380 + 580 * i; vbox(n, v, x, 330, P(c), 1.15, t, P(at(c) + .2, .6, io), size=66); txt(l, x, 520, 48, TONES[t][0], "semi", "c", P(c))
    loop(845, 298, 26, 40, P("c01:wears quotes", .5), RED, 5); loop(1075, 298, 26, 40, P(at("c01:wears quotes") + .2, .5), RED, 5); chip("int", 380, 590, 34, "y", P("c02:its type"), f="monob"); chip("str", 960, 590, 34, "i", P("c02:its type"), f="monob"); chip("bool", 1540, 590, 34, "t", P("c02:its type"), f="monob")
    e = P("c02:five in quotes"); card(560, 700, 800, 200, "n", e, 24); txt('"5" + 3', 960, 830, 110, NTEXT, "mono", "c", e); v = V("c03:eight", "c04"); chip("8 ?", 400, 800, 70, "w", v); chip("53 ?", 1540, 800, 70, "w", V("c03:fifty three", "c04")); guess("c03", 960, 965, "what comes out?")
def s_strict():
    o = P("c06", .7, io)
    with grp(dx=-2600 * o):
        term(130, 190, 1660, 330, [(at("c04") - .1, 'print("5" + 3)', ">"), ("c04:type error", "TypeError: can only concatenate str (not \"int\") to str", "r")], "python", P("c04"), 46, 1.6, 60); 
        for x, t, tn, c in ((400, '"5"', "i", "c04:to a text"), (700, "3", "y", "c04:a number")): num(t, x + (18 * math.sin(G.t * 20) * V("c04:you can't", at("c04:you can't") + .6)) * (1 if x > 500 else -1), 680, tn, P("c04:you can't"), 190, 150, 90)
        txt("+", 550, 706, 80, RED, "bold", "c", P("c04:you can't")); hand("eight, or fifty three? it asks", 960, 700, 66, DEEP, a=P("c05:it asks", .8)); f = P("c05:int"); card(130, 830, 900, 130, "n", f, 18); typed('int("5") + 3', 180, 914, 60, NTEXT, "mono", "c05:int", 16) if f > 0 else None; arrow(1060, 895, 1200, 895, P("c05:whole number"), DEEP, 8); num("8", 1310, 895, "y", P("c05:whole number", .5), 170, 130, 84); spark(1310, 895, "c05:whole number", 140)
    if o > 0:
        with grp(dx=2600 * (1 - o), dy=110 * (1 - P("c07", .5, io))):
            u = 1 - P("c07-0.4", .4); person("new", 300, 370, 260, u, "calm", .5); soon(520, 280, 640, 160, "c06+0.5", "c06:types into+0.1"); soon(1370, 285, 200, 150, "c06+0.8", "c06:comes in as+0.1"); card(520, 280, 640, 160, "w", P("c06:types into") * u, 18); typed("How many meals?  2", 560, 378, 52, INK, "mono", "c06:types into", 12, a=u); arrow(1180, 360, 1330, 360, P("c06:comes in as") * u, DEEP, 7, fade=u); num('"2"', 1470, 360, "i", P("c06:comes in as") * u, 200, 150, 90); hand("text, not a number", 1470, 540, 64, RED, "c", P("c06:even a number", .7), u)
            if G.t > at("c07"):
                card(130, 250, 1300, 170, "n", P("c07"), 22); codeline('print(f"{name} owes ${amount}")', 180, 356, 56, 1, n=int((G.t - at("c07")) * 20)); loop(180 + 56 * .6 * 6.5, 338, 30, 46, P("c07:put an f", .6), RED, 6); vbox("name", '"Tom"', 420, 630, P("c07:drop a box"), 1.1, "i", size=64); vbox("amount", "2", 860, 630, P(at("c07:drop a box") + .2), 1.1); b = P("c07:curly", .7, io); arrow(420, 505, 480, 400, b, AMBER, 6, -.15); arrow(860, 505, 980, 400, b, AMBER, 6, -.1); r = P("c07:tom owes"); screen(1090, 640, 700, 280, "Tom owes $2", r, TEAL, 68)
def s_if():
    ghost(130, 190, 780, 420, V("d01", at("d02") + .3), 22); card(130, 190, 780, 420, "n", P("d02"), 22); L_ = ["if veg:", "    price = 100", "else:", "    price = 140"]; cs = ["d02:if veg", "d02:then the price", "d02:else", "d02:is one forty"]; hv = (G.t - at("d01")) % 6 < 3
    [codeline(l, 180, 285 + 88 * i, 56, P(c)) for i, (l, c) in enumerate(zip(L_, cs))]
    a = P("d01"); y0 = 250; G.c.drawPath(_dia(1370, 300, 150), fill(MARK, a)); G.c.drawPath(_dia(1370, 300, 150), stroke(INK, 4, a)); txt("veg?", 1370, 318, 54, INK, "bold", "c", a); 
    for s, x, v, p_, c in ((-1, 1140, True, "100", "d02:then the price"), (1, 1600, False, "140", "d02:is one forty")): flow(curve(1370 + s * 150, 300, x, 560, .25 * s), P("d01:so the program" if 1 else c), TEAL if v else RED); txt("yes" if v else "no", 1370 + s * 230, 330 - 60, 40, TEAL if v else RED, "semi", "c", P("d01:is it a veg")); num(p_, x, 640, "t" if v else "r", P(c, .5), 200, 130, 72)
    u = (G.t * .42) % 1; v = int(G.t * .42) % 2 == 0; s = -1 if v else 1
    if a > .9: (lunch(1370, lerp(60, 160, clamp(u * 2.5)) , .55, v, min(1, u * 8) * (1 - io(u * 9 - 2.8))) if u < .42 else 0); x, y, _ = along(curve(1370 + s * 150, 300, 1370 + s * 230, 560, .25 * s), (u - .4) / .5); lunch(x, y, .55, v, clamp((u - .38) * 12) * (1 - io(u * 8 - 7))) if u > .38 else None
    g = P("d03"); 
    for i in (1, 3): 
        y = 285 + 88 * i; [G.c.drawRoundRect(rect(180 + 33.6 * k + 3, y - 44, 27, 54), 6, 6, stroke(MARK, 3.5, P(at("d03:four spaces") + .1 * k))) for k in range(4)]; arrow(110 + 0, y - 20, 170, y - 20, 0)
    hand("four spaces: this belongs to the if", 130, 730, 66, AMBER, a=P("d03:this line", 1.0)); 
    for i, (n, t, l, c) in enumerate((("other languages", "d", "{   }", "d04:you use brackets"), ("Python", "y", "␣␣␣␣", "d04:it's the space"))): p = P(c); txt(n, 200 + 560 * i, 860, 46, INK if i else SOFT, "semi", a=p); (txt(l, 200, 950, 72, SOFT, "monob", a=p) if i == 0 else [G.c.drawRoundRect(rect(764 + 48 * k, 896, 38, 66), 8, 8, stroke(AMBER, 5, p)) for k in range(4)])
    hand("it'll matter soon!", 1400, 945, 68, RED, "r", P("d04:it'll matter", .8))
def _dia(x, y, r): p = skia.Path(); p.moveTo(x, y - r * .72); p.lineTo(x + r, y); p.lineTo(x, y + r * .72); p.lineTo(x - r, y); p.close(); return p
def s_grades():
    sw = P("d06:swap", 1.0, io); txt("grades", 565, 250, 72, INK, "head", a=P("d05")); [soon(560, 294 + 200 * i, 1130, 152, at("d05") + .4 + .15 * i, ("d05:seventy five+0.1", "d05:sixty+0.1", "d05:everything else+0.1")[i]) for i in range(3)]; R_ = [("75 and up", "Distinction", "y", "d05:seventy five"), ("60 and up", "First class", "t", "d05:sixty"), ("everything else", "Pass", "d", "d05:everything else")]
    for i, (q, g, tn, c) in enumerate(R_):
        j = [sw, 1 - sw, 2][i]; dx = (-1 if i == 0 else 1) * 130 * math.sin(math.pi * sw) if i < 2 else 0; y = 370 + 200 * j; a = P(c); card(560 + dx, y - 76, 1130, 152, "w", a, 22, hard=mix(HAIR, TONES[tn][0], .6)); txt(q, 610 + dx, y + 20, 58, INK, "semi", a=a); chip(g, 1450 + dx, y, 52, tn, a, w=400)
    s = P("d06:somebody has"); fall = K(0.0, ("d07:python goes", 1.0, .8)); y = lerp(230, 370, fall); x = 330; person("nina", x, y + 0, 190, s, "calm" if fall < 1 else "glad", .5); num("80", x, y + 145, "i", s, 150, 90, 56); arrow(460, y, 545, y, P("d07:first yes"), TEAL, 9); spark(1450, 370, "d07:first yes", 230, TEAL); guess("d06", 960, 930, "which grade?"); q = P("d07:never gets"); cross(1450, 570, 70, q, 12); hand("never asked", 1120, 590, 60, RED, "c", 0); hand("put the strictest one first", 960, 960, 78, DEEP, "c", P("d07:put the strictest", 1.0))
def s_cards():
    row = P("e03", .9, io); X = [440, 960, 1480]; y = 480
    hand("one order: easy", 440, 250, 72, TEAL, "c", V(at("e01") + .3, "e01:three today", .6)); hand("three today, forty tomorrow", 960, 250, 72, DEEP, "c", V("e01:three today", "e02", .8)); 
    [ghost(X[i] - 230, y - 130, 460, 260, P(at("e01") + .15 * i) * (1 - P(at(["e02", "e03:sana", "e03:leo"][i]) + .3, .3)), 20) for i in range(3)]
    for i in range(3): person(WHO[i][1], X[i], y, 170, V(at("e01") + .15 if i == 0 else at("e01:three today") + .2 * i, ["e02", "e03:sana", "e03:leo"][i]), "calm", .5, talk=False)
    [ic("clipboard-list", 340 + 65 * (k % 20), 730 + 84 * (k // 20), 50, V(at("e01:forty") + .035 * k, "e02"), TEAL) for k in range(40)]
    for i in range(3): c = ["e02", "e03:sana", "e03:leo"][i]; idx = P("e04:tom is number") if i == 0 else P("e06:zero one"); w = wob(i, 4); ordercard(i, X[i] + w[0], y + w[1], P(c, .6), 1, P("e06") if i == 2 else 0)
    txt("a dictionary", 430, 700, 54, AMBER, "head", "c", P("e02:a dictionary") * (1 - P("e04-0.4", .4))); b = P("e03:that's a list", .7); 
    for s, x in (("[", 152), ("]", 1768)): txt(s, x, y + 100, 330, AMBER, "sans", "c", b)
    txt("a list", 960, 250, 84, AMBER, "head", "c", b * (1 - P("e04-0.4", .4))); 
    for i in range(3): p = P(["e04:tom is number", at("e06:one two"), "e06:two"][i] if i != 1 else "e06:one"); num(str(i), X[i], 730, "g", p, 110, 110, 64, r=55)
    hand("Python starts to count at zero", 960, 250, 76, RED, "c", V("e04:python starts", "e07", .9)); guess("e05", 960, 900, "who's number two?"); spark(1490, 480, "e06", 260); txt("like a row in a spreadsheet", 960, 900, 52, TEAL, "semi", "c", P("e07:every row")); txt("most data looks like this", 960, 250, 66, DEEP, "head", "c", P("e07:a list of"))
def s_loop():
    card(130, 190, 860, 210, "n", P("f01"), 22); [codeline(f"do_this({s})", 180, 250 + 56 * i, 42, P(at("f01") + .3 + .15 * i) * (1 - P("f01:you say", .4))) or line(170, 236 + 56 * i, 500, 236 + 56 * i, P(at("f01:the same thing") + .12 * i) * (1 - P("f01:you say", .4)), 0xFFFF9C8C, 5) for i, s in enumerate(("tom", "sana", "leo"))]; codeline("for order in orders:", 180, 280, 58, P("f01:for every order")); codeline("    do_this(order)", 180, 358, 50, P("f01:do this")); hand("a loop", 1090, 310, 100, AMBER, a=P("f02:that's a loop", .6))
    n = 0 if G.t < at("f02:in the second") else 1 if G.t < at("f02:in the third") else 2 if G.t < at("f02:then there") else 3; t0 = [at("f02:in the first"), at("f02:in the second"), at("f02:in the third"), at("f02:then there")]
    bx, by = 1420, 700; G.c.drawRoundRect(rect(bx - 250, by - 180, 500, 420), 24, 24, fill(WHITE, P("f02:is a box"))); 
    for i in range(3):
        x0 = 240 + 215 * i; p = io((G.t - t0[i]) / .8); q = io((G.t - t0[i + 1]) / .6); x = lerp(x0, bx, p); y = lerp(700, 680, p) - 130 * math.sin(math.pi * p); a = P(at("f01:in orders") + .15 * i) * (1 - q)
        if a > 0: ordercard(i, x, y - 0, a, lerp(.44, 1.0, p))
        done = q; mark(240 + 215 * i, 700, True, done, 44)
    b = P("f02:is a box"); G.c.drawRoundRect(rect(bx - 250, by - 180, 500, 420), 24, 24, stroke(INK, 5, b)); G.c.drawRoundRect(rect(bx - 250, by + 160, 500, 80), 20, 20, fill(MARK, b)); G.c.drawRoundRect(rect(bx - 250, by + 160, 500, 80), 20, 20, stroke(INK, 4, b)); txt("order", bx, by + 214, 46, INK, "monob", "c", b); txt(["round 1", "round 2", "round 3", "done"][n], bx, 480, 56, TEAL, "head", "c", P("f02:in the first"))
    s = P("f03"); txt("3 orders: a few lines", 130, 910, 50, INK, "semi", a=s); txt("40 orders: the same few lines", 130, 976, 50, TEAL, "semi", a=P("f03:with forty")); [disc("check", 160 + 50 * (k % 20), 780 + 40 * (k // 20), 16, P(at("f03:with forty") + .1 * k, .3), "t") for k in range(40)]
def s_while():
    card(130, 180, 780, 330, "n", P("f05"), 22); [codeline(l, 176, 262 + 74 * i, 48, P(c)) for i, (l, c) in enumerate((("while saved < 600:", "f05:while she"), ("    saved = saved + 70", "f05:add seventy"), ("    months = months + 1", "f05:count one")))]; 
    v_ = V("f04", "f05"); person("divya", 500, 420, 320, v_, "calm", .5); txt("saves $70 a month", 500, 680, 56, INK, "semi", "c", V("f04:seventy a month", "f05")); G.c.drawRoundRect(rect(166, 296, 700, 66), 8, 8, stroke(RED, 5, P("f08:something has"))); hand("this has to change", 520, 480, 56, 0xFFFF9C8C, "c", P("f08:something has", .7))
    x0, B, S_ = 1010, 900, 1.05; a = P("f04"); line(x0, B, 1790, B, a, INK, 5); ty = B - 600 * S_; line(x0, ty, 1790, ty, P("f04:six hundred"), RED, 5, (18, 14)); txt("$600", x0, ty - 18, 44, RED, "semi", a=P("f04:six hundred")); ic("flame", 1570, ty - 70, 84, P("f04:second stove"), AMBER); txt("a second stove", 1510, ty - 60, 40, AMBER, "semi", "r", P("f04:second stove"))
    st = at("f07") - .1; T_ = [st + .17 * i for i in range(8)] + [at("f07:it goes round")]; m = sum(G.t > q for q in T_); g = V("f04:seventy a month", "f07"); 
    for i in range(9): p = P(T_[i], .5, back); vbar(x0 + 20 + 82 * i, B, 62, 70 * (i + 1) * S_, p, "t" if i == 8 else "y", 1 if G.t > T_[i] else 0); txt(str(i + 1), x0 + 51 + 82 * i, B + 50, 36, INK if G.t > T_[i] else HAIR, "semi", "c", a)
    vbar(x0 + 20, B, 62, 70 * S_, g, "d", g); txt("$70", x0 + 100, B - 40, 40, SOFT, "semi", a=g)
    if m: vbox("saved", str(70 * m), 330, 720, 1, 1.1); vbox("months", str(m), 710, 720, 1, 1.1, "t"); 
    else: vbox("saved", "0", 330, 720, P("f05:while she"), 1.1); vbox("months", "0", 710, 720, P("f05:count one"), 1.1, "t")
    guess("f06", 1400, 640, "how many months?"); hand("still too little", 1330, 250, 60, RED, "c", V("f07:still too", "f07:it goes round", .6)); spark(x0 + 51 + 82 * 8, ty, at("f07:it goes round") + .3, 90, TEAL)
    txt("for: go through a list", 130, 930, 46, INK, "semi", a=P("f08:for when")); txt("while: wait for something", 130, 992, 46, INK, "semi", a=P("f08:while when")); hand("something has to change!", 1790, 1000, 0.1, RED, "r", 0)
def s_func():
    p2 = P("g05", .7, io)
    with grp(dx=-2600 * p2):
        b_ = V("g01", "g02"); [chip(s, 480 + 480 * i, 440, 76, "w", V(at("g01:working out") + .3 * i, "g02"), w=380) for i, s in enumerate(("2 × 100", "1 × 140", "3 × 100"))]; hand("the same job, three times", 960, 610, 72, DEEP, "c", V("g01:a job of", "g02", .9)); chip("name:  bill", 960, 780, 84, "y", V("g01:give that", "g02"), f="monob", hard=GOLD)
        card(130, 200, 880, 480, "n", P("g02"), 22); [G.c.drawRoundRect(rect(168 + 24 * d * 4, 248 + 68 * i, w * P(at("g02") + .8 + .12 * i, .6), 26), 10, 10, fill(NIGHT2, (1 - P("g02:it picks the price" if i < 5 else "g02:multiplies it", .25)) * P(at("g02") + .8 + .12 * i))) for i, d, w in ((1, 1, 360), (2, 2, 400), (3, 1, 120), (4, 2, 420), (5, 1, 640))]; [codeline(l, 168, 276 + 68 * i, 40, P(c)) for i, (l, c) in enumerate((("def bill(order):", "g02:def bill"), ('    if order["veg"]:', "g02:it picks the price"), ("        price = PRICE_VEG", at("g02:it picks the price") + .15), ("    else:", at("g02:it picks the price") + .3), ("        price = PRICE_MEAT", at("g02:it picks the price") + .45), ('    return order["meals"] * price', "g02:multiplies it")))]
        cx, cy = 1410, 560; a = P("g02:a small machine"); card(cx - 280, cy - 170, 560, 340, "t", a, 36, hard=TEAL); G.c.drawRoundRect(rect(cx - 140, cy - 214, 280, 52), 10, 10, fill(DEEP, a)); G.c.drawRoundRect(rect(cx - 90, cy + 164, 180, 46), 10, 10, fill(DEEP, a)); txt("bill", cx, cy - 86, 76, TEAL, "head", "c", a); r = G.t * 90 * (1 if G.t > at("g03") else .3)
        for x, s in ((cx - 120, 1), (cx + 120, -1)):
            with grp(x, cy + 40, r=r * s): ic("cog", x, cy + 40, 130, a, TEAL)
        d = P("g03:put in tom", 1.0, io); ordercard(0, cx, lerp(150, 330, d), P("g03", .5) * (1 - io(d * 3 - 2)), lerp(.7, .45, d)); chip("2 × 100", cx, cy + 40, 56, "y", V("g03:two meals", "g04"), f="bold"); o = P("g03:out comes", .7, back); num("200", cx, lerp(740, 850, o), "y", clamp(o), 230, 130, 84); spark(cx, 850, "g03:out comes", 180)
        loop(168 + 40 * .6 * 7, 602, 92, 40, P("g04:the word return", .6), RED, 6); hand("the hand that gives it to you", 510, 780, 62, RED, "c", P("g04:that's the hand", .8)); chip("print", 330, 900, 50, "d", P("g04:print there"), f="monob"); txt("only shows it", 470, 918, 48, SOFT, "semi", a=P("g04:only shows"))
        hand("give the job a name", 960, 900, 0.1, DEEP, "c", 0)
    if p2 > 0:
        with grp(dx=2600 * (1 - p2)):
            for x, n, who, c, tn in ((510, "print", "desk", "g05:print shouts", "d"), (1410, "return", "divya", "g05:return writes", "y")): p = P(c); card(x - 380, 220, 760, 620, "w", p, 28, hard=GOLD if tn == "y" else SOFT); txt(n, x, 320, 76, INK, "monob", "c", p); person(who, x - 170, 560, 260, p, "oh" if n == "print" else "glad", .5, talk=n == "print")
            for k in range(3): u = (G.t * .6 + k / 3) % 1; q = P("g05:print shouts"); A = skia.Path(); r = 60 + 190 * u; A.addArc(rect(400 - r, 570 - r, 2 * r, 2 * r), -28, 56); G.c.drawPath(A, stroke(RED, 7, q * (1 - u)))
            txt("$2.00!", 650, 480, 56, RED, "bold", "c", P("g05:print shouts") * (.6 + .4 * math.sin(G.t * 4))); u = P("g05:puts it in", .9, io); num("200", lerp(1310, 1560, u), 570 + 6 * math.sin(G.t * 2), "y", P("g05:writes it"), 200, 130, 76); ic("hand", 1580, 720, 130, P("g05:in your hand"), INK); hand("we need it in our hand", 960, 960, 76, TEAL, "c", P("g06", 1.0))
def tracer(cid_rows, broken):
    pass
def trace(a, hl, moved, rows, total, note=None, mark16=0):
    program(a, moved, hl, mark16=mark16)
def s_whole():
    parts = [("h01:the prices", 0, 1), ("h01:the three cards", 3, 7), ("h01:the little machine", 9, 14), ("h01:the loop", 16, 18)]; e = P("h02", .4); y0 = 254; seq = [("h02:total starts", 16), ("h02:for every order", 17), ("h02:get the bill", 18), ("h03", 17), ("h03:the bill is", 18), ("h04", 17), ("h04:a hundred and", 18), ("h05", 17), ("h06", 18), ("h06:just to show", 20)]; hl = None
    for c, i in seq:
        if G.t > at(c): hl = i
    program(P("h01", .6), 0, hl, arrive=at("h01") + .1)
    for i, (c, r0, r1) in enumerate(parts): p = V(c, parts[i + 1][0] if i < 3 else "h02"); G.c.drawRoundRect(rect(142, y0 - 34 + rowy(r0), 986, rowy(r1) - rowy(r0) + ST + 6), 10, 10, stroke(MARK, 5, p)); txt(["the prices", "the three cards", "the little machine", "the loop"][i], 1210, 300 + 100 * i, 56, INK, "semi", a=P(c) * (1 - e))
    a = P("h02:total starts"); tot = 0 if G.t < at("h03:is two hundred", ) else 200 if G.t < at("h04:three hundred") else 340 if G.t < at("h06") else 640; tw_ = [("h03:the bill is", 0, "h03:is two hundred"), ("h04:a hundred and", 1, "h04:three hundred"), ("h05", 2, "h06")]
    vbox("total", str(tot), 1465, 800, a, 1.45); 
    for c, i, d in tw_:
        p = P(["h03", "h04", "h05"][i]); q = io((G.t - at(d) + .5) / .6); x = 1290 + 180 * i; person(WHO[i][1], x, 260, 130, p, "glad", 0); num(str(WHO[i][4]), lerp(x, 1465, q), lerp(395, 700, q) - 60 * math.sin(math.pi * q), "y", P({0: "h03:the bill is", 1: "h04:a hundred and", 2: at("h06") - .8}[i]) * (1 - io((G.t - at(d) - .05) / .2)), 130, 84, 48); txt(f"{WHO[i][2]} × {100 if WHO[i][3] else 140}", x, 500, 42, SOFT, "semi", "c", P({0: "h03:two meals", 1: "h04:one meal", 2: "h05:three veg"}[i])); spark(1465, 760, d, 200)
    guess("h05", 1465, 580, "the total?"); s = P("h06:six dollars"); hand("$6.40", 1700, 1010, 0.1, TEAL, "c", 0); chip("Total: $6.40", 1465, 595, 50, "t", s, f="monob")
def s_broken():
    mv = P("i01:move it into", 1.1, io); seq = [("i03", 17), ("i03:total is zero", 16), ("i03:plus tom", 18), ("i04", 16), ("i04:plus sana", 18), ("i05", 16), ("i05:plus leo", 18)]; hl = None
    for c, i in seq:
        if G.t > at(c): hl = i + 1 if i == 16 else i
        if G.t > at(c) and i == 17: hl = 16
    program(P("i01", .5), mv, hl, mark16=1 if hl is None or hl == 17 else 0)
    guess("i02", 1465, 500, "round by round..."); vals = [("i01", 0), ("i03:two hundred", 200), ("i04:total equals zero", 0), ("i04:a hundred and", 140), ("i05:zero again", 0), ("i05:three hundred", 300)]; v = 0
    for c, x in vals:
        if G.t > at(c): v = x
    vbox("total", str(v), 1465, 790, P("i01:total equals"), 1.45, "r" if v == 0 and G.t > at("i04") else "y"); wipe = [("i04:wiped away", 0), ("i05:sana is gone", 1)]
    for i in range(3):
        p = P(["i03", "i04", "i05"][i]); x = 1290 + 180 * i; g = P(wipe[i][0]) if i < 2 else 0; person(WHO[i][1], x, 260, 130, p, "sad" if g > .5 else "glad"); q = io((G.t - at(["i03:two hundred", "i04:a hundred and", "i05:three hundred"][i]) + .5) / .6); num(str(WHO[i][4]), lerp(x, 1465, q), lerp(395, 700, q), "y", P(["i03:plus tom", "i04:plus sana", "i05:plus leo"][i]) * (1 - io((G.t - at(["i03:two hundred", "i04:a hundred and", "i05:three hundred"][i]) - .05) / .2)), 130, 84, 48); cross(x, 260, 52, g, 12)
        if i < 2: spark(1465, 740, ["i04:total equals zero", "i05:zero again"][i], 230, RED)
    chip("Total: $3.00", 1465, 560, 50, "r", P("i05:three dollars"), f="monob"); 
def s_lesson():
    head("It never added up.", 960, 300, 110, INK, "c", "i06"); head("It started again, every time.", 960, 440, 96, RED, "c", "i06:it was starting"); 
    for i in range(3): u = P(at("i06:the last one") + .1 * i); person(WHO[i][1], 700 + 260 * i, 620, 180, u * (1 if i == 2 else .999), "glad" if i == 2 else "sad"); cross(700 + 260 * i, 620, 60, P(at("i06:the last one") + .5) if i < 2 else 0, 12)
    for i, (s, k, c) in enumerate((("broken code: it tells you", True, "i07:when a sentence"), ("a wrong idea: it can't", False, "i07:you meant"))): p = P(c); mark(190 + 830 * i, 820, k, p, 40); txt(s, 260 + 830 * i, 838, 52, INK, "semi", a=p)
    hand("work it out by hand, then see if it agrees", 960, 960, 72, TEAL, "c", P("i08:work it out", 1.1))
def s_error():
    rows = [(at("j01") + .4, "Traceback (most recent call last):", "o"), (at("j01") + .55, '  File "bill.py", line 3, in <module>', "o"), (at("j01") + .7, "    total = total + amount", "o"), (at("j01") + .85, "            ~~~~~~^~~~~~~~", "o"), (at("j01") + 1.0, "TypeError: unsupported operand type(s) for +: 'int' and 'str'", "r")]
    Y = term(130, 190, 1660, 420, rows, "terminal", P("j01"), 42, 1.5); 
    for i, c, e in ((4, "j02:the last line", "j03"), (1, "j03:it tells you the line", "j03:it even points"), (3, "j03:it even points", "j04")): p = V(c, e); G.c.drawRoundRect(rect(150, Y[i] - 44, 1610, 62), 10, 10, stroke(MARK, 5, p)) if Y else None
    cx_, cy_ = K((1500.0, 900.0), ("j01:don't close", (172.0, 228.0), 1.0), ("j01:it's trying", (1200.0, 760.0), .9)); ic("mouse-pointer", cx_, cy_, 66, V("j01:don't close", "j01:here's a real"), INK); hand("it's trying to help you", 960, 760, 76, TEAL, "c", V("j01:it's trying", "j02", .8))
    num("1", 100, 560, "y", P("j02:start at"), 74, 74, 42, r=37); num("2", 100, 370, "y", P("j03"), 74, 74, 42, r=37); o = 1 - P("j05-0.4", .4); hand("a number, plus a text", 960, 730, 72, RED, "c", V("j02:a number plus", "j03", .7), o)
    a = P("j04") * o; editor(130, 660, 1000, 320, "bill.py", a); [codeline(l, 176, 780 + 62 * i, 44, a) for i, l in enumerate(('amount = "140"', "total = 200", "total = total + amount"))]; f = P("j04:you fix it"); arrow(1250, 766, 620, 766, P("j04:a little earlier"), RED, 8, fade=o); hand("the text came in here", 1270, 785, 62, RED, a=P("j04:a little earlier", .8), fade=o); txt('int("140")', 1270, 890, 56, TEAL, "monob", a=f * o); 
    for i, (n, l, c) in enumerate((("NameError", "spelt in two ways", "j05:a name that"), ("SyntaxError", "a missing colon", "j05:a missing"), ("IndentationError", "not lined up", "j05:a line that"), ("TypeError", "text, not a number", "j05:and text"))): j = [2, 0, 1, 3][i]; p = P(c); x = 130 + 420 * j; card(x, 680, 400, 210, "w", p, 20, hard=RED); txt(n, x + 200, 765, 36, RED, "monob", "c", p); txt(l, x + 200, 836, 36, INK, "semi", "c", p)
    hand("people who do this for a living see them every day", 960, 985, 60, TEAL, "c", P("j06:people who", 1.2))
def s_quiz(): quiz([("k02", 1, ["for i in range(3): print(i)", "What do you see?"], "k03", "0, 1, 2", [("k03:it starts", "It starts at zero."), ("k03:and stops", "And stops before three.")], True), ("k04", 2, ["bill() prints, but has no return.", "total + bill(order) gives..."], "k05", "An error", [("k05:the function hands", "The function hands you nothing: None."), ("k05:and you can't", "You can't add None to a number.")], False), ("k06", 3, ["=   or   ==", "Which one asks a question?"], "k07", "==", [("k07:one puts", "One puts something in a box."), ("k07:two asks", "Two asks if they're the same.")], True)])
def s_interview():
    b = lambda s: (s, DEEP, "bold"); n = lambda s: (s, INK, "sans")
    interview("What are the basics of Python?", [("l02:variables", [b("Variables"), n(" keep a value under a name.")]), ("l02:conditions", [b("Conditions"), n(" choose what to do.")]), ("l02:loops", [b("Loops"), n(" repeat it for every item.")]), ("l02:functions", [b("Functions"), n(" give a job a name.")]), ("l02:and lists", [b("Lists and dictionaries"), n(" hold the data.")]), ("l03:a real program", [n("Real programs also need files, tests, and error handling.")])], tail=("l04:the line that", "+ the line that lost money"))
def s_end():
    e = 1 - P("m04-0.4", .4)
    with grp(a=e):
        program(P("m01", .6), P("m03:put the zero", .9, io), arrive=at("m01:type it"), mark16=P("m03:put the zero"))
        for i, (s, n, c) in enumerate((("type it", "keyboard", "m01:type it"), ("a fourth customer", "user-round", "m02:a fourth"), ("work it out by hand", "pencil", "m02:by hand"), ("break it on purpose", "wrench", "m03"))): y = 260 + 150 * i; p = P(c); disc(n, 1270, y, 60, p, "tiyr"[i]); txt(s, 1360, y + 18, 48, INK, "semi", a=p)
        for i, (s, c) in enumerate((("no colon", "m03:take away"), ("totl", "m03:spell total"), ("zero inside", "m03:put the zero"))): chip(s, 1290 + 200 * i, 890, 32, "r", P(c), f="semi", w=185)
        loop(1690, 879, 112, 46, P("m03:it says nothing", .7), RED, 6); hand("the quiet one", 1690, 990, 56, RED, "c", P("m03:it says nothing", .8))
    if e < 1: a = P("m04"); ic("megaphone", 520, 380, 200, a, SOFT); txt("loud errors are easy", 520, 580, 56, SOFT, "semi", "c", a); chip("SyntaxError!", 350, 680, 42, "r", P("m04:errors that shout"), f="monob"); chip("NameError!", 700, 680, 42, "r", P("m04:shout"), f="monob"); ic("moon", 1400, 380, 200, P("m04:it's the quiet"), INDIGO); txt("the quiet ones cost you", 1400, 580, 56, INDIGO, "semi", "c", P("m04:it's the quiet")); head("$3.40", 1400, 860, 200, RED, "c", "m04:three dollars"); spark(1400, 790, "m04:three dollars", 330, RED)
SCENES = [("a01", s_open, "r"), ("b01", s_box, "r"), ("b04", s_cents, "d"), ("b06", s_assign, "r"), ("c01", s_types, "d"), ("c04", s_strict, "r"), ("d01", s_if, "u"), ("d05", s_grades, "r"), ("e01", s_cards, "d"), ("f01", s_loop, "r"), ("f04", s_while, "d"), ("g01", s_func, "r"), ("h01", s_whole, "u"), ("i01", s_broken, "r"), ("i06", s_lesson, "d"), ("j01", s_error, "r"), ("k01", s_quiz, "d"), ("l01", s_interview, "r"), ("m01", s_end, "d")]
