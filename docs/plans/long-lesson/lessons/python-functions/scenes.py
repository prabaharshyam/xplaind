"""Write your own functions: the drawings. Every program and output shown is one that numbers.py runs."""
import math
import numpy as np, skia
import kit
from kit import *
from common import *
from common import quiz, interview, doc, editor, code, codeline, term
import timeline as TL
TITLE = ["Write your", "own functions"]; SUB = "four phone numbers, and a list that remembers"; SIGNS = ["phone", "package", "cog", "check"]; NEXT = "Lists and dictionaries"
CHAPTERS = dict(a="how many people?", b="copy and paste", c="a tiny function", d="the walls", e="one job", f="the number that breaks it", g="send them through", h="I insist", i="one place", j="the list that remembers", k="your turn", l="in an interview", m="try it")
FOUR = ["98450 12345", "+91-9845012345", "09845012345", "+91 (0) 98450 12345"]; BAD = "91987 65432"; OK = "+919845012345"
def tiles(s, cx, y, w, a, gone=None, tone=None, size=None, gap=8, drop=150, cue=None):
    """Each character on its own tile. gone: how far tile i has fallen, 0..1. tone: a colour key for tile i."""
    if a <= .004: return
    n = len(s); W_ = n * w + (n - 1) * gap; size = size or w * .74
    for i, c in enumerate(s):
        g = gone(i) if gone else 0; p = a if cue is None else P(cue + .035 * i); x = cx - W_ / 2 + i * (w + gap); t = tone(i) if tone else "w"
        if p * (1 - g) <= .01 or (c == " " and gone is None): continue
        with grp(x + w / 2, y, dy=drop * io(g), r=(18 if i % 2 else -18) * g, a=p * (1 - g)): card(x, y - w * .62, w, w * 1.24, t, 1, 10, soft=False, spring=False, hard=TONES[t][0] if t != "w" else DEEP); txt(c, x + w / 2, y + size * .36, size, TONES[t][0] if t not in "wy" else INK, "monob", "c", 1, 0) if c != " " else None
    log("t", cx - W_ / 2, y - w * .62, W_, w * 1.24, a)
def pcard(s, x, y, w, h, a, size=50, tone="w", hard=None, col_=INK, n=None): card(x, y, w, h, tone, a, 18, hard=hard or DEEP); txt(s, x + 36, y + h / 2 + size * .34, size, col_, "monob", a=a)
def s_four():
    u = P("a03", .8, io); pc = P("a03:but the computer", .6, io)
    for i, s in enumerate(FOUR):
        p = P(at("a01") + .25 * i); w = wob(i, 3); y = 200 + 180 * i; x = lerp(480, 130, u); k = ["d", "i", "a", "r"][i] if pc > .5 else "t" if u > .5 else "w"; card(x + w[0], y + w[1], 860, 150, k if u > .1 else "w", p, 20, hard=TONES[k][0] if u > .1 and k != "w" else DEEP); ic("phone", x + 76 + w[0], y + 75 + w[1], 62, p, SOFT); txt(s, x + 140 + w[0], y + 94 + w[1], 56, INK, "monob", a=p)
    guess("a02", 960, 975, "how many people?")
    with grp(a=u * (1 - pc)): person("maria", 1420, 420, 320, P("a03"), "glad", -.5); head("1 person", 1420, 760, 130, TEAL, "c", "a03:the same person")
    if pc: disc("monitor", 1420, 320, 110, pc, "d"); txt("4 different texts", 1420, 510, 68, INK, "semi", "c", P("a03:four different")); [bubble(1120 + 24 * i, 590 + 84 * i, 560, 110, "i", P(at("a03:the same message") + .16 * i)) or txt("Your order is ready!", 1160 + 24 * i, 660 + 84 * i, 46, INDIGO, "semi", a=P(at("a03:the same message") + .16 * i)) for i in range(4)]
def s_list():
    o = 1 - P("a05-0.3", .35)
    with grp(a=o):
        card(130, 190, 760, 760, "w", P("a04"), 20, hard=DEEP); r = np.random.default_rng(5); sc = G.t * 60
        with clip(134, 194, 752, 752):
            for i in range(26): y = 190 + (i * 62 - sc) % 1612 - 400; s = FOUR[i % 4] if i % 3 else "".join(map(str, r.integers(0, 10, 10))); txt(s, 190, y, 42, mix(SOFT, INK, .3), "mono", a=P("a04"), rise=0) if 180 < y < 1000 else None
        log("t", 130, 190, 760, 760, P("a04")); head("3,000", 1340, 400, 190, INK, "c", "a04:three thousand"); txt("lines like this", 1340, 490, 60, SOFT, "semi", "c", P("a04:three thousand")); arrow(920, 680, 1060, 680, P("a04:and we're"), TEAL, 9); [chip(t, 1380, 620 + 110 * i, 50, "t", P(at("a04:small functions") + .15 * i), icon="cog") for i, t in enumerate(("digits_only( )", "clean_mobile( )"))]
    if o < 1:
        k = P("a06:and at the very", .6, io); a = 1 - o
        with grp(960, 400, dy=-120 * k, z=lerp(1, .7, k), a=a): tiles(BAD, 960, 430, 118, 1, cue=at("a05:this one"), tone=lambda i: "w"); txt("looks harmless", 960, 640, 64, SOFT, "semi", "c", V("a05:completely harmless", "a05:but it breaks")); hand("breaks nearly every quick solution", 960, 660, 92, RED, "c", P("a05:but it breaks", 1.1)); ic("map-pin", 1590, 300, 110, P("a06:keep it"), RED)
        if k > 0: card(560, 600, 800, 300, "n", k, 20); [codeline(t, 620, 690 + 84 * i, 46, P(at("a06:a list that") + .3 * i)) for i, t in enumerate(('add_order("A1")', "['A1']"))]; hand("a list that remembers", 960, 985, 84, INDIGO, "c", P("a06:a list that", .9))
