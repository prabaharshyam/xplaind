"""Webhooks: the drawings. Races, seals and counts come from experiment.py."""
import math
import numpy as np, skia
import kit
from kit import *
from common import *
TITLE = ["Webhooks"]; SUB = "one blue bowl, two invoices"; SIGNS = ["bell-ring", "mail", "inbox", "receipt"]; NEXT = "SQL for engineers"
CHAPTERS = dict(a="two invoices", b="the doorbell", c="a letter", d="when do you sign?", e="the last round", f="the gap", g="only once", h="the seal", i="a look outside", j="one afternoon", k="your turn", l="in an interview", m="try it")
kit.PEOPLE.update(amara=(0xFF8A5638, 0xFF1E1513, 0xFF3E6FA8, "bun"), post=(0xFFE8BF98, 0xFF6A4329, 0xFFB36B05, "short"), cust=(0xFFF0C8A6, 0xFF8C4A2B, 0xFF0E7C74, "long"))
BLUE = 0xFF3E6FA8
def bowl(x, y, s, a, c=BLUE):
    """A bowl from the side, s wide."""
    if a <= .004: return
    with pop(x, y, a):
        p = skia.Path(); p.moveTo(x - s / 2, y - s * .2); p.cubicTo(x - s * .46, y + s * .26, x - s * .2, y + s * .3, x, y + s * .3); p.cubicTo(x + s * .2, y + s * .3, x + s * .46, y + s * .26, x + s / 2, y - s * .2); p.close(); G.c.drawPath(p, fill(c, a)); G.c.drawPath(p, stroke(INK, max(3, s * .02), a))
        G.c.drawOval(skia.Rect(x - s / 2, y - s * .28, x + s / 2, y - s * .12), fill(mix(c, WHITE, .45), a)); G.c.drawOval(skia.Rect(x - s / 2, y - s * .28, x + s / 2, y - s * .12), stroke(INK, max(3, s * .02), a)); G.c.drawRoundRect(rect(x - s * .16, y + s * .29, s * .32, s * .06), 6, 6, fill(INK, a)); [G.c.drawCircle(x + s * (i - 2) * .14, y + s * (.06 - .012 * (i - 2) ** 2), s * .022, fill(WHITE, a)) for i in range(5)]
    log("s", x - s / 2, y - s * .28, s, s * .63, a)
def bill(x, y, w, a, amt="$48", n=None, tone=TEAL):
    """An invoice."""
    if a <= .004: return
    h = w * 1.25; card(x, y, w, h, "w", a, 14, hard=tone); txt("INVOICE", x + w * .1, y + w * .2, w * .12, tone, "bold", a=a); bowl(x + w * .5, y + w * .52, w * .36, a); [bar(x + w * .1, y + w * (.76 + .09 * i), w * (.55 - .15 * i), w * .035, 1, "d", a, 4, edge=False) for i in range(2)]; txt(amt, x + w * .9, y + w * 1.12, w * .2, INK, "bold", "r", a)
def letter(x, y, w, a, s="771", tone="w", hard=None):
    """An envelope with a number; x, y is its middle."""
    if a <= .004: return
    h = w * .62; card(x - w / 2, y - h / 2, w, h, tone, a, 12, hard=hard or DEEP); p = skia.Path(); p.moveTo(x - w / 2 + 4, y - h / 2 + 6); p.lineTo(x, y + h * .08); p.lineTo(x + w / 2 - 4, y - h / 2 + 6); G.c.drawPath(p, stroke(INK, max(3, w * .014), a)); txt(s, x, y + h * .38, w * .17, INK, "bold", "c", a) if s else None
def ring(x, y, r, a, tone="y", sp=9):
    """A bell that shakes, with waves."""
    if a <= .004: return
    with grp(x, y, r=9 * math.sin(G.t * sp * 2) * (1 if (G.t * .7) % 1 < .55 else 0)): disc("bell-ring", x, y, r, a, tone)
    for i in range(2): u = (G.t * .7 + i * .25) % 1; G.c.drawCircle(x, y, r * (1.05 + .6 * u), stroke(TONES[tone][0], 5, a * (1 - u) * .6))
