"""Your first n8n workflow: the drawings. The tidied names, numbers and the small-letters switch are what expressions.js gives."""
import math
import numpy as np, skia
import kit
from kit import *
from common import *
TITLE = ["Your first", "n8n workflow"]; SUB = "three hundred emails, by accident"; SIGNS = ["zap", "package", "receipt", "send"]; NEXT = "Files and errors"
CHAPTERS = dict(a="just a test", b="the belt", c="the one rule", d="where it runs", e="the pin", f="tidy parcels", g="the doorman", h="two ways", i="the receipt", j="let it loose", k="your turn", l="in an interview", m="try it")
kit.PEOPLE.update(shalini=(0xFFB57B54, 0xFF1B1517, 0xFFB36B05, "long"), tutor=(0xFFE0AE86, 0xFF6B4A33, 0xFF3E6FA8, "short"), student=(0xFFCB9470, 0xFF2B2024, 0xFF2F7F6A, "curly"))
NODES = [("zap", "Row added", "t"), ("wrench", "Tidy enquiry", "i"), ("copy", "Remove duplicates", "a"), ("git-branch", "SAT?", "d"), ("mail", "Send email", "r"), ("megaphone", "Tell the teachers", "t")]
CARD4 = [("tom reed", "7700 900123", "sat", "small letters", "e04:one who wrote"), ("Mia Long", "", "IELTS", "no number", "e04:one who left"), ("ANNA BELL", "+44 7700 900456", "SAT", "signed up twice", "e04:and one who"), ("Anna Bell", "07700900456", "SAT", "signed up twice", "e04:and one who")]
def belt(x, y, w, a, run=True):
    """A conveyor belt with turning rollers."""
    if a <= .004: return
    G.c.drawRoundRect(rect(x, y, w, 34), 17, 17, fill(DEEP, a)); n = int(w / 70)
    with clip(x + 8, y, w - 16, 34, 14):
        for i in range(n + 2): X = x + 70 * i + (G.t * 90 % 70 if run else 0) - 35; G.c.drawLine(X, y + 6, X - 12, y + 28, stroke(mix(DEEP, WHITE, .35), 5, a))
    for X in (x + 60, x + w - 60): line(X, y + 34, X, y + 92, a, DEEP, 12)
    log("b", x, y, w, 90, a)
def parcel(x, y, s, a, tone="a", label="", size=None):
    """A parcel; x, y is the middle of its foot."""
    if a <= .004: return
    k, f = TONES[tone]; w, h = s * 1.2, s
    with pop(x, y - h / 2, a): G.c.drawRoundRect(rect(x - w / 2, y - h, w, h), 8, 8, fill(f, a)); G.c.drawRoundRect(rect(x - w / 2, y - h, w, h), 8, 8, stroke(k, max(3, s * .045), a)); G.c.drawRect(rect(x - w * .07, y - h + 2, w * .14, h * .34), fill(mix(f, k, .4), a))
    if label: txt(label, x, y - h * .2, size or s * .26, INK, "semi", "c", a, 0)
def node(i, x, y, s, a, name=None, hot=0.0, done=False, size=42, n=None):
    """A station: an icon on a square, its name below. n: how many parcels went through."""
    if a <= .004: return
    ic_, nm, k = NODES[i] if isinstance(i, int) else i
    card(x - s / 2, y - s / 2, s, s, k if hot < .5 else "y", a, s * .2, hard=TONES[k][0]); ic(ic_, x, y, s * .52, a, TONES[k][0]); txt(nm if name is None else name, x, y + s / 2 + size * 1.35, size, INK, "semi", "c", a)
    if done: mark(x + s / 2, y - s / 2, True, P(done) if isinstance(done, str) else 1, s * .17)
    if n: chip(str(n), x, y - s / 2 - 46, 40, "w", a, f="bold")
def wire(x0, x1, y, a, n="", k=TEAL): arrow(x0, y, x1, y, a, k, 7); txt(n, (x0 + x1) / 2, y - 24, 36, SOFT, "semi", "c", a)
def letterfly(x, y, s, a): ic("mail", x, y, s, a, TEAL)
def expr(s, x, y, size, a, w=None):
    """An n8n field with an expression in it."""
    if a <= .004: return
    w = w or font("monob", size).measureText(s) + size * 1.6; card(x, y - size * 1.15, w, size * 1.9, "n", a, 12, soft=False, spring=False); G.c.drawString(s, x + size * .8, y + size * .18, font("monob", size), fill(0xFF8FE0B5, a)); log("t", x, y - size, w, size * 1.6, a, s)