def s_copy():
    o = 1 - P("b02-0.3", .35)
    with grp(a=o): person("imran", 420, 480, 360, P("b01"), "glad", .5); txt("Imran", 420, 740, 56, INK, "semi", "c", P("b01")); [disc(n, 860, 330 + 190 * i, 70, P(c), "tia"[i]) or txt(t, 970, 352 + 190 * i, 60, INK, "semi", a=P(c)) for i, (t, n, c) in enumerate((("a small agency", "briefcase", "b01:he works"), ("a client in India", "globe", "b01:his client"), ("a script that cleans numbers", "terminal", "b01:he's already")))]
    if o < 1:
        call = P("b07", .9, io); a = 1 - o; fx = P("b03:he fixes", .6); red = P("b05", .5); nm = ["clean.py", "report.py", "remind.py"]; cs = ["b02", "b02:copy and", "b02:and then in"]
        for i in range(3):
            x = 130 + 570 * i; p = P(cs[i]) if i else a; y = lerp(210, 190, call); h = lerp(480, 300, call); window(x, y, 520, h, nm[i], p); [bar(x + 40, y + 100 + 44 * j, [300, 380, 260][j], 18, 1, "d", p * (1 - call), 8, edge=False) for j in range(2)]; yy = y + 200; t = "t" if i == 0 and fx > .5 else "r" if (red > .5 and i) or (i == 0 and P("b03:he finds") > .5) else "y"; card(x + 30, yy, 460, 220, t, p * (1 - call), 14, soft=False); [bar(x + 60, yy + 40 + 42 * j, [320, 250, 380, 200][j], 18, 1, "w", p * (1 - call), 8, edge=False) for j in range(4)]
            arrow(x - 48, 450, x - 4, 450, P(cs[i]) * (1 - call) if i else 0, SOFT, 8); codeline("clean_mobile(n)", x + 36, y + 170, 40, call) if 0 else txt("clean_mobile(n)", x + 260, y + 180, 46, TEAL, "monob", "c", call); arrow(x + 260, 500, lerp(x + 260, 960, .55), 640, P("b07:and everybody"), TEAL, 8)
            mark(x + 500, 215, i == 0, (fx if i == 0 else red) * (1 - call), 44)
        txt("copy, paste", 960, 800, 64, SOFT, "semi", "c", V("b02:copy and", "b03")); txt("two days later: complaints again", 960, 830, 62, RED, "semi", "c", V("b03:and two days", "b06")); guess("b04", 960, 930, "why?"); hand("there were three", 960, 940, 90, RED, "c", V("b05:there were three", "b06", .8)); hand("once = wrong only once", 960, 860, 100, TEAL, "c", V("b06:because a thing" if 0 else "b06:it's because a", "b07", 1.0)) 
        card(620, 660, 680, 190, "t", call, 24, hard=TEAL); ic("cog", 720, 755, 90, call, TEAL); txt("clean_mobile", 800, 775, 64, TEAL, "monob", a=call); hand("one place, one name", 960, 960, 84, DEEP, "c", P("b07:you give it", .9))
def machine(x, y, w, h, name, a, hot=0.0):
    """A function drawn as a box with a way in and a way out."""
    if a <= .004: return
    card(x, y, w, h, "t", a, 26, hard=TEAL); txt(name, x + w / 2, y + h / 2 + 18, 52, TEAL, "monob", "c", a); G.c.drawCircle(x + w / 2, y + h - 46, 20, fill(mix(TEALF, GOLD, hot), a))