def helper(x, y, r, a, tone="i", name=None): disc("bot", x, y, r, a, tone); txt(name, x, y + r + 56, 48, INK, "semi", "c", a) if name else None
def s_open():
    for _ in on("a01", "a02"):
        who("cust", None, 300, 400, 260, "a01", "glad" if G.t < at("a01:they've got") else "oh", .5); bowl(300, 740, 300, P("a01:a blue bowl")); head("$48", 660, 620, 190, BLUE, "c", "a01:forty eight"); txt("paid once", 660, 720, 60, SOFT, "semi", "c", P("a01:they pay once"))
        for i in range(2): u = P(at("a01:they've got") + .45 * i, .7, back); bill(950 + 400 * i, lerp(330, 200 + 20 * i, u), 370, u, tone=TEAL if i == 0 else RED) if u > 0 else None
        head("$96", 1355, 900, 190, RED, "c", "a01:ninety six")
    for _ in on("a02", "a05"):
        who("amara", "Amara", 260, 360, 220, "a02", "calm" if G.t < at("a04") else "sad", .5); helper(260, 740, 90, P("a02:a little helper"), name="her helper")
        p = P("a02:before it writes"); card(560, 190, 560, 740, "w", p, 24, hard=INDIGO); txt("invoices done", 610, 290, 62, INDIGO, "semi", a=p); [txt(s, 640, 400 + 88 * i, 58, INK, "mono", a=P(at("a02:it always") + .12 * i)) for i, s in enumerate(("768", "769", "770"))]
        for c, d in (("a03", "a03:and then"), ("a03:and then", "a03:so it wrote another")): v = V(c, d); G.c.drawRoundRect(rect(600, 620, 480, 90), 14, 14, stroke(RED, 6, v, dash=(16, 12))); txt("771?  not there", 640, 684, 52, RED, "semi", a=v)
        for i, c in enumerate(("a03:so it wrote one", "a03:so it wrote another")): bill(1200 + 300 * i, 260 + 40 * i, 280, P(c), tone=TEAL if i == 0 else RED)
        chip("the list was right. both times.", 1500, 790, 42, "y", P("a04")); guess("a04", 1480, 900, "how?")
    for _ in on("a05", "a06"):
        txt("customers, day by day", 960, 250, 68, INK, "semi", "c", P("a05")); v = [30, 26, 34, 24, 40, 92, 36]
        for i, (d, h) in enumerate(zip(("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"), v)): X = 300 + 196 * i; vbar(X, 820, 130, 5.4 * h, P(f"a05+{.1 * i:.1f}", .8), "r" if d == "Sat" else "t", 1); txt(d, X + 65, 900, 56, RED if d == "Sat" else INK, "semi", "c", P(f"a05+{.1 * i:.1f}"))
        q = P("a05:mostly"); hand("here!", 1550, 420, 90, RED, "c", q)
    for _ in on("a06"):
        for X, t, n in ((380, "i", "one program"), (1540, "t", "another one")): disc("server" if False else "monitor", X, 440, 150, P("a06"), t); txt(n, X, 680, 62, INK, "semi", "c", P("a06"))
        b = P("a06:can ring"); ring(1540, 250, 66, b); pth = curve(560, 440, 1360, 440, -.16); arrow(0, 0, 0, 0, P("a06:can ring", .9), TEAL, 10, path=pth) if b > 0 else None; head("webhook", 960, 850, 200, TEAL, "c", "a06:called a webhook"); txt("nearly everything starts with one", 960, 950, 60, SOFT, "semi", "c", P("a06:and nearly"))
def s_bell():
    for _ in on("b01", "b02"): who("amara", "Amara", 400, 430, 300, "b01", "glad", .5); [bowl(820 + 300 * i, 360, 230, P(at("b01") + .25 * i), c) for i, c in enumerate((BLUE, TEAL, 0xFFC9674E))]; disc("banknote", 860, 720, 90, P("b01:when somebody pays"), "t"); arrow(990, 720, 1200, 720, P("b01:she wants"), SOFT, 9); bill(1260, 560, 250, P("b01:she wants"))
    for _ in on("b02", "b04"):
        for _ in on("b02", "b03"):
            helper(330, 540, 130, P("b02"), name="her helper"); disc("landmark", 1590, 540, 130, P("b02"), "a"); txt("payment company", 1590, 726, 48, INK, "semi", "c", P("b02"))
            for i, (c, s, k) in enumerate((("b02:anything new", "anything new?", 0), ("b02:no", "no.", 1), ("b02:anything new#2", "anything new?", 0), ("b02:no#2", "no.", 1))): speak(s, 560 if k == 0 else 1360, 210 + 180 * i, c, "i" if k == 0 else "a", "l" if k == 0 else "r", size=64)
        for _ in on("b03"):
            u = (G.t - at("b03")) * 40; ic("car", 400, 560, 380, P("b03"), TEAL); line(150, 740, 1770, 740, P("b03"), SOFT, 6, dash=(40, 30)) ; speak("are we there yet?", 540, 200, "b03", "y", size=62)
            head(count(1440 * P("b03:it's one thousand", 1.3)), 1330, 590, 200, RED, "c", "b03:it's one thousand"); txt("questions a day", 1330, 680, 60, INK, "semi", "c", P("b03:questions")); txt("12 bowls", 1330, 880, 90, TEAL, "bold", "c", P("b03:and she sells"))
    for _ in on("b04", "b06"):
        card(300, 170, 440, 760, "a", P("b04"), 18, hard=AMBER); G.c.drawCircle(680, 570, 22, fill(AMBER, P("b04"))); q = P("b05:you've got a bell")
        for _ in on("b04", "b05"): ic("package", 1250, 430, 300, P("b04:if you're waiting"), AMBER); txt("waiting for a parcel", 1250, 680, 72, INK, "semi", "c", P("b04:if you're waiting")); guess("b04", 1250, 820)
        ring(850, 480, 70, q); head("You don't ask.", 1370, 420, 110, SOFT, "c", "b05:you don't ask"); head("You get told.", 1370, 580, 126, TEAL, "c", "b05:you get told"); txt("a webhook", 1290, 720, 76, INK, "semi", "c", V("b05:a webhook is", "b06")); txt("go and look, every minute", 1290, 480, 66, RED, "semi", "c", V("b05", "b05:you've got")); strike("go and look, every minute", 1290, 480, 66, V("b05:every minute", "b05:you've got"), al="c"); head("a bell", 1290, 500, 180, GOLDD, "c", a=V("b05:you've got", "b05:you don't ask"))
    for _ in on("b06", "b07"):
        disc("landmark", 330, 480, 140, P("b06"), "a"); txt("payment company", 330, 690, 52, INK, "semi", "c", P("b06")); card(960, 330, 780, 290, "w", P("b06:an address"), 24, hard=TEAL); txt("ring here", 1350, 450, 80, TEAL, "bold", "c", P("b06:an address")); txt("amaras-bowls.example/bell", 1350, 540, 46, INK, "mono", "c", P("b06:an address")); arrow(500, 480, 930, 480, P("b06:when somebody"), TEAL, 10); disc("banknote", 715, 390, 60, P("b06:somebody pays"), "t"); ring(1350, 780, 80, P("b06:ring here"))
    for _ in on("b07"):
        for i, (n, c, t, s) in enumerate((("API", "b07:with an a p i", "i", "you call them"), ("webhook", "b07:with a webhook", "t", "they call you"))):
            y = 190 + 380 * i; p = P(c); card(170, y, 1580, 340, "w", p, 28, hard=TONES[t][0]); txt(n, 240, y + 130, 92, TONES[t][0], "bold", a=p); txt(s, 240, y + 240, 66, INK, "semi", a=p); disc("house", 1000, y + 170, 84, p, "t"); disc("landmark", 1600, y + 170, 84, p, "a"); arrow(1110, y + 170, 1490, y + 170, P(c + "+0.5"), INDIGO, 10) if i == 0 else arrow(1490, y + 170, 1110, y + 170, P(c + "+0.5"), TEAL, 10)
        head("the difference", 960, 540, 190, INK, "c", a=V("b07", "b07:with an a p i"))