def s_open():
    for _ in on("a01", "a02"): who("shalini", "Shalini", 430, 430, 290, "a01", "glad", .5); card(960, 400, 620, 180, "t", P("a01:so she presses"), 90, hard=TEAL); dn = pulse("a01:just a test", .5); txt("Test workflow", 1270, 512 + 8 * dn, 72, TEAL, "bold", "c", P("a01:so she presses")); ic("mouse-pointer-click", 1500, 620 - 26 * dn, 120, P("a01:just a test"), INK); txt("just a test", 1270, 760, 56, SOFT, "semi", "c", P("a01:just a test"))
    for _ in on("a02", "a05"):
        r = 9 * math.sin(G.t * 46) * (G.t > at("a02:starts to buzz")) * (G.t < at("a04")); G.c.drawRoundRect(rect(170 + r, 200, 430, 740), 54, 54, fill(DEEP, P("a02:and then her"))); G.c.drawRoundRect(rect(192 + r, 232, 386, 676), 36, 36, fill(PAPER, P("a02:and then her"))); n = int(300 * io((G.t - at("a02:starts to buzz")) / max(1, at("a03:welcome") - at("a02:starts to buzz")))); 
        with clip(192 + r, 232, 386, 676, 36):
            for j in range(7): yy = 260 + ((j * 104 + G.t * 210 * (G.t < at("a04"))) % 728) - 60; G.c.drawRoundRect(rect(214 + r, yy, 342, 84), 16, 16, fill(TEALF, P("a02:starts to buzz"))); ic("mail", 262 + r, yy + 42, 44, P("a02:starts to buzz"), TEAL); bar(304 + r, yy + 26, 210, 12, 1, "d", P("a02:starts to buzz"), 5, edge=False); bar(304 + r, yy + 50, 150, 12, 1, "d", P("a02:starts to buzz"), 5, edge=False)
        txt(str(n), 1200, 440, 300, RED, "bold", "c", P("a02:and it doesn't") if G.t < at("a03") else 1, 0); txt("emails sent", 1200, 540, 66, INK, "semi", "c", P("a03")); speak(["Welcome to our school, we're", "so glad that you're here."], 760, 620, "a03:welcome", "w", "l", 56); hand("some finished two years ago", 1240, 920, 84, RED, "c", V("a03:some of them", "a04", .9)); guess("a04", 1240, 900, "every box was green. why 300?")
    for _ in on("a05", "a06"): ic("key-round", 960, 430, 260, P("a05"), GOLDD); txt("one rule", 960, 740, 130, INK, "bold", "c", P("a05:one rule"))
    for _ in on("a06"):
        for i in range(5): node(i, 300 + 330 * i, 430, 170, P(at("a06:build it again") + .15 * i), ["Row added", "Tidy", "Doorman", "SAT?", "Email"][i], size=46); wire(395 + 330 * i, 530 + 330 * i, 430, P(at("a06:build it again") + .15 * i + .2)) if i < 4 else None
        txt("every new student, within a minute or two", 960, 780, 68, TEAL, "semi", "c", P("a06:so that it welcomes")); hand("and wakes nobody up", 960, 900, 92, INDIGO, "c", P("a06:and wakes", .9))
def sheet(x, y, w, rows_, a, hi=None, cols=("name", "phone", "course")):
    """The sheet with one row for every answer. rows_: (name, phone, course, arrival)."""
    if a <= .004: return
    cw = (.30, .42, .28); window(x, y, w, 120 + 76 * (len(rows_) + 1), "enquiries", a); X = [x + 34, x + 34 + w * cw[0], x + 34 + w * (cw[0] + cw[1])]
    for j, t in enumerate(cols): txt(t, X[j], y + 128, 38, SOFT, "semi", a=a)
    for i, r in enumerate(rows_):
        p = r[3]; yy = y + 204 + 76 * i; line(x + 20, yy - 52, x + w - 20, yy - 52, a, HAIR, 3); marker(x + 20, yy - 46, w - 40, 64, p if hi == i else 0); [txt(r[j], X[j], yy, 40, INK, "semi", a=p) for j in range(3)]