def s_tiny():
    k = P("c02", .8, io)
    with grp(a=1 - P("c02-0.3", .35)): head("5%", 960, 730, 300, TEAL, "c", "c01:five percent"); txt("of every sale", 960, 870, 76, INK, "semi", "c", P("c01:of every")); ic("store", 960, 340, 230, P("c01:somebody sells"), SOFT)
    if k > 0:
        editor(130, 190, 900, 260, "commission.py", k); hl = V("c05:rate equals", "c05:eight percent"); G.c.drawRoundRect(rect(696, 276, 236, 60), 8, 8, fill(0xFF6B5B1E, hl)); df = "def commission(sale, rate=0.05):"; codeline(df, 170, 320, 42, 1.0 if G.t > at("c02") else 0.0, n=32 * clamp((G.t - at("c02")) / 1.6)); codeline("    return sale * rate", 170, 392, 42, P("c03:return"))
        for t, x, c, tn in (("its name", 410, "c02:that's the name", "t"), ("what it needs", 740, "c02:what it needs", "i")): p = V(c, "c03"); arrow(x, 530, x, 350, p, TONES[tn][0], 7); txt(t, x, 590, 54, TONES[tn][0], "semi", "c", p)
        p = V("c03:that's the part", "c04"); arrow(420, 530, 420, 420, p, GOLDD, 7); txt("hands you the answer", 470, 590, 54, GOLDD, "semi", "c", p)
        m = P("c04"); ic("book", 1240, 320, 120, V("c04:it's a recipe", "c04:only when"), SOFT); txt("a recipe,", 1330, 310, 54, INK, "semi", a=V("c04:it's a recipe", "c04:only when")); txt("not cooked yet", 1330, 374, 54, INK, "semi", a=V("c04:it's a recipe", "c04:only when"))
        run = [("c04:only when", "commission(20000)", "c04:a thousand", "1000.0"), ("c05:and if you do", "commission(20000, 0.08)", "c05:sixteen hundred", "1600.0"), ("c06:commission", "commission(0.08)", "c08", "0.004"), ("c09:sale equals", "commission(rate=0.08, sale=20000)", "c09:then the order", "1600.0")]
        window(130, 490, 1660, 470, "python", P("c04:only when"), dark=True)
        for i, (c, t, c2, out) in enumerate(run): y = 606 + 92 * i; bad = i == 2; p = P(c); txt(">>>", 170, y, 42, 0xFF7FD6C6, "monob", a=p, rise=0); typed(t, 270, y, 42, NTEXT, "mono", c, 26, a=p, hold=.2); marker(1290, y - 46, tw(out, 46, "monob") + 40, 64, P(c2), 0xFFFF9C8C if bad else MARK, 1); txt(out, 1310, y, 46, INK, "monob", a=P(c2))
        with grp(a=V("c04:only when", "c06")): machine(1140, 200, 420, 230, "× 0.05" if G.t < at("c05:eight percent") else "× 0.08", P("c04:only when"), pulse("c04:a thousand", 1.2)); arrow(1060, 310, 1130, 310, P("c04:twenty thousand"), TEAL, 9); arrow(1570, 310, 1640, 310, P("c04:a thousand"), TEAL, 9)
        hand("say nothing: 5%", 1090, 745, 72, GOLD, a=V("c05:if you don't", "c05:and if you do", .8)); hand("what comes out?", 1090, 830, 72, GOLD, a=V("c06:what comes", "c08", .8)); hand("first place = sale", 900, 900, 72, GOLD, a=V("c08:python goes by", "c09", .8)); mark(1560, 866, True, P("c09:and whoever"), 34)
        q = V("c06", "c09"); hand("somebody forgot the sale", 1090, 320, 76, RED, a=V("c06:now somebody", "c08", .9)); guess("c07", 1420, 420, "an error?"); txt("no error!", 1090, 290, 62, RED, "semi", a=V("c08:no error", "c09")); txt("0.08 went in as the sale", 1090, 380, 54, INK, "semi", a=V("c08:it took", "c09")); hand("say it by name", 1090, 330, 92, TEAL, a=P("c09:so say it", .9))
def walls(x, y, w, h, a, name=""):
    if a <= .004: return
    G.c.drawRoundRect(rect(x, y, w, h), 20, 20, fill(WHITE, a)); G.c.drawRoundRect(rect(x, y, w, h), 20, 20, stroke(DEEP, 18, a)); txt(name, x + 50, y + 84, 46, DEEP, "monob", a=a); log("t", x, y, w, h, a)
def s_walls():
    gone = P("d02:and then the function", .7, io); ot = P("d03", .5)
    txt("A function has walls.", 960, 480, 130, INK, "head", "c", V("d01:a function has", "d02")); a = P("d02")
    walls(130, 200, 800, 560, a, "tax(100)"); p = P("d02:there's a box"); q = 1 - gone
    with grp(530, 520, dy=40 * gone, a=q): card(330, 400, 400, 230, "y", p, 18, hard=GOLDD); txt("118", 530, 530, 110, INK, "bold", "c", P("d02:it's a hundred")); txt("total", 530, 606, 44, GOLDD, "monob", "c", p)
    arrow(40, 480, 120, 480, a * 0, TEAL); txt("gone", 530, 540, 80, SOFT, "semi", "c", P("d04:it was gone")); ghost(330, 400, 400, 230, gone, 18)
    term(1000, 200, 790, 560, [("d02:this one works", "result = tax(100)", ">"), ("d02:and then the function", "print(result)", ">"), ("d02:and then the function+1.2", "118.0", "o"), ("d03:i print", "print(total)", ">"), ("d04", "NameError: name 'total'", "r"), ("d04+0.2", "is not defined", "r")], "python", a, 40); guess("d03", 1390, 850, "what comes out?"); hand("“total? never heard of it”", 960, 930, 92, RED, "c", P("d04:total", .9))
def s_kitchen():
    a = P("d05:think of a kitchen"); hand("annoying?", 960, 560, 130, SOFT, "c", V("d05", "d05:think of a", .8)); walls(560, 190, 800, 560, a, ""); ic("chef-hat", 960, 330, 150, a, DEEP); ic("cooking-pot", 960 + 5 * math.sin(G.t * 9), 540, 190, a, TEAL); [G.c.drawCircle(900 + 60 * i + 10 * math.sin(G.t * 3 + i), 420 - 26 * ((G.t * .9 + i * .3) % 1), 9, fill(HAIR, a * (1 - (G.t * .9 + i * .3) % 1))) for i in range(3)]
    for x, t, c in ((560, "( )", "d06:through the brackets"), (1360, "return", "d06:through return")): G.c.drawRoundRect(rect(x - 30, 440, 60, 150), 10, 10, fill(PAPER, a)); G.c.drawRoundRect(rect(x - 30, 440, 60, 150), 10, 10, stroke(GOLDD, 8, a)); txt(t, x, 680, 54, GOLDD, "monob", "c", P(c)) if 0 else None
    i_ = P("d05:you order"); ou = P("d05:and your food"); person("new", 250, 520, 220, P("d05:you don't walk"), "glad", .6); arrow(390, 515, 520, 515, i_, TEAL, 10); arrow(1400, 515, 1530, 515, ou, TEAL, 10); disc("utensils", 1650, 515, 90, ou, "t")
    txt("goes in through the brackets", 560, 870, 54, INDIGO, "semi", "c", V("d06", "d07")); txt("comes out through return", 1360, 870, 54, TEAL, "semi", "c", V("d06:what comes out", "d07")); hand("nothing else gets in or out", 960, 970, 78, RED, "c", V("d06:and nothing else", "d07", .9))
    g = P("d07:because then"); [disc("utensils", 700 + 260 * i, 880, 64, P(at("d07:the same order") + .2 * i), "t") for i in range(3)]; [mark(752 + 260 * i, 836, True, P(at("d07:so you can test") + .15 * i), 30) for i in range(3)]; txt("same order, same plate", 960, 1000, 60, TEAL, "semi", "c", P("d07:the same plate"))