JS = ['{', '  "event": "payment.captured",', '  "id": "pay_771",', '  "amount": 4800', '}']
def s_letter():
    for _ in on("c01", "c03"):
        u = P("c01:there's a letter", .8); ring(960, 480, 130, V("c01", "c01:there's")); editor(190, 200, 1120, 560, "the letter", u)
        for i, (l, c) in enumerate(zip(JS, ("c01:in jason", "c01:payment captured", "c01:the number", "c01:and how much", "c01:in jason"))): codeline(l, 240, 350 + 82 * i, 48, P(c))
        grey(250, 340, 800, 4, u * (1 - P("c01:in jason")), 90, 26); [(txt(s, 1370, 445 + 82 * i, 56, k, "semi", a=P(c)),) for i, (s, c, k) in enumerate((("the money's here", "c01:the money's", TEAL), ("its number", "c01:the number", INDIGO), ("how much", "c01:and how much", AMBER)))]
        q = P("c02:look at"); G.c.drawRoundRect(rect(290, 546, 480, 74), 12, 12, stroke(GOLD, 6, q)); head("4800 cents = $48", 960, 920, 130, INK, "c", "c02:it's in cents"); txt("a very rich customer?", 960, 900, 80, SOFT, "semi", "c", V("c02:four thousand", "c02:it's in"))
    for _ in on("c03", "c05"):
        for _ in on("c03", "c04"): speak("got it!", 300, 250, "c03:you have to say", "t", size=110); head("200", 1330, 640, 420, TEAL, "c", "c03:two hundred"); who("amara", None, 330, 700, 240, "c03", "glad", .5); txt("something important", 1330, 500, 80, INK, "semi", "c", V("c03", "c03:that's a number"))
        for _ in on("c04"):
            who("post", "the postman", 380, 430, 300, "c04", "calm" if G.t < at("c04:and he doesn't") else "oh", .5); letter(820, 350, 300, P("c04"), "771"); line(1060, 400, 1500, 400, P("c04:his signature"), INK, 6); hand("Amara", 1140, 385, 110, TEAL, a=P("c04:his signature+0.3", .9)); w = P("c04:it's five")
            f = clamp((G.t - at("c04:and he doesn't")) / 4); q = P("c04:and he doesn't"); G.c.drawArc(rect(1020, 540, 300, 300), -90, 360 * (1 - f), True, fill(mix(WHITE, RED, .35), q)); G.c.drawCircle(1170, 690, 150, stroke(RED, 9, q)); head("5 s", 1560, 750, 170, RED, "c", "c04:it's five")
    for _ in on("c05", "c06"): card(760, 190, 400, 560, "a", P("c05"), 18, hard=AMBER); ring(960, 420, 74, P("c05")); head("nobody home", 960, 910, 140, INK, "c", "c05"); who("post", None, 420, 500, 260, "c05", "oh", .5); guess("c05", 1480, 480)
    for _ in on("c06", "c07"):
        line(220, 640, 1700, 640, P("c06", 1.2, io), SOFT, 8); xs = [240, 300, 420, 640, 1000, 1600]
        for i, X in enumerate(xs): c = at("c06:then he comes") + [0, .5, 1.9, 2.6, 3.6, 4.6][i]; G.c.drawCircle(X, 640, 16, fill(AMBER, P(c))); 
        k = sum(G.t > at("c06:then he comes") + d for d in (0, .5, 1.9, 2.6, 3.6, 4.6)); i = max(0, k - 1); x = xs[i] if i == 0 else lerp(xs[i - 1], xs[i], io((G.t - at("c06:then he comes") - [0, .5, 1.9, 2.6, 3.6, 4.6][i]) / .5))
        person("post", x, 450, 200, P("c06"), "glad", .6); letter(x + 150, 500, 130, P("c06"), "771"); txt("now", 220, 740, 56, SOFT, "semi", a=P("c06")); txt("24 hours", 1700, 740, 64, INK, "semi", "r", P("c06:for a whole day")); head("very, very patient", 960, 900, 110, AMBER, "c", "c06:he's very")
    for _ in on("c07"):
        ic("monitor", 440, 440, 300, P("c07"), SOFT); ic("moon", 440, 410, 110, P("c07:off for a moment"), INDIGO); txt("off for a moment: fine", 440, 680, 62, INK, "semi", "c", P("c07:nothing's lost")); [letter(1060 + 440 * i, 430, 360, P("c07:but remember" if i == 0 else "c07:with the same"), "771", hard=RED if i else DEEP) for i in range(2)]; head("the same letter", 1280, 720, 120, RED, "c", "c07:with the same")