def s_belt():
    for _ in on("b01", "b03"):
        R = [("Ali Khan", "07700 900111", "IELTS", P("b01:and every answer")), ("Eva Stone", "07700 900222", "SAT", P("b01:and every answer+0.2")), ("Tom Reed", "07700 900123", "SAT", P("b01:as a new row"))]
        window(160, 210, 600, 520, "the school's website", P("b01:you fill in")); [(txt(t, 200, 350 + 110 * i, 38, SOFT, "semi", a=P("b01:you fill in")), G.c.drawRoundRect(rect(360, 306 + 110 * i, 350, 66), 10, 10, stroke(HAIR, 4, P("b01:you fill in"))), typed(v, 380, 352 + 110 * i, 38, INK, "semi", at("b01:you fill in") + .4 + .8 * i, 16, False)) for i, (t, v) in enumerate((("Name", "Tom Reed"), ("Phone", "07700 900123"), ("Course", "SAT")))]; flow(curve(780, 470, 870, 470, 0), P("b01:and every answer"), TEAL, 9, 2, 11); sheet(890, 230, 880, R, P("b01:lands in"), 2)
        [thing(n, s, 420 + 540 * i, 830, c, "tia"[i], 52, 44) for i, (n, s, c) in enumerate((("eye", "read it", "b02:somebody has"), ("mail", "write an email", "b02:write a friendly"), ("megaphone", "tell the teachers", "b02:and tell")))]
    for _ in on("b03", "b05"):
        mv = (G.t - at("b03:parcels come")) ; belt(130, 700, 1660, P("b03:think of a conveyor")); S_ = [420, 960, 1500]
        for i, x in enumerate(S_): node((("wrench", "", "i"), ("stamp", "", "a"), ("send", "", "t"))[i], x, 400, 170, P(at("b03:there are little") + .2 * i), ""); line(x, 490, x, 560, P(at("b03:there are little") + .2 * i), DEEP, 9)
        if G.t > at("b03:parcels come"):
            for j in range(5): x = 60 + ((mv * 130 + 420 * j) % 2100); parcel(x, 698, 120, min(P("b03:parcels come"), clamp((x - 90) / 80), clamp((1860 - x) / 80)), "a") if G.t < at("b04:one row in") or 1 else None
        txt("node", 960, 260, 76, INDIGO, "bold", "c", P("b04:the stations")); q = P("b04:and what's moving"); txt("item", 960, 880, 76, AMBER, "bold", "c", q); 
        if G.t > at("b04:one row in") - .1: 
            p = P("b04:one row in"); card(200, 560, 1520, 380, "w", p, 24, hard=AMBER); parcel(430, 890, 270, p, "a"); [(txt(a_, 760 + 480 * (i // 2), 670 + 130 * (i % 2), 42, SOFT, "semi", a=P(c)), txt(b_, 760 + 480 * (i // 2), 728 + 130 * (i % 2), 50, INK, "semi", a=P(c))) for i, (a_, b_, c) in enumerate((("name", "Tom Reed", "b04:a name"), ("phone", "07700 900123", "b04:a phone"), ("email", "tom@mail.test", "b04:an email"), ("course", "SAT", "b04:and the course")))]
    for _ in on("b05"): belt(760, 660, 1040, P("b05")); node(0, 420, 470, 260, P("b05:and the first"), "the trigger" if G.t > at("b05:that's the trigger") - .1 else "", size=72); parcel(lerp(820, 1300, io((G.t - at("b05:it lets them in")) / 1.5)), 658, 150, P("b05:it lets them in"), "a"); hand("it lets them in", 1250, 420, 100, TEAL, "c", P("b05:it lets them in", .9))
def s_rule():
    for _ in on("c01", "c02"): head("Every station works", 960, 420, 130, INK, "c", "c01:every station"); head("once for every parcel", 960, 600, 130, TEAL, "c", "c01:once for")
    for _ in on("c02", "c04"):
        belt(150, 640, 1620, P("c02")); node(4, 960, 360, 200, P("c02"), "Send email", size=46)
        st = "c02:one parcel" if G.t < at("c02:three parcels") else "c02:three parcels"; n = 1 if st == "c02:one parcel" else 3
        for j in range(n): u = clamp((G.t - at(st) - .45 * j) / 1.3); parcel(lerp(260, 860, io(u)) , 638, 130, P(at(st) + .45 * j, .3) * (1 - clamp((u - .8) / .2)), "a"); v = clamp((G.t - at(st) - .9 - .45 * j) / 1.0); ic("mail", lerp(1080, 1400 + 150 * j, io(v)), lerp(430, 560, io(v)), 110, clamp(v * 4), TEAL)
        txt(f"{n} in", 400, 830, 76, AMBER, "bold", "c", P("c02:one parcel")); txt(f"{n} out", 1480, 830, 76, TEAL, "bold", "c", P("c02:one email")); guess("c03", 960, 900, "so what happened?")
    for _ in on("c04", "c06"):
        q = P("c04:it takes all", 1.6, io); window(160, 200, 560, 720, "the whole sheet", P("c04:the trigger")); 
        for i in range(14): hot = P(at("c04:it takes all") + .07 * (13 - i), .4) if i < 13 else P("c04:the newest"); marker(184, 290 + 43 * i, 512, 36, hot, MARK, .9); bar(200, 300 + 43 * i, 150, 16, 1, "d", P("c04:the trigger"), 6, edge=False); bar(380, 300 + 43 * i, 280, 16, 1, "d", P("c04:the trigger"), 6, edge=False)
        belt(820, 700, 960, P("c05")); [parcel(870 + 104 * (i % 9) + 14 * (i // 9), 698 - 84 * (i // 9), 80, P(at("c05:three hundred parcels") + .035 * i), "atiyr"[i % 5]) for i in range(27)]; head("300", 1040, 340, 170, RED, "c", "c05:three hundred rows"); node(4, 1640, 275, 150, P("c05:and at the end"), "Send email", hot=pulse("c05:so it did", 1.4)); txt("only the newest?", 440, 980 if 0 else 970, 46, SOFT, "semi", "c", V("c04:the newest", "c04:it takes all")); txt("all of them", 440, 970, 56, RED, "bold", "c", P("c04:it takes all"))
        hand("it did what it's there for", 1290, 920, 80, INDIGO, "c", P("c05:so it did", .9))
    for _ in on("c06"): txt("not a bug", 960, 330, 90, TEAL, "bold", "c", P("c06")); txt("just too much on the belt", 960, 450, 70, INK, "semi", "c", P("c06:it was a belt")); pin(960, 730, 230, P("c06:and there's a little")); hand("wait for it", 1330, 760, 92, RED, "c", P("c06:wait for it", .8))
def pin(x, y, s, a, tone=RED):
    """A little needle with a round head."""
    if a <= .004: return
    with grp(x, y, r=18, a=min(1, a)): line(x, y, x, y + s * .5, 1, DEEP, s * .045); G.c.drawCircle(x, y - s * .22, s * .23, fill(tone)); G.c.drawCircle(x - s * .07, y - s * .29, s * .06, fill(mix(tone, WHITE, .6))); G.c.drawRoundRect(rect(x - s * .1, y - s * .02, s * .2, s * .06), 5, 5, fill(mix(tone, INK, .25)))
    log("b", x - s * .25, y - s * .5, s * .5, s, a)
def s_where():
    for _ in on("d01", "d04"):
        pick = P("d03", .4)
        for i, (n, t, k, c, L) in enumerate((("cloud", "in the cloud", "t", "d01:in the cloud", (("free for two weeks", "d01:there's a free"), ("sign in, and start", "d01:you sign in"), ("connect Google: 1 click", "d03:and in the cloud"))), ("laptop", "on your own computer", "i", "d02:or on your own", (("free", "d02:that's free"), ("only while it's on", "d02:but then it only"), ("connect Google: an hour", "d03:because on your"))))):
            x = 170 + 820 * i; p = P(c); card(x, 210, 760, 690, "t" if i == 0 and pick > .5 else "w", p, 28, hard=TONES[k][0]); disc(n, x + 380, 360, 96, p, k); txt(t, x + 380, 530, 60, INK, "bold", "c", p); [(ic("check" if not (i == 1 and j > 0) else "clock", x + 90, 628 + 92 * j, 44, P(c2), TONES[k][0]), txt(s, x + 140, 645 + 92 * j, 50, INK, "semi", a=P(c2))) for j, (s, c2) in enumerate(L)]
        hand("start here", 550, 975, 80, TEAL, "c", P("d03", .7)) if G.t > at("d03") else None
    for _ in on("d04"):
        txt("open source?", 960, 320, 100, SOFT, "semi", "c", P("d04:it looks open")); strike("open source?", 960, 320, 100, P("d04:it isn't", .5), al="c"); [(mark(480, 540 + 190 * i, i == 0, P(c), 56), txt(s, 580, 565 + 190 * i, 70, INK, "semi", a=P(c))) for i, (s, c) in enumerate((("use it for your own company, free", "d04:you can use it"), ("sell it as your own service", "d04:but you can't")))]
def s_pin():
    for _ in on("e01", "e02"):
        G.c.drawRoundRect(rect(230, 220, 1460, 660), 30, 30, stroke(HAIR, 6, P("e01"), (22, 20))); q = P("e01:we take google"); disc("plus", 960, 540, 90, P("e01:and a plus") * (1 - q), "d"); node(("table", "Google Sheets", "t"), 760, 500, 230, q, "Google Sheets", size=56); chip("row added", 1210, 430, 60, "y", P("e01:row added")); ic("refresh-cw", 1080, 590, 90, P("e01:every minute"), TEAL); txt("every minute", 1150, 612, 60, INK, "semi", a=P("e01:every minute")); hand("anything new?", 1290, 760, 86, INDIGO, "c", P("e01:is there anything", .8))
    for _ in on("e02", "e06"):
        pn = P("e02:we press this", .5); node(0, 260, 440, 210, P("e02"), "Row added"); pin(350, lerp(150, 330, pn), 170, P("e02:we press this", .25)); txt("pinned", 260, 700, 52, RED, "bold", "c", P("e02:pin")); u = P("e02:the same four")
        for i, (nm, ph, co, why, c) in enumerate(CARD4):
            y = 185 + 185 * i; p = P(at("e02:let it fetch") + .15 * i) if 1 else 0; bad = P(c); card(480, y, 1290, 165, "r" if bad > .5 else "w", p, 18, hard=RED if bad > .5 else AMBER); parcel(570, y + 142, 92, p, "a"); txt(nm, 670, y + 100, 50, INK, "semi", a=p); txt(ph or "—", 980, y + 100, 44, INK if ph else RED, "mono", a=p); hand(why, 1610, y + 104, 54, RED, "c", P(at(c) + .2, .6)) if not (i == 3) else hand("the same person", 1595, y + 104, 50, RED, "c", P(at(c) + .5, .6))
        guess("e03", 960, 965, "which four would you take?") ; txt("the nice ones always work. you learn from the nasty ones", 1090, 975, 46, TEAL, "semi", "c", P("e05:because the nice"))
    for _ in on("e06"):
        for i, (t, n, k, c) in enumerate((("while you build", "wrench", "i", "e06"), ("for real", "zap", "t", "e06:then it takes"))): x = 530 + 860 * i; p = P(c); card(x - 360, 250, 720, 560, "w", p, 28, hard=TONES[k][0]); disc(n, x, 400, 90, p, k); txt(t, x, 580, 60, INK, "bold", "c", p); txt("the 4 pinned parcels" if i == 0 else "the real rows", x, 680, 52, TONES[k][0], "semi", "c", p)
        pin(840, 290, 150, P("e06")); txt("just leave it there", 960, 920, 62, TEAL, "semi", "c", P("e06:so you can"))
def s_tidy():
    V3 = [("7700 900123", "f02:three times"), ("+44 7700 900123", "f02:three times+0.3"), ("07700900123", "f02:three times+0.6")]
    for _ in on("f01", "f04"):
        node(1, 960, 300, 190, P("f01"), "Edit Fields", size=46); belt(150, 880, 1620, P("f01:it packs"))
        for _ in on("f01", "f02"): mess = [(300, -9, "r"), (480, 12, "r"), (660, -6, "r")]; [parcel(x, 878 + 0 * d, 120, P(at("f01:it packs") + .1 * i), k) for i, (x, d, k) in enumerate(mess)]; [parcel(1240 + 190 * i, 878, 120, P(at("f01:neatly") + .15 * i), "t") for i in range(3)]; hand("any way they like", 480, 690, 72, RED, "c", P("f01:because people", .9))
        d = P("f03:so we only"); l = P("f03:the last ten"); g = P("f03:and we put"); 
        for i, (s, c) in enumerate(V3):
            y = 548 + 118 * i; p = P(c); cur = s if d < .5 else re.sub(r"\D", "", s) if l < .5 else re.sub(r"\D", "", s)[-10:]; cur = cur if g < .5 else "+44" + cur; ok = g > .5; chip(cur, 960, y, 58, "t" if ok else "w", p, w=760, f="monob", h=100)
        txt("only the digits", 300, 660, 52, TEAL, "semi", "c", V("f03:so we only", "f03:of those")); txt("the last ten", 300, 660, 52, TEAL, "semi", "c", V("f03:of those", "f03:and we put")); txt("+44 in front", 300, 660, 52, TEAL, "semi", "c", P("f03:and we put")); hand("all the same!", 1620, 660, 80, TEAL, "c", P("f03:and now all", .8))
    for _ in on("f04", "f05"):
        expr("{{ $json.phone }}", 520, 330, 92, P("f04:with two curly")); belt(260, 820, 1400, P("f04:that means")); node(1, 960, 590, 130, P("f04:that means"), "") if 0 else None; parcel(1000, 818, 250, P("f04:this parcel"), "a", "this parcel", 42); arrow(880, 400, 960, 560, P("f04:this parcel"), AMBER, 9); q = P("f04:and then dot phone"); chip("7700 900123", 1420, 640, 56, "t", q, f="monob"); arrow(1160, 690, 1230, 660, q, TEAL, 8); arrow(1230, 400, 1380, 580, q, TEAL, 9)
    for _ in on("f05"): node(1, 960, 440, 300, P("f05"), "", size=60); typed("Tidy enquiry", 960 - tw("Tidy enquiry", 96, "bold") / 2, 720, 96, INDIGO, "bold", "f05:tidy enquiry", 18); hand("you'll see why", 960, 880, 84, RED, "c", P("f05:you'll see", .8))
def s_dupes():
    for _ in on("g01", "g03"):
        belt(150, 800, 1620, P("g01")); node(2, 960, 460, 220, P("g01"), "Remove duplicates", size=46); line(960, 640, 960, 790, P("g01"), DEEP, 9)
        for i, c in enumerate(("g01:it's a doorman", "g01:have i seen")): u = io((G.t - at(c)) / 1.4); ok = i == 0; x = lerp(250, 1400, u) if ok else lerp(250, 620, u); parcel(x, 798, 130, P(c, .3), "t" if ok else "r", "…456", 32)
        speak("Seen it before. Sorry!", 1120, 250, "g01:then you're not", "r", "l", 54); cross(620, 610, 46, P("g01:then you're not"), 12); txt("7700 900123   +44 7700 900123   07700900123", 960, 960, 40, RED, "mono", "c", P("g02:otherwise")); hand("three people?", 420, 330, 84, RED, "c", P("g02:he'd think", .8))
    for _ in on("g03", "g05"):
        nm = ["Mia", "Jon", "Sara", "Omar"]; fx = P("g04:and if there isn't"); belt(150, 690, 1620, P("g03"))
        for i, n in enumerate(nm): x = 360 + 400 * i; out = P(at("g04:and throw out") + .15 * i) * (i > 0) * (1 - fx); parcel(x, 688, 190, P(at("g03") + .15 * i) * (1 - .6 * out), "t" if fx > .5 or (i == 0 and G.t > at("g04:let the first")) else "r" if out > .5 else "a", n, 48); chip("phone: nothing" if fx < .5 else f"{n.lower()}@mail.test", x, 410, 40, "r" if fx < .5 else "t", P(at("g03") + .15 * i + .2)); cross(x, 596, 62, out, 14) if out > .01 else None
        guess("g03", 960, 900, "what happens to them?"); q = P("g04:so we tell him"); expr("{{ $json.phone || $json.email }}", 420, 890, 60, q); txt("phone. and if there isn't one: email", 960, 250, 56, TEAL, "semi", "c", P("g04:take the phone"))
    for _ in on("g05"): expr("|| $json.email", 560, 400, 92, P("g05:that's just")); txt("without it: students gone, and no error", 960, 660, 72, RED, "semi", "c", P("g05:but without")); hand("she'd never know", 960, 830, 110, RED, "c", P("g05:and she'd never", .9))
def s_split():
    N3 = [("Tom", "sat"), ("Mia", "IELTS"), ("Anna", "SAT")]; sw = P("h03:ignore case", .5)
    for _ in on("h01"):
        node(3, 560, 540, 220, P("h01"), "SAT?", size=52); up, dn = curve(690, 500, 1230, 330, -.15), curve(690, 580, 1230, 760, .15); [trim(pth, P(c), k, 14) for pth, c, k in ((up, "h01:then go up", TEAL), (dn, "h01:if not go", AMBER))]; txt("SAT email", 1350, 232, 52, TEAL, "semi", "l", P("h01:then go up")); txt("the other email", 1350, 950, 52, AMBER, "semi", "l", P("h01:if not go"))
        ic("mail", 1290, 330, 110, P("h01:and each one"), TEAL); ic("mail", 1290, 760, 110, P("h01:and each one"), AMBER)
        if G.t > at("h02") - .1:
            for i, (n, c) in enumerate(N3):
                good = c == "SAT" or (c == "sat" and G.t > at("h03:and now he")); t0 = at("h02:we let") + .5 * i; u = io((G.t - t0) / 1.6); pos = along(up if c == "SAT" else dn, u); x, y = pos[0], pos[1]
                if c == "sat": v = io((G.t - at("h03:and now he")) / 1.0); x, y = lerp(x, 1450 - 0, 0), y; x, y = (lerp(x, 1440, clamp((u - .99) * 100)), y); x, y = lerp(x, 1440, v * 0) , lerp(y, 330, v)
                ex = {"Anna": 1600, "Mia": 1600, "Tom": 1440}[n]; X = lerp(x, ex, io((G.t - t0 - 1.5) / .7)); a = P(t0, .3); parcel(X, y + 60, 120, a, "t" if c == "SAT" or good else "a" if c != "sat" else "r", n, 34); txt(c, X, y + 108, 38, INK, "monob", "c", a)
        cross(1440, 640, 40, V("h02:the wrong way", "h03:and now he"), 12); txt("SAT ≠ sat", 380, 830, 72, RED, "monob", "c", V("h02:and for a computer", "h03:there's a little")); q = P("h03:there's a little"); card(170, 770, 600, 130, "w", q, 20, hard=TEAL); toggle(200, 835, sw, q, 1.1); txt("Ignore case", 350, 855, 56, INK, "semi", a=q)
def s_receipt():
    for _ in on("i01", "i03>"):
        node(5, 420, 400, 210, P("i01"), "Tell the teachers", size=46); expr("New student: {{ $json.name }}", 720, 330, 50, P("i02:dollar")); window(720, 460, 1040, 440, "the teachers' chat", P("i01:the teachers get")); pre = G.t < at("i02"); [txt(s, 780, 620 + 90 * i, 56, INK, "semi", a=V(c, "i02")) for i, (s, c) in enumerate((("New student: Tom Reed", "i01:new student"), ("Phone: +447700900123", "i01:phone"), ("Please call!", "i01:please call")))]
        txt("New student:", 780, 640, 64, INK, "semi", a=P("i02:new student")); q = P("i02:and then nothing"); G.c.drawRoundRect(rect(1230, 585, 400, 78), 12, 12, stroke(RED, 6, q, (16, 14))); hand("no name", 1430, 645, 70, RED, "c", P("i02:no name", .6)); guess("i03", 1240, 790, "where did the name go?")
    for _ in on("i04", "i06"):
        belt(150, 760, 1620, P("i04:think")); node(4, 620, 340, 200, P("i04"), "Send email", size=46); node(5, 1420, 340, 200, P("i04"), "Tell the teachers", size=46); u = io((G.t - at("i04:it went to")) / 1.2); parcel(lerp(300, 620, u), 758, 170, P("i04:think") * (1 - clamp(u * 1.6 - .6)), "a", "Tom", 46)
        v = P("i04:a receipt", .8, io); x = lerp(700, 1420, v); card(x - 90, 560 + 0, 180, 190, "w", P("i04:a receipt", .3), 8, hard=SOFT); [bar(x - 64, 590 + 30 * i, [120, 90, 110][i], 12, 1, "d", P("i04:a receipt", .3), 5, edge=False) for i in range(3)]; txt("sent", x, 726, 46, TEAL, "bold", "c", P("i04:a receipt", .3))
        expr("$json", 1010, 290, 56, P("i05")); txt("= what's in front of me", 960, 950, 62, INK, "semi", "c", P("i05:means whatever")); txt("name?", 1660, 660, 60, RED, "bold", "c", P("i05:it doesn't say"))
    for _ in on("i06"):
        for i, (k, x) in enumerate(((1, 300), (3, 740), (4, 1180), (5, 1620))): node(k, x, 400, 180, P(at("i06") + .1 * i), hot=V("i06:to the station", None) * (i == 0), size=40); wire(x + 100, x + 340, 400, P(at("i06") + .1 * i + .1)) if i < 3 else None
        pth = curve(1620, 580, 400, 640, -.12); trim(pth, P("i06:so we have", 1.0, io), RED, 8, dash=(18, 16)) if G.t > at("i06:so we have") else None; expr("{{ $('Tidy enquiry').item.json.name }}", 330, 860, 56, P("i06:and we say so")); parcel(300, 700, 110, P("i06:where the parcel"), "t", "Tom", 34); q = P("i07:and there"); card(560, 930, 800, 100, "t", q, 18, soft=False); txt("New student: Tom Reed", 960, 998, 56, TEAL, "bold", "c", q)
def s_go():
    for _ in on("j01", "j03"):
        for i in range(5): node(i, 260 + 260 * i, 340, 140, P("j01"), ["Row added", "Tidy", "Doorman", "SAT?", "Email"][i], done=f"j01+{.1 * i:.1f}", size=36); wire(338 + 260 * i, 442 + 260 * i, 340, P("j01")) if i < 4 else None
        node(5, 1560, 340, 140, P("j01"), "Teachers", done="j01+0.5", size=36); wire(1378, 1482, 340, P("j01")); ic("moon", 1560, 640, 110, V("j01:at night", "j02"), INDIGO); hand("who'd notice?", 960, 700, 110, RED, "c", V("j01:who'd notice", "j02", .7))
        q = P("j02:a tiny one"); card(360, 560, 1200, 380, "r", q, 28, hard=RED); node(("triangle-alert", "Something broke", "r"), 620, 720, 160, q, size=42); node(("smartphone", "Message me", "t"), 1140, 720, 160, P("j02:then send me"), size=42); wire(712, 1046, 720, P("j02:then send me"), "", RED); txt("which one, and where", 960, 1010, 54, RED, "semi", "c", P("j02:which one"))
    for _ in on("j03", "j04"):
        card(560, 260, 800, 190, "t", P("j03"), 95, hard=TEAL); txt("Publish", 960, 385, 100, TEAL, "bold", "c", P("j03")); txt("Save: not enough", 960, 620, 70, SOFT, "semi", "c", P("j03:just saving")); q = P("j03:there's a switch"); toggle(700, 790, 1 - P("j03:that's gone"), q, 1.3); txt("Active", 880, 812, 70, INK if G.t < at("j03:that's gone") else SOFT, "semi", a=q); strike("Active", 880, 812, 70, P("j03:that's gone", .5)); txt("older videos", 1150, 810, 48, SOFT, "semi", a=q)
    for _ in on("j04", "j06"):
        for i in range(60): p = P(at("j04") + .012 * i); G.c.drawRoundRect(rect(200 + 50 * (i % 12), 300 + 84 * (i // 12), 40, 64), 6, 6, fill(mix(AMBERF, 0xFFE3E9E8, P("j05:three hundred")), p)); G.c.drawRoundRect(rect(200 + 50 * (i % 12), 300 + 84 * (i // 12), 40, 64), 6, 6, stroke(mix(AMBER, SOFT, P("j05:three hundred")), 3, p))
        txt("300 old rows", 500, 800, 60, SOFT, "semi", "c", P("j04")); guess("j04", 1290, 480, "do they all get an email?"); txt("the first look: it only counts", 1290, 380, 54, INK, "semi", "c", P("j05:it only counts")); txt("300. fine.", 1290, 480, 76, SOFT, "bold", "c", P("j05:three hundred")); parcel(1290, 790, 180, P("j05:and from then on"), "t", "new", 54); txt("from then on: only what's new", 1290, 880, 54, TEAL, "semi", "c", P("j05:and from then on"))
    for _ in on("j06"):
        clockface(330, 400, 150, 9 + 10 / 60, lerp(10, 11, P("j06:a minute later", .8)), P("j06")); txt("9:10 PM", 330, 640, 62, INK, "bold", "c", P("j06")) if G.t < at("j06:a minute later") else txt("9:11 PM", 330, 640, 62, TEAL, "bold", "c", 1, 0); who("student", None, 860, 400, 240, "j06:somebody fills", "calm" if G.t < at("j06:a minute later") else "glad", .3); ic("mail", 860, 620, 110, P("j06:a minute later"), TEAL); who("tutor", "a teacher", 1440, 400, 240, "j06:and a teacher", "glad", -.3); ic("phone", 1440, 660 if 0 else 690, 90, P("j06:who to call"), TEAL); hand("and everybody sleeps", 960, 890, 100, INDIGO, "c", P("j06:in the morning", .8))
def s_quiz(): quiz([("k02", 1, ["The trigger brings in five rows.", "How many emails go out?"], "k03", "Five", ["Once for every parcel."], True), ("k04", 2, ["A station comes right after Gmail.", "Its field for the name is empty. Why?"], "k05", "It's holding the receipt", ["You have to get the name from an earlier station."], True)], "Two questions")
def s_inter(): interview("How do you build a workflow in n8n?", [("l02", [("Trigger first, ", TEAL, "semi"), ("with a few difficult examples pinned.", INK, "sans")]), ("l02:then i tidy", [("Tidy, take out duplicates, ", TEAL, "semi"), ("and only then send.", INK, "sans")]), ("l03", [("Every node runs once for every item. ", TEAL, "semi"), ("So I count them.", INK, "sans")]), ("l03:and before i publish", [("An error workflow, ", TEAL, "semi"), ("so somebody hears when it breaks.", INK, "sans")])], tail=("l04:about the three", "+ the 300 emails"))
def s_try():
    for _ in on("m01", "m02"): R = [(s, "you@mail.test", "SAT", P(at("m01:your own name") + .3 * i)) for i, s in enumerate(("Sam Lee", "SAM LEE", " sam lee"))]; sheet(420, 230, 1080, R, P("m01:make a little"), None, ("name", "email", "course")); hand("only your own address!", 960, 850, 100, RED, "c", P("m01:and only your", .9))
    for _ in on("m02", "m03"):
        for i, (k, t, c) in enumerate(((0, "Trigger", "m02"), (("map-pin", "Pin", "r"), "Pin", "m02:pin"), (1, "Tidy up", "m02:tidy"), (4, "Email yourself", "m02:and send"))): x = 300 + 440 * i; node(k, x, 400, 190, P(c), t, size=48) if k != (("map-pin", "Pin", "r")) else (card(x - 95, 305, 190, 190, "r", P(c), 38, hard=RED), pin(x, 400, 140, P(c)), txt("Pin", x, 560, 48, INK, "semi", "c", P(c))); wire(x - 335, x - 110, 400, P(c)) if i else None
        hand("were there three?", 960, 800, 120, TEAL, "c", P("m02:were there", .9))
    for _ in on("m03", "m04"): [(num(str(i + 1), 320, 340 + 200 * i, "tai"[i], P(c), 110, 100, 60), txt(s, 430, 364 + 200 * i, 72, INK, "semi", a=P(c))) for i, (s, c) in enumerate((("one more station, after the email", "m03:and then add"), ("look at the receipt", "m03:look at"), ("get the name from the right place", "m03:and then get")))]
    for _ in on("m04"): who("shalini", "Shalini", 400, 450, 300, "m04", "glad", .5); txt("11 of 300 wrote back", 1200, 330, 76, INK, "bold", "c", P("m04:eleven")); [speak(s, 800 + 60 * i, 420 + 200 * i, c, "t", "l", 60) for i, (s, c) in enumerate((("Actually, yes!", "m04:actually"), ("I'd like to do another course.", "m04:i'd like")))]
SCENES = [("a01", s_open, "r"), ("b01", s_belt, "r"), ("c01", s_rule, "d"), ("d01", s_where, "r"), ("e01", s_pin, "r"), ("f01", s_tidy, "d"), ("g01", s_dupes, "r"), ("h01", s_split, "r"), ("i01", s_receipt, "d"), ("j01", s_go, "r"), ("k01", s_quiz, "r"), ("l01", s_inter, "d"), ("m01", s_try, "r")]