def s_job():
    o = 1 - P("e02-0.3", .35)
    with grp(a=o): head("One function,", 960, 480, 180, INK, "c", "e01:one function"); head("one job.", 960, 680, 180, TEAL, "c", "e01:one job")
    if o < 1:
        a = 1 - o; z = P("e03", .7, io); card(130, 200, 800, 700, "r", a, 24, hard=RED); txt("run_everything( )", 180, 290, 52, RED, "monob", a=a)
        for i, (t, n, c) in enumerate((("read the file", "file-text", "e02:read the file"), ("clean the numbers", "eraser", "e02:cleaned the"), ("check them", "check", "e02:checked them"), ("send the messages", "send", "e02:and sent"))):
            p = P(c); y = 390 + 125 * i; ic(n, 230, y, 62, p, INK); txt(t, 300, y + 18, 50, INK, "semi", a=p); j = P(at("e03:if you need") + .2 * i); (txt("and", 860, y - 46, 48, RED, "bold", "c", j), G.c.drawCircle(860, y - 62, 50, stroke(RED, 6, j))) if i else None; d = P(at("e03:it's probably two") + .15 * i, .7); card(1100, y - 56, 620, 104, "t", d, 18, soft=False, hard=TEAL); txt(["read_list", "clean_mobile", "is_valid", "send_all"][i] + "( )", 1150, y + 16, 48, TEAL, "monob", a=d); arrow(950, y, 1080, y, d, TEAL, 7)
        hand("where do you look?", 1330, 480, 96, RED, "c", V("e02:where do you", "e03:if you need", .9)); txt("say it out loud", 1330, 560, 64, INK, "semi", "c", V("e03:say out loud", "e03:it's probably two"))
NUM13 = "+91 (0) 98450 12345"
def s_digits():
    f = lambda i: 0 if NUM13[i].isdigit() else io((G.t - at("e04:the plus") - .09 * i) / .7); j = P("e06", .8, io)
    with grp(a=1 - P("e06-0.3", .35)): txt("keep only the digits", 960, 250, 72, INK, "semi", "c", V("e04:throw away", "e05")); tiles(NUM13, 960, 400, 74, P("e04"), f, lambda i: "t" if NUM13[i].isdigit() and G.t > at("e04:the plus") + 1.6 else "w", cue=at("e04")); editor(250, 560, 1420, 270, "phone_utils.py", P("e05")); codeline("def digits_only(text):", 300, 690, 46, P("e05")); codeline('    return "".join(ch for ch in text if ch.isdigit())', 300, 766, 38, P("e05:go through")); hand("digits only: you know what it does", 960, 950, 84, TEAL, "c", P("e05:digits only", 1.0))
    if j > 0:
        for i, s in enumerate(("9845012345", "919845012345", "09845012345", "9109845012345")): y = 230 + 180 * i; n = len(s) - 10; txt(FOUR[i], 560, y + 16, 40, SOFT, "mono", "r", P(at("e06") + .12 * i)); arrow(590, y, 690, y, P(at("e06") + .12 * i), SOFT, 7); w = 72; tiles(s, 1740 - (len(s) * (w + 8) - 8) / 2, y, w, 1, None, lambda k, n=n: "r" if k < n and G.t > at("e06:they've got") else "t", cue=at("e06") + .2 + .12 * i)
        hand("different in front", 960, 985, 84, RED, "c", P("e06:they've got", .9)) 
def s_cut():
    o = 1 - P("f02-0.3", .35)
    with grp(a=o):
        tiles("9845012345", 1060, 430, 104, 1, None, lambda i: "y" if i == 0 and G.t > at("f01:a six") - .1 else "t", cue=at("f01")); txt("10 digits", 1060, 600, 62, TEAL, "semi", "c", P("f01:ten digits")); [txt(c, 520 + 62 * i, 290, 64, GOLDD, "monob", "c", P(at("f01:a six") + .25 * i)) for i, c in enumerate("6789")]
        b = P("f01:ninety one that's"); z = P("f01:or a zero"); txt("in front, maybe", 300, 690, 56, SOFT, "semi", "c", P("f01:in front")); tiles("91", 200, 790, 92, b, None, lambda i: "r"); tiles("0", 420, 790, 92, z, None, lambda i: "a"); txt("the country", 200, 900, 44, RED, "semi", "c", b); txt("a zero", 420, 900, 44, AMBER, "semi", "c", z); hand("or both", 620, 810, 76, RED, a=P("f01:or both", .7))
    if o < 1:
        a = 1 - o; sw = P("f04", .5); editor(130, 190, 1010, 290, "phone_utils.py", a); [codeline(t, 170, 312 + 64 * i, 42, P(c)) for i, (t, c) in enumerate((("def clean_mobile(raw):", "f02"), ("    d = digits_only(raw)", "f02:clean mobile"), ('    if d.startswith("91"): d = d[2:]', "f02:if it starts")))]
        c1 = io((G.t - at("f03:the ninety one goes")) / .7); tiles("919845012345", 960, 660, 92, P("f03") * (1 - sw), lambda i: c1 if i < 2 else 0, lambda i: "r" if i < 2 else "t"); txt("10 digits left", 960, 830, 66, TEAL, "semi", "c", P("f03:ten digits") * (1 - sw)); mark(700, 812, True, P("f03:perfect") * (1 - sw), 40)
        if sw > 0: c2 = io((G.t - at("f06:the function cuts")) / .7); g = P("f07:the number's just", 1.0, io); tiles("9198765432", 960, 660, 104, 1 - g, lambda i: c2 if i < 2 else 0, lambda i: "r" if i < 2 and G.t > at("f05") else "w", cue=at("f04:nine one")); guess("f05", 960, 860, "what happens?"); head("8 digits", 960, 870, 110, RED, "c", "f06:only eight", a=None) if G.t < at("f07") else None; hand("that wasn't the country", 960, 980, 80, RED, "c", V("f06:but that wasn't", "f06:this person", .9)); hand("the number just begins with 91", 960, 980, 80, RED, "c", V("f06:this person", "f07", 1.0)); txt("None", 960, 690, 130, RED, "monob", "c", P("f07:the number's just+0.9")); txt("no error, and no message, ever", 960, 870, 66, INK, "semi", "c", P("f07:and that customer"))