def steps(y, items, a, cue=None, tones=None):
    """Chips in order with arrows between them."""
    n = len(items); W = 1480 / n
    for i, (s, t, c) in enumerate(items): X = 220 + W * (i + .5); p = P(c) * a; chip(s, X, y, 62, t, p, w=W - 90, h=150); arrow(X - W / 2 - 38, y, X - W / 2 + 38, y, p, SOFT, 8) if i else None
def s_sign():
    for _ in on("d01", "d02"): hand("Amara", 960, 430, 230, TEAL, "c", P("d01", 1.2)); line(560, 480, 1360, 480, P("d01"), INK, 8); head("When do you sign?", 960, 760, 150, INK, "c", "d01:when do you")
    for _ in on("d02", "d05"):
        txt("first work, then sign", 220, 260, 76, INK, "semi", a=P("d02")); steps(420, [("invoice", "w", "d02:make the invoice"), ("email", "w", "d02:send the email"), ("200", "t", "d02:and then two")], 1)
        for _ in on("d03", "d04"): guess("d03", 960, 720, "what can go wrong?")
        p = P("d04"); x = lambda s: 260 + 160 * s; txt("the invoice: 8 seconds", 260, 640, 56, INK, "semi", a=P("d04:the invoice")); bar(260, 680, 160 * 8 * clamp((G.t - at("d04:the invoice")) / 2), 80, 1, "a", P("d04:the invoice"), 14); q = P("d04:after five"); line(x(5), 620, x(5), 800, q, RED, 9); txt("5 s: he's gone", x(5), 860, 60, RED, "semi", "c", q); letter(1610, 720, 200, P("d04:so he'll come"), "771", hard=RED); txt("again", 1610, 850, 56, RED, "semi", "c", P("d04:so he'll come"))
    for _ in on("d05", "d07"):
        txt("first sign, then work", 220, 260, 76, INK, "semi", a=P("d05")); steps(420, [("200", "t", "d05:first sign"), ("invoice", "w", "d05:and then do"), ("email", "w", "d05:and then do+0.3")], 1); q = P("d06:the power"); 
        for _ in on("d06"):
            fl = 1 if math.sin(G.t * 30) > 0 or G.t > at("d06:the power") + .6 else .3; ic("zap", 950, 690, 260, q * fl, RED); cross(950, 420, 80, P("d06:the work's"), 16); cross(1445, 420, 80, P("d06:the work's+0.2"), 16); txt("signed, so he never comes back", 960, 900, 70, INK, "semi", "c", V("d06:so he never", "d06:and nobody")); head("nobody notices", 960, 920, 120, RED, "c", "d06:and nobody")
    for _ in on("d07"):
        z = P("d08:if the power"); 
        for i, (s, t, c, c2, n) in enumerate((("Save", "i", "d07:put the letter", "d08:save", "inbox"), ("Sign", "t", "d07:then sign", "d08:sign", "pen-line"), ("Work", "a", "d07:and then work", "d08:work", "hammer"))): X = 400 + 560 * i; p = P(c); b = pulse(c2, .7); card(X - 230, 210 - 20 * b, 460, 460, "w", p, 28, hard=TONES[t][0]); disc(n, X, 380 - 20 * b, 96, p, t); head(s, X, 610 - 20 * b, 120, TONES[t][0], "c", c); arrow(X - 320, 440, X - 240, 440, p, SOFT, 9) if i else None
        cross(1520, 440, 130, z, 20); ic("zap", 1520, 790, 130, z, RED); q = P("d08:the letter's still"); G.c.drawRoundRect(rect(150, 190, 500, 510), 40, 40, stroke(TEAL, 10, q)); txt("still there", 400, 830, 72, TEAL, "semi", "c", q); txt("the third way", 960, 860, 76, SOFT, "semi", "c", V("d07", "d08"))