RULE = [("def clean_mobile(raw):", "f08"), ("    d = digits_only(raw)", "f08"), ('    if len(d) == 13 and d.startswith("910"):', "f09:thirteen"), ("        d = d[3:]", "f09:cut three"), ('    elif len(d) == 12 and d.startswith("91"):', "f09:if it has"), ("        d = d[2:]", "f09:then cut"), ('    elif len(d) == 11 and d.startswith("0"):', "f09:eleven"), ("        d = d[1:]", "f09:cut one"), ('    if len(d) == 10 and d[0] in "6789":', "f10:are there"), ('        return "+91" + d', "f10:then put"), ("    return None", "f10:return none")]
def s_count():
    k = P("f09", .8, io)
    with grp(a=1 - k):
        for i, (s, t, c, n) in enumerate((("919845012345", "with the country", "f08:with the country", 2), ("9198765432", "without it", "f08:without it", 0))): y = 340 + 340 * i; p = P(c); tiles(s, 820, y, 92, 1, None, lambda j, n=n: "r" if j < n else "t", cue=at(c)); txt(t, 820, y + 130, 52, SOFT, "semi", "c", p); head(str(len(s)), 1620, y + 50, 180, TEAL, "c", a=p)
        head("Count.", 960, 560, 220, TEAL, "c", "f08:count", a=None) if G.t < at("f08:with the country") - .1 else None
    if k > 0:
        editor(130, 180, 1180, 790, "phone_utils.py", k); act = [V("f09:if it has", "f09:eleven"), V("f09:eleven", "f09:thirteen"), V("f09:thirteen", "f10"), P("f10:are there")]; ys = lambda i: 304 + 62 * i
        for a_, l0 in zip(act, (4, 6, 2, 8)): G.c.drawRoundRect(rect(146, ys(l0) - 44, 1148, 122), 8, 8, fill(0xFF2C5A5E, a_))
        [codeline(t, 170, ys(i), 38, P(c)) for i, (t, c) in enumerate(RULE)]
        for i, (n, c, t, c2) in enumerate((("12", "f09:if it has", "cut 2", "f09:then cut"), ("11", "f09:eleven", "cut 1", "f09:cut one"), ("13", "f09:thirteen", "cut 3", "f09:cut three"))): p = P(c); y = 290 + 160 * i; num(n, 1430, y, "t", p, 130, 110, 64); txt(t, 1530, y + 20, 60, RED, "semi", a=P(c2))
        txt("+91 ...", 1390, 790, 60, TEAL, "monob", a=P("f10:then put")); txt("None", 1390, 890, 60, RED, "monob", a=P("f10:return none")); txt("= somebody look", 1390, 950, 40, SOFT, "semi", a=P("f10:i don't know"))