ROW = (("768", "done"), ("769", "done"), ("770", "received"), ("771", "done"))
def s_sweep():
    for _ in on("e01", "e04"):
        g = P("e02:then do it"); body = [((n, ("done" if s == "done" or g > .5 else s, TEAL if s == "done" or g > .5 else AMBER)), P(at("e01:for every") + .2 * i)) for i, (n, s) in enumerate(ROW)]
        table(190, 210, [420, 480], ["letter", "how far"], body, P("e01"), 66, 124, "i", hl=[(2, V("e02:is there", "e02:then do it+0.8"))]); ic("database" if False else "inbox", 1440, 400, 260, V("e01", "e02"), INDIGO); txt("the drawer", 1440, 620, 76, INDIGO, "semi", "c", V("e01", "e02"))
        m = (G.t - at("e02")) * 9; clockface(1440, 400, 190, 10 + m / 60, m % 60, P("e02")); txt("every 15 minutes", 1440, 690, 72, INK, "semi", "c", V("e02", "e03")); head("sweep", 1440, 740, 170, TEAL, "c", "e03"); q = P("e03:like the last"); ic("store", 1300, 880, 110, q, SOFT); ic("lamp", 1560, 880, 110, q, GOLDD if math.sin(G.t * 2) > -.4 else SOFT); u = ((G.t - at("e02:is there")) * .6) % 1; G.c.drawRect(rect(200, 340 + 480 * u, 880, 8), fill(TEAL, V("e02:is there", "e02:then do") * .6))
    for _ in on("e04"): [bill(340 + 760 * i, 240, 480, P(f"e04+{.2 * i:.1f}"), tone=TEAL if i == 0 else RED) for i in range(2)]; hand("? ", 975, 620, 260, RED, "c", P("e04:we can solve"))
LN = (("helper 1", "i", 330), ("helper 2", "a", 690))
def race(hi=None):
    """Two helpers over time: look, then write; the steps light up as the voice tells them."""
    X = lambda s: 420 + 190 * s
    for i, (n, t, y) in enumerate(LN): c = "f01:the letter" if i == 0 else "f02:the same letter"; p = P(c); helper(260, y, 74, p, t); line(380, y, 1740, y, P(c, 1.0, io), TONES[t][0], 5, dash=(14, 12)); letter(470, y, 150, p, "771")
    for i, c1, c2, c3 in ((0, "f03:helper number one", "f04:and then the first", "f04:and makes an"), (1, "f03:helper number two", "f04:and the second", "f04:and makes an#2")):
        y = LN[i][2]; dx = 120 * i; chip("look: not there", 830 + dx, y, 50, "w", P(c1)); chip("write", 1230 + dx, y, 54, LN[i][1], P(c2)); bill(1400 + dx, y - 100, 150, P(c3), "", tone=TEAL if i == 0 else RED)
def s_race():
    for _ in on("f01", "f07"):
        race(); q = V("f01:but the computer's", "f02"); ic("hourglass", 800, 210, 110, q, RED); txt("signs too late", 880, 232, 66, RED, "semi", a=q); chip("still working on it", 1000, 220, 50, "d", V("f02:the first one's", "f03")); guess("f05", 960, 940, "where's the gap?"); g = P("f06", .6)
        for i in range(2): x0 = [1052, 1172][i]; G.c.drawRoundRect(rect(x0, LN[i][2] - 90, 70, 180), 18, 18, fill(0xFFFFD0C6, g * .75)); G.c.drawRoundRect(rect(x0, LN[i][2] - 90, 70, 180), 18, 18, stroke(RED, 7, g))
        head("the gap", 1150, 560, 120, RED, "c", "f06"); txt("both right, and both wrong", 960, 900, 76, INK, "semi", "c", P("f06:both are right"))
    for _ in on("f07", "f08"):
        u = P("f07:and when you"); ic("refrigerator", 420, 520, 460, P("f07"), TEAL); ic("cake-slice", 960, 480, 240 , P("f07:it's there", .5), RED, fade=1 - .85 * u); cross(960, 480, 130, u, 18); ic("utensils", 1460, 480, 240, P("f07:and get a fork"), AMBER); [txt(s, X, 760, 66, k, "semi", "c", P(c)) for s, X, c, k in (("you look: it's there", 940, "f07:it's there", INK), ("the fork", 1460, "f07:and get a fork", INK))]; hand("gone!", 940, 880, 120, RED, "c", u)
    for _ in on("f08", "f09"):
        for i, (s, n, c, k) in enumerate((("at the same moment", 2, "f08:two copies", RED), ("one a bit later", 1, "f08:and if the", TEAL))):
            X = 170 + 820 * i; p = P(c); card(X, 200, 760, 620, "w", p, 28, hard=k); txt(s, X + 380, 300, 64, INK, "semi", "c", p); [bill(X + 380 - 125 * n + 250 * j + 15, 380, 220, P(at("f08:two invoices" if i == 0 else "f08:then it's only") + .2 * j), "", tone=k) for j in range(n)]; txt(f"{n} invoice" + "s" * (n > 1), X + 380, 770, 76, k, "bold", "c", P("f08:two invoices" if i == 0 else "f08:then it's only"))
        txt("so every test is fine", 960, 930, 68, SOFT, "semi", "c", P("f08:why every test"))
    for _ in on("f09"): txt("look more carefully", 960, 420, 120, SOFT, "semi", "c", P("f09")); strike("look more carefully", 960, 420, 120, P("f09:carefully"), al="c"); head("no gap at all", 960, 690, 190, TEAL, "c", "f09:you have to")