GO = [("9845012345", 0, "g01:ten digits", "g01:nothing"), ("919845012345", 2, "g01:twelve", "g01:cut two"), ("09845012345", 1, "g01:eleven", "g01:cut one"), ("9109845012345", 3, "g01:thirteen", "g01:cut three")]
def s_through():
    o = 1 - P("g03-0.3", .35)
    with grp(a=o):
        for i, (s, n, c, c2) in enumerate(GO): y = 250 + 180 * i; p = P(c); cc = io((G.t - at(c2)) / .6) if n else 0; w = 62; ghost(130, y - 62, 1120, 124, P(at("g01") + .08 * i) * (1 - p), 16); num(str(len(s)), 190, y, "t", p, 110, 96, 54); tiles(s, 1240 - (len(s) * (w + 8) - 8) / 2, y, w, 1, lambda k, n=n, cc=cc: cc if k < n else 0, lambda k, n=n: "r" if k < n else "t", cue=at(c)) if G.t > at(c) - .1 else None; q = P(at("g02") + .12 * i); txt(OK, 1330, y + 16, 48, INK, "monob", a=q); marker(1318, y - 36, 440, 66, P("g02:four times"), MARK, .0)
        hand("one person, one number, one message", 960, 1000, 88, TEAL, "c", P("g02:one person", 1.1)); [line(1330, 272 + 180 * i, 1740, 272 + 180 * i, P(at("g02:four times") + .08 * i), TEAL, 6) for i in range(4)]
    if o < 1:
        f = P("g05+0.05", .5, io); a = 1 - o
        with grp(a=a * (1 - P("g05-0.3", .35))):
            for i, (s, c, out, c2, why, ok) in enumerate(((("9198765432"), "g03", "+919198765432", "g03:it survives", "10 digits: nothing cut", True), ("12345", "g04", "None", "g04:none", "too short", False), ("1234567890", "g04:and this one", "None", "g04:starts with a one", "starts with 1", False))): y = 290 + 250 * i; p = P(c); tiles(s, 130 + (len(s) * 82 - 8) / 2, y, 74, 1, None, lambda k, ok=ok: "t" if ok else "d", cue=at(c)) if G.t > at(c) - .1 else None; txt(why, 130, y + 110, 48, SOFT, "semi", a=P(at(c) + .9)); arrow(980, y, 1110, y, P(c2), TEAL if ok else RED, 8); txt(out, 1150, y + 20, 60, TEAL if ok else RED, "monob", a=P(c2)); mark(1730, y, ok, P(c2), 42)
        if f > 0:
            ALL = ["def digits_only(text):", '    return "".join(ch for ch in text if ch.isdigit())', ""] + [t for t, _ in RULE]; editor(130, 170, 1180, 830, "phone_utils.py", f); [codeline(t, 170, 282 + 50 * i - (18 if i > 2 else 0), 33, P(at("g05") + .05 * i)) for i, t in enumerate(ALL)]; head("13 lines", 1560, 430, 110, TEAL, "c", "g05:thirteen"); head("2 functions", 1560, 570, 82, INDIGO, "c", "g05:in two"); hand("yours", 1560, 760, 120, DEEP, "c", P("g05:and you can", .7))
AS = [("assert clean_mobile(\"09845012345\") == \"+919845012345\"", "the zero", "h03:the one with the zero"), ("assert clean_mobile(\"12345\") is None", "the short one", "h03:the short one"), ("assert clean_mobile(\"91987 65432\") == \"+919198765432\"", "starts with 91", "h03:and the one")]
def s_assert():
    o = 1 - P("h04-0.3", .35)
    with grp(a=o):
        txt("does it still work next month?", 960, 520, 84, INK, "semi", "c", V("h01", "h02")); b = V("h02", "h03"); head("assert", 960, 380, 210, TEAL, "c", "h02", a=None) if G.t < at("h03") - .3 else None; hand("= I insist", 960, 520, 110, DEEP, "c", V("h02:i insist", "h03", .7))
        for x, n, t, c, ok in ((560, "check", "true: nothing happens", "h02:if that's true", True), (1360, "siren", "false: it stops and shouts", "h02:and if it isn't", False)): p = V(c, "h03"); disc(n, x, 710, 84, p, "t" if ok else "r"); txt(t, x, 870, 54, TEAL if ok else RED, "semi", "c", p)
        w = P("h03"); editor(130, 220, 1660, 560, "test_phone_utils.py", w); [(codeline(t, 180, 380 + 150 * i, 42, P(c)), txt("# " + l, 180, 320 + 150 * i, 38, NDIM, "mono", a=P(c)), tick(1700, 366 + 150 * i, 24, P(at(c) + .7), 0xFF8FE0B5, 9)) for i, (t, l, c) in enumerate(AS)]; hand("one line for every strange number", 960, 910, 90, TEAL, "c", P("h03:so he writes", 1.0))
    if o < 1:
        a = 1 - o; e = 1 - P("h07-0.3", .35); cut = P("h04:i'll take it", .6, io)
        with grp(a=a * e):
            editor(130, 200, 1100, 230, "phone_utils.py", 1); x1 = 170 + font("mono", 38).measureText("m") * 9; W1 = font("mono", 38).measureText("m") * 17; G.c.drawRoundRect(rect(x1 - 6, 296, W1, 62), 8, 8, fill(0xFF6E3A32, P("h04:this length") * (1 - cut))); codeline("    elif len(d) == 12 and d.startswith(\"91\"):" if cut < .5 else "    elif d.startswith(\"91\"):", 170, 340, 38, 1.0)
            person("lucas", 1520, 330, 250, P("h04"), "glad" if G.t < at("h06") else "oh", -.5); hand("looks complicated", 1520, 530, 70, SOFT, "c", V("h04:looks complicated", "h06", .8)); guess("h05", 960, 620, "what happens?")
            term(130, 500, 1660, 430, [("h06", "python test_phone_utils.py", "$"), ("h06:and it shouts", "assert clean_mobile(\"91987 65432\") == \"+919198765432\"", "o"), ("h06:assertion", "AssertionError", "r")], "terminal", P("h06"), 44); hand("the number that would have disappeared", 960, 1000, 80, RED, "c", P("h06:exactly at", 1.0))
        if e < 1:
            n = 1 - P("h08-0.3", .35); b = a * P("h07+0.05", .4)
            with grp(960, 540, r=-2, a=b * n): card(480, 230, 960, 520, "y", 1, 8, hard=GOLDD); hand("This looks strange,", 560, 400, 110, INK, a=P("h07:this looks", .9)); hand("but it's there for a reason.", 540, 560, 84, INK, a=P("h07:but it's there", .9)); txt("to the next person", 960, 690, 52, GOLDD, "semi", "c", P("h07:it's a note"))
            with grp(a=b * n): hand("usually you", 960, 920, 100, RED, "c", P("h07:is usually you", .7))
            if n < 1: m = P("h08+0.05", .4); machine(680, 320, 560, 300, "clean_mobile", m); arrow(470, 470, 660, 470, P("h08:something goes"), TEAL, 11); arrow(1260, 470, 1450, 470, P("h08:something comes"), TEAL, 11); [(disc(k, 620 + 640 * i, 810, 74, P(c), "d"), txt(t, 720 + 640 * i, 830, 50, SOFT, "semi", a=P(c)), cross(620 + 640 * i, 810, 48, P(at(c) + .3, .4), 10)) for i, (k, t, c) in enumerate((("file", "no file", "h08:you don't need"), ("users", "no 3,000 customers", "h08:or three")))]
def s_import():
    o = 1 - P("i03-0.3", .35)
    with grp(a=o):
        card(570, 200, 780, 220, "t", P("i01:he puts"), 24, hard=TEAL); ic("file", 670, 310, 90, P("i01:he puts"), TEAL); txt("phone_utils.py", 750, 300, 58, TEAL, "monob", a=P("i01:phone utils")); txt("digits_only, clean_mobile", 750, 360, 34, SOFT, "mono", a=P("i01:phone utils")); fx = P("i02:he fixes something" if 0 else "i02:the next time")
        for i, n in enumerate(("clean.py", "report.py", "remind.py")): x = 130 + 570 * i; p = P(at("i01:and in every") + .15 * i); window(x, 600, 520, 300, n, p); txt("from phone_utils", x + 30, 735, 36, INK, "mono", a=P(at("i01:from phone") + .1 * i)); txt("import clean_mobile", x + 30, 790, 36, INK, "mono", a=P(at("i01:import") + .1 * i)); arrow(lerp(960, x + 260, .4), 440, x + 260, 590, P(at("i01:from phone") + .1 * i), TEAL, 8); mark(x + 500, 606, True, P(at("i02:he fixes it for") + .12 * i), 42)
        mark(1340, 210, True, fx, 46); hand("fixed once, fixed for everyone", 960, 1000, 84, TEAL, "c", P("i02:he fixes it for", 1.0))
    if o < 1: a = 1 - o; txt("the whole time", 960, 560, 130, INK, "head", "c", V("i03:you've been-0.3", "i03:print")); [machine(330 + 680 * i, 300, 580, 300, t, P(c)) for i, (t, c) in enumerate((("print( )", "i03:print"), ("len( )", "i03:len")))]; hand("somebody else wrote these", 960, 760, 88, DEEP, "c", P("i03:somebody else", 1.0)); hand("and you never looked inside", 960, 900, 88, TEAL, "c", P("i03:and you've never", 1.0)); [spark(620 + 680 * i, 450, "i03:that's the best", 250) for i in range(2)]
def olist(x, y, its, a, tone="w", w=150):
    """A list: a tray with things in it."""
    if a <= .004: return
    G.c.drawRoundRect(rect(x, y, 560, 170), 20, 20, fill(mix(TONES[tone][1], WHITE, .4), a)); G.c.drawRoundRect(rect(x, y, 560, 170), 20, 20, stroke(TONES[tone][0], 7, a)); [card(x + 26 + 176 * i, y + 30, w, 110, k, p, 14, soft=False) or txt(t, x + 26 + 176 * i + w / 2, y + 104, 58, TONES[k][0] if k != "w" else INK, "monob", "c", p) for i, (t, k, p) in enumerate(its)]; log("t", x, y, 560, 170, a)