def s_unique():
    for _ in on("g01", "g04"):
        for _ in on("g01", "g02"): head("Don't look.", 960, 420, 190, SOFT, "c", "g01:don't look"); head("Just write it.", 960, 660, 210, TEAL, "c", "g01:just write"); txt("and the drawer says no", 960, 810, 76, INK, "semi", "c", P("g01:and let"))
        for _ in on("g02"):
            editor(170, 190, 1580, 300, "the drawer", P("g02")); codeline("create table events (id text unique)", 220, 320, 52, P("g02:this number")); q = P("g02:that's called"); cw = font("mono", 52).measureText("m"); G.c.drawRoundRect(rect(220 + cw * 29 - 10, 268, cw * 6 + 20, 72), 10, 10, stroke(GOLD, 7, q)); codeline("insert into events values ('771')", 220, 420, 52, P("g02:and then you")); grey(220, 300, 900, 2, V("g02", "g02:this number"), 100, 30)
            for i, (c, s, t, h_) in enumerate((("g03:the first one", "saved", "t", "i"), ("g03:and the second", "sorry, taken", "r", "a"))): y = 620 + 190 * i; p = P(c); helper(260, y, 74, p, h_); letter(470, y, 170, p, "771"); arrow(580, y, 700, y, p, SOFT, 9); chip(s, 1010, y, 72, t, P("g03:saved" if i == 0 else "g03:sorry"))
            txt("one step", 1560, 690, 84, INK, "bold", "c", P("g03:one single")); txt("no gap", 1560, 790, 84, TEAL, "bold", "c", P("g03:nobody fits"))
    for _ in on("g04", "g07"):
        helper(400, 420, 150, P("g04"), "a", "the second one"); who("post", "the postman", 1500, 420, 290, "g04", "calm", -.5); guess("g05", 960, 800, "what does it say?"); speak("?", 600, 300, "g05", "y", size=120) if G.t < at("g06") - .05 else None; speak("200. got it.", 590, 300, "g06", "t", size=92); txt("because you have got it", 960, 790, 72, INK, "semi", "c", V("g06:because", "g06:if you say")); q = P("g06:if you say"); txt("“error” means: he comes back", 960, 790, 72, RED, "semi", "c", q); [letter(560 + 200 * i, 900, 130, P(["g06:he'll be back", "g06:with the same", "g06:and then again", "g06:and then again+0.4", "g06:and then again+0.7"][i]), "", hard=RED) for i in range(5)]
    for _ in on("g07"):
        head("idempotent", 960, 360, 200, TEAL, "c", "g07:idempotent"); txt("twice is the same as once", 960, 480, 76, INK, "semi", "c", P("g07:you can do")); q = P("g07:like the button"); pr = max(pulse("g07:like the button+0.5", .4), pulse("g07:like the button+1.0", .4), pulse("g07:like the button+1.5", .4)); card(850, 590, 220, 330, "d", q, 30); G.c.drawCircle(960, 755, 74 - 6 * pr, fill(0xFFFFE566 if G.t > at("g07:like the button") + .6 else WHITE, q)); G.c.drawCircle(960, 755, 74 - 6 * pr, stroke(INK, 7, q)); ic("arrow-up" if False else "plus", 960, 755, 0.1, 0); head("3", 960, 790, 90, INK, "c", "g07:like the button"); ic("pointer", 1060, 850 - 24 * pr, 120, q, INK)
SEAL = ("5e8dad22adae", "9eaf1d1a0d91", "704564eef8cd")
def s_seal():
    for _ in on("h01", "h03"):
        card(700, 200, 980, 220, "w", P("h01"), 24, hard=TEAL); txt("amaras-bowls.example/bell", 1190, 335, 58, INK, "mono", "c", P("h01")); ring(460, 310, 90, P("h01")); ic("search", 625, 310, 96, P("h01:what if"), RED)
        for _ in on("h02"): q = P("h02"); person("desk", 330, 720, 260, q, "glad", .6, glasses=True); editor(600, 560, 760, 360, "a letter, home-made", P("h02:they can write")); codeline('"payment.captured"', 650, 720, 50, P("h02:payment captured")); codeline('"amount": 4800', 650, 810, 50, P("h02:four thousand")); arrow(1390, 740, 1470, 740, P("h02:and you'd"), SOFT, 9); bowl(1620, 740, 250, P("h02:and you'd"))
    for _ in on("h03", "h05"):
        for _ in on("h03", "h04"):
            letter(360, 330, 340, P("h03"), "$48.00"); txt("+", 620, 360, 120, SOFT, "bold", "c", P("h03:you and")); disc("key-round", 830, 330, 110, P("h03:you and"), "y"); txt("the secret", 830, 510, 54, INK, "semi", "c", P("h03:a secret")); arrow(980, 330, 1120, 330, P("h03:they work out"), SOFT, 9); disc("stamp", 1260, 330, 110, P("h03:they work out"), "r"); card(1420, 250, 340, 160, "w", P("h03:a long row"), 18, hard=RED); txt("5e8dad…", 1590, 350, 64, RED, "monob", "c", P("h03:a long row"))
            for i, (s, c) in enumerate((("theirs", "h03:you do"), ("yours", "h03:you do+0.4"))): X = 360 + 660 * i; p = P(c); card(X, 620, 560, 190, "w", p, 22, hard=TEAL); txt(s, X + 40, 690, 46, SOFT, "semi", a=p); txt(SEAL[0], X + 40, 770, 62, INK, "monob", a=p)
            head("=", 970, 750, 90, TEAL, "c", "h03:if it matches"); mark(1690, 715, True, P("h03:it's real"), 60); txt("real", 1690, 850, 60, TEAL, "semi", "c", P("h03:it's real"))
        for _ in on("h04"):
            for i, (amt, s, c, k) in enumerate((("$48.00", SEAL[0], "h04", TEAL), ("$48.01", SEAL[1], "h04:only one cent", RED))): y = 340 + 330 * i; letter(400, y, 360, P(c), amt, hard=k); arrow(620, y, 780, y, P(c), SOFT, 9); card(810, y - 100, 900, 200, "w", P("h04" if i == 0 else "h04:you get a"), 24, hard=k); txt(s, 1260, y + 30, 96, k, "monob", "c", P("h04" if i == 0 else "h04:you get a"))
            txt("nothing in common", 1260, 930, 72, INK, "semi", "c", P("h04:they've got"))
    for _ in on("h05"):
        for _ in on("h05", "h06"): letter(470, 440, 440, P("h05:the letter's real"), "$48.00"); mark(690, 320, True, P("h05:nobody has"), 62); disc("stamp", 1380, 420, 170, P("h05:and the seal's"), "r"); cross(1380, 420, 120, P("h05:still wrong"), 20); txt("nobody changed it", 470, 720, 66, INK, "semi", "c", P("h05:nobody has")); txt("and it's wrong", 1380, 720, 66, RED, "semi", "c", P("h05:still wrong")); guess("h05", 960, 880, "how?")
        for _ in on("h06"):
            r = P("h07:raw"); 
            for i, (t, l, s, c, k) in enumerate((("as it came", '{"id":"pay_771","amount":4800}', SEAL[0], "h06", TEAL), ("opened, and written again", '{"id": "pay_771", "amount": 4800}', SEAL[2], "h06:and then wrote", RED))):
                y = 190 + 370 * i; p = P(c); editor(170, y, 1180, 320, t, p); codeline(l, 220, y + 180, 50, p); txt(s, 1550, y + 170, 48, k, "monob", "c", P(c + "+0.8" if i == 0 else "h06:but the seal")); mark(1550, y + 250, i == 0, P(c + "+1.0" if i == 0 else "h06:but the seal+0.3"), 36)
                if i: q = V("h06:with spaces"); cw = font("mono", 50).measureText("m"); [G.c.drawRoundRect(rect(220 + cw * j, y + 130, cw, 66), 6, 6, fill(0xFFFF9C8C, q * .8)) for j in (6, 17, 27)]
            head("raw", 1560, 660, 0.1, TEAL, "c", "h07:raw"); G.c.drawRoundRect(rect(154, 176, 1212, 348), 26, 26, stroke(GOLD, 11, r)); txt("check the raw one", 960, 955, 70, TEAL, "semi", "c", P("h07"))