def s_trap():
    o = 1 - P("j05-0.3", .35); z = P("j07", .6)
    with grp(a=o):
        editor(130, 190, 1100, 300, "orders.py", P("j01")); G.c.drawRoundRect(rect(170 + 25.2 * 21, 274, 25.2 * 9 + 10, 60), 8, 8, fill(0xFF6B5B1E, V("j01:it starts with", "j02"))); [codeline(t, 170, 318 + 64 * i, 42, P(c)) for i, (t, c) in enumerate((("def add_order(order, orders=[]):", "j01"), ("    orders.append(order)", "j01:puts an order"), ("    return orders", "j01:puts an order+0.4")))]
        term(130, 540, 1100, 420, [("j02:add order", 'add_order("A1")', ">"), ("j02:you get", "['A1']", "g"), ("j03", 'add_order("B2")', ">"), ("j04", "['A1', 'B2']", "y")], "python", P("j02"), 46)
        olist(1270, 250, [("A1", "t", P("j02:with a one" if 0 else "j02:you get"))], P("j01:an empty one"), "t"); txt("an empty list", 1550, 480, 50, SOFT, "semi", "c", V("j01:an empty one", "j02")); txt("first call", 1550, 480, 50, SOFT, "semi", "c", P("j02")); olist(1270, 600, [("A1", "r", P("j04")), ("B2", "t", P("j04:and b two"))], P("j03"), "r" if G.t > at("j04") else "d"); txt("second call", 1550, 830, 50, SOFT, "semi", "c", P("j03")); guess("j03", 1550, 930, "what's in it?"); hand("the old order!", 1550, 950, 84, RED, "c", P("j04:the old order", .8))
    if o < 1:
        a = 1 - o; e = 1 - P("j07-0.3", .35)
        with grp(a=a * e):
            g = 1 - P("j06-0.3", .35)
            with grp(a=g): txt("def", 380, 400, 190, INDIGO, "monob", "c", P("j05:python makes")); txt("read once", 380, 500, 56, SOFT, "semi", "c", P("j05:python makes")); arrow(560, 360, 720, 360, P("j05:only once"), INDIGO, 10); olist(760, 275, [("A1", "r", P("j05:and it's been")), ("B2", "r", P("j05:and it's been+0.4"))], P("j05:only once"), "i"); [(chip(t, 740 + 300 * i, 680, 50, "d", P(at("j05:it isn't a new") + .25 * i)), arrow(740 + 300 * i, 630, 940 + 100 * i, 470, P(at("j05:it's the same one") + .2 * i), RED, 7)) for i, t in enumerate(("call 1", "call 2", "call 3"))]; hand("the same list, again and again", 1040, 860, 92, RED, "c", P("j05:it's the same one", 1.0))
            if g < 1:
                b = 1 - g; ic("phone", 420, 480, 240, b, SOFT); card(720, 220, 520, 620, "y", b, 10, hard=GOLDD); [G.c.drawCircle(760 + 55 * i, 236, 11, fill(GOLDD, b)) for i in range(9)]; [hand(t, 790, 390 + 130 * i, 100, INK, a=P(at("j06:like a notepad") + .5 * i, .5)) for i, t in enumerate(("A1", "B2"))]; fr = V("j06:you think", "j06:but you get"); card(1340, 260, 440, 540, "w", fr, 10, hard=HAIR); txt("a fresh page?", 1560, 540, 56, SOFT, "semi", "c", fr); hand("you get the notepad", 1330, 960, 92, RED, "c", P("j06:but you get", .9)) 
        if e < 1:
            b = a * (1 - e); editor(130, 190, 1100, 430, "orders.py", b); [codeline(t, 170, 318 + 64 * i, 42, P(c)) for i, (t, c) in enumerate((("def add_order(order, orders=None):", "j07:orders equals"), ("    if orders is None:", "j07:if it's none"), ("        orders = []", "j07:make a new"), ("    orders.append(order)", "j07:make a new+0.4"), ("    return orders", "j07:make a new+0.6")))]
            [olist(1270, 200 + 230 * i, [(t, "t", P(at("j07:now there's a") + .3 * i + .2))], P(at("j07:now there's a") + .3 * i), "t") for i, t in enumerate(("A1", "B2"))]
            for i, (t, ok, c) in enumerate((("numbers, text", True, "j08"), ("lists, dictionaries", False, "j08:lists and"))): y = 740 + 120 * i; p = P(c); mark(190, y, ok, p, 42); txt(t, 270, y + 20, 64, TEAL if ok else RED, "semi", a=p)
            hand("a favourite in interviews", 1290, 820, 88, INDIGO, "c", P("j08:and it's a favourite", 1.0))
def s_quiz(): quiz([("k02", 1, ["pay = commission", "No brackets. What's in pay?"], "k03", "The function itself", ["The recipe, not the meal.", "The brackets cook it."], True), ("k04", 2, ["It prints the price, no return.", "And then: price + 40?"], "k05", "TypeError", ["It hands you None,", "and None + 40 doesn't work."], False), ("k06", 3, ["load_and_clean_and_send( )", "What's wrong with it?"], "k07", "Two times “and”", ["That's three functions."], False)], "Three short ones")
def s_inter(): interview("What is a function?", [("l02", [("A named piece of code ", TEAL, "semi"), ("that does one job.", INK, "sans")]), ("l02:inputs go", [("In and out: ", TEAL, "semi"), ("parameters in, return out.", INK, "sans")]), ("l02:i write it", [("Write it once, ", TEAL, "semi"), ("use it everywhere, test it alone.", INK, "sans")]), ("l03", [("Keep it small. ", TEAL, "semi"), ("No file or internet needed to test it.", INK, "sans")])], tail=("l04:the number", "+ 91987 65432"))
def s_try():
    o = 1 - P("m04-0.3", .35)
    with grp(a=o):
        u = P("m02", .6, io); editor(130, 200, 780, 520, "your_script.py", P("m01")); [bar(180, 320 + 46 * i, [420, 520, 360, 480, 300, 420, 520, 360][i], 20, 1, "y" if i in (1, 2, 5 + 1, 7) and G.t > at("m01:that you've used") else "d", P(at("m01") + .06 * i) * (.9 if i in (1, 2, 6, 7) else .35), 8, edge=False) for i in range(8)]; arrow(930, 440, 1050, 440, P("m01:make it a function"), TEAL, 10); machine(1080, 320, 660, 240, "your_name( )", P("m01:make it a function"))
        for i, (t, c, k) in enumerate((("a normal case", "m02:a normal", "t"), ("a strange one", "m02:a strange", "a"), ("one that has to fail", "m02:and one", "r"))): x = [330, 870, 1470][i]; chip("assert", x, 800, 44, k, P(c)); txt(t, x, 890, 54, TONES[k][0], "semi", "c", P(c))
        hand("no good name = not clear yet", 1410, 670, 70, RED, "c", P("m03:if you can't", 1.0))
    if o < 1: a = 1 - o; person("maria", 560, 520, 400, a, "glad", .5); bubble(900, 400, 800, 190, "t", P("m04:one message")); txt("Your order is ready!", 960, 520, 72, TEAL, "semi", a=P("m04:one message")); hand("one message. Finally.", 1300, 780, 110, RED, "c", P("m04:finally", .8))
SCENES = [("a01", s_four, "r"), ("a04", s_list, "r"), ("b01", s_copy, "r"), ("c01", s_tiny, "r"), ("d01", s_walls, "d"), ("d05", s_kitchen, "r"), ("e01", s_job, "r"), ("e04", s_digits, "r"), ("f01", s_cut, "d"), ("f08", s_count, "r"), ("g01", s_through, "r"), ("h01", s_assert, "r"), ("i01", s_import, "d"), ("j01", s_trap, "r"), ("k01", s_quiz, "r"), ("l01", s_inter, "r"), ("m01", s_try, "r")]