def s_out():
    for _ in on("i01", "i02"):
        u = P("i01:letters can", 2.2, io); line(190, 700, 1730, 700, P("i01"), SOFT, 7, dash=(40, 26)); letter(lerp(560, 1060, u), 560, 260, P("i01"), "1"); letter(lerp(260, 1500, u), 400 - 60 * math.sin(math.pi * u), 260, P("i01"), "2", hard=TEAL); txt("letters can overtake each other", 960, 860, 76, INK, "semi", "c", P("i01:letters can"))
    for _ in on("i02", "i04"):
        for i, (n, s, c, k) in enumerate((("1", "failed", "i02:somebody", RED), ("2", "paid", "i02:they try", TEAL))): X = 430 + 340 * i; letter(X, 350, 270, P(c), n, hard=k); txt(s, X, 520, 66, k, "semi", "c", P("i02:it doesn't" if i == 0 else "i02:and it works"))
        q = P("i02:and then the first"); arrow(960, 350, 1080, 350, q, SOFT, 9); txt("arrives:", 1130, 250, 54, SOFT, "semi", a=q); [(letter(1230 + 320 * i, 380, 230, P(c), n, hard=k)) for i, (n, c, k) in enumerate((("2", "i02:and then the first-0.3", TEAL), ("1", "i02:payment failed", RED)))]; chip("a paid order, cancelled", 1390, 590, 54, "r", V("i02:you've just", "i03"))
        p = P("i03"); [chip(s, 520 + 760 * i, 760, 84, t, P(c), w=420, h=170) for i, (s, t, c) in enumerate((("open", "w", "i03:from open"), ("paid", "t", "i03:to paid")))]; arrow(750, 730, 1050, 730, P("i03:to paid"), TEAL, 11); arrow(1050, 800, 750, 800, P("i03:never back"), RED, 9); cross(900, 800, 42, P("i03:never back+0.3"), 12); txt("only forwards", 900, 940, 64, INK, "semi", "c", P("i03"))
    for _ in on("i04", "i05"):
        for _ in on("i04", "i04:so once"): ic("monitor", 560, 440, 320, P("i04"), SOFT); head("2 days off", 560, 760, 120, INK, "c", "i04:for two days"); who("post", None, 1400, 440, 290, "i04", "sad", .7); txt("he's given up", 1400, 740, 76, RED, "semi", "c", P("i04:then he's"))
        for _ in on("i04:so once"):
            ic("moon-star", 1660, 270, 130, P("i04:so once"), INDIGO)
            for i, (s, c, k) in enumerate((("paid today", "i04:what was paid", TEAL), ("your invoices", "i04:and you compare", INDIGO))): X = 260 + 640 * i; p = P(c); card(X, 200, 560, 700, "w", p, 24, hard=k); txt(s, X + 50, 300, 66, k, "semi", a=p); [(txt(n, X + 60, 410 + 100 * j, 60, INK if n != "773" or i == 0 else RED, "mono", a=P(at(c) + .15 * j)) if not (i == 1 and n == "773") else None) for j, n in enumerate(("770", "771", "772", "773", "774"))]
            q = P("i04:and you compare+0.9"); G.c.drawRoundRect(rect(930, 640, 480, 94), 14, 14, stroke(RED, 6, q, dash=(16, 12))); txt("missing", 970, 708, 58, RED, "semi", a=q)
    for _ in on("i05"): ring(480, 470, 170, P("i05")); txt("a bell", 480, 790, 88, INK, "semi", "c", P("i05")); txt("+", 960, 510, 170, SOFT, "bold", "c", P("i05:and once")); card(1260, 220, 320, 480, "a", P("i05:and once"), 16, hard=AMBER); G.c.drawCircle(1535, 480, 16, fill(AMBER, P("i05:and once"))); ic("eye", 1420, 400, 170, P("i05:a look"), TEAL); txt("one look a day", 1420, 790, 88, INK, "semi", "c", P("i05:a look"))
def s_n8n():
    for _ in on("j01", "j03"):
        card(170, 330, 420, 360, "w", P("j01:there's a block"), 30, hard=RED); disc("webhook", 380, 460, 90, P("j01:there's a block"), "r"); txt("Webhook", 380, 640, 64, INK, "semi", "c", P("j01:there's a block")); head("n8n", 380, 260, 110, RED, "c", "j01")
        for i, (s, t, c, c2, d, n) in enumerate((("/webhook-test/…", "a", "j01:two", "j02", "only while you're watching", "eye"), ("/webhook/…", "t", "j01:two+0.3", "j02:and the other", "for real", "badge-check"))): y = 210 + 370 * i; p = P(c); arrow(610, 510, 730, y + 150, p, SOFT, 8); card(750, y, 1000, 310, "w", p, 26, hard=TONES[t][0]); txt(s, 810, y + 125, 68, INK, "monob", a=p); disc(n, 860, y + 220, 46, P(c2), t); txt(d, 930, y + 240, 58, TONES[t][0], "semi", a=P(c2))
        txt("an address", 1250, 520, 90, SOFT, "semi", "c", V("j01:it gives you", "j01:two")); hand("forgotten, once", 1740, 965, 74, RED, "r", P("j02:guess what"))
    for _ in on("j03"):
        z = P("j03:then you close", .5, io); q = P("j03"); 
        with grp(960, 470, z=1 - .9 * z, a=1 - z) if z < 1 else clip(0, 0, 1, 1, 0): window(420, 190, 1080, 560, "n8n", q); [(letter(620 + 340 * i, 440, 240, P(f"j03+{.5 + .5 * i:.1f}"), ""), mark(720 + 340 * i, 560, True, P(f"j03+{.7 + .5 * i:.1f}"), 34)) for i in range(3)]; txt("works perfectly", 960, 680, 64, TEAL, "semi", "c", q)
        n = P("j03:and nobody's"); ring(560, 460, 130, P("j03:and go home")); ic("sofa" if False else "house", 1350, 440, 260, P("j03:and go home"), INDIGO); head("nobody's listening", 960, 830, 150, RED, "c", "j03:and nobody's")
def s_quiz(): quiz([("k02", 1, ["Making a PDF takes 10 seconds. The sender", "waits for 5. In what order do you do it?"], "k03", "Save, sign, then work", ["Save it, say 200, and then make the PDF."], True), ("k04", 2, ["The same event comes twice.", "What do you answer the second time?"], "k05", "200", ["You've already got it. Otherwise he'll keep coming back."], True)])
def s_inter(): interview("How do you stop a webhook running twice?", [("l02", [("Duplicates are normal. ", TEAL, "semi"), ("The sender promises at least once.", INK, "sans")]), ("l02:i save", [("I save it with a unique ID ", TEAL, "semi"), ("before I answer 200.", INK, "sans")]), ("l03", [("I don't look first and write later: ", TEAL, "semi"), ("that's a gap.", INK, "sans")]), ("l03:and i check", [("Signature on the raw body, ", TEAL, "semi"), ("and a check every night.", INK, "sans")])], tail=("l04:about the last", "+ the cake"))
def s_try():
    for _ in on("m01", "m04"): [(num(str(i + 1), 250, 300 + 200 * i, "t", P(c), 120, 120, 66, r=60), txt(t, 360, 322 + 200 * i, 66, INK, "semi", a=P(c)), ic(n, 1690, 300 + 200 * i, 100, P(c), TEAL)) for i, (t, n, c) in enumerate((("make a webhook, send a letter", "mail", "m01:make a"), ("send exactly the same one again", "repeat", "m02:then send"), ("find what says: seen this before", "search", "m03")))]; head("Now try it", 960, 560, 190, INK, "c", a=V("m01", "m01:make a"))
    for _ in on("m04"): who("cust", None, 380, 460, 300, "m04", "glad", .5); speak(["I'd like a second bowl.", "But only one, please."], 640, 230, "m04:she'd like", "t", size=66); bowl(900, 740, 340, P("m04:a second bowl")); bill(1340, 560, 290, P("m04:but only one"))
SCENES = [("a01", s_open, "r"), ("b01", s_bell, "r"), ("c01", s_letter, "d"), ("d01", s_sign, "r"), ("e01", s_sweep, "r"), ("f01", s_race, "d"), ("g01", s_unique, "r"), ("h01", s_seal, "r"), ("i01", s_out, "d"), ("j01", s_n8n, "r"), ("k01", s_quiz, "r"), ("l01", s_inter, "d"), ("m01", s_try, "r")]
