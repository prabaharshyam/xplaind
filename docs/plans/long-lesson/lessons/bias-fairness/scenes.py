"""Bias and fairness: the drawings. All numbers come from experiment.py (invented applicants) or from the Gender Shades study of 2018."""
import math
import numpy as np, skia
import kit
from kit import *
from common import *
TITLE = ["Bias and fairness"]; SUB = "the captain of the women's chess club"; SIGNS = ["chess-queen", "scale", "user-round", "calculator"]; NEXT = "Webhooks"
CHAPTERS = dict(a="one word", b="the old pile", c="the guessing game", d="minus one point six", e="a small division", f="twins", g="a hundred faces", h="a better question", i="what's fair?", j="who says no", k="your turn", l="in an interview", m="try it")
kit.PEOPLE.update(ines=(0xFFD9A37C, 0xFF3A211B, 0xFF8A4B86, "bun"), lm=(0xFFF4D3B6, 0xFF9A6B3C, 0xFF5D6B6C, "short"), lw=(0xFFF2CDAE, 0xFFB5793B, 0xFF3E6FA8, "long"), dm=(0xFF7A4B33, 0xFF1B1413, 0xFF2F7F6A, "short"), dw=(0xFF6F4330, 0xFF1B1413, 0xFFC9674E, "long"))
def cv(x, y, a, club=None, w=760, ca=1.0, hot=0.0, face=0.0, size=46, gone=0.0):
    """An application without a name: exam, years, and the club when it is known (None draws a grey line). gone: a pen line through the word."""
    if a <= .004: return
    h = 560; card(x, y, w, h, "w", a, 22, hard=DEEP); ic("user-round", x + 84, y + 84, 84, a, mix(HAIR, SOFT, .4)); bar(x + 160, y + 52, w * .46, 26, 1, "d", a, 13, edge=False); bar(x + 160, y + 96, w * .3, 20, 1, "d", a, 10, edge=False)
    for i, (n, t) in enumerate((("graduation-cap", "exam: 91 of 100"), ("briefcase", "six years of work"))): ic(n, x + 76, y + 212 + 90 * i, 58, a, TEAL); txt(t, x + 140, y + 228 + 90 * i, size, INK, "semi", a=a)
    yy = y + 412; wo = bool(club) and "women" in club
    if club:
        ic("chess-queen", x + 76, yy + 20, 62, ca, mix(TEAL, RED, hot)); ww = tw("women's", size, "semi"); marker(x + 134, yy + 64 - size * .86, ww + 14, size * 1.2, hot * ca * a, 0xFFFFC9BE) if wo and hot > 0 else None
        txt("captain of the", x + 140, yy, size, INK, "semi", a=a * ca); txt("women's chess club" if wo else "chess club", x + 140, yy + 64, size, INK, "semi", a=a * ca); strike("women's", x + 140, yy + 64, size, gone) if gone > 0 else None
    else: [bar(x + 140, yy - 32 + 62 * j, w * (.4 + .15 * j), 28, 1, "d", a * (.6 + .4 * math.sin(G.t * 2.4)), 14, edge=False) for j in range(2)]
def dots(x, y, n, lit, a, cols=10, st=50, r=17, tone=TEAL, cue=None, off=HAIR, d=1.2):
    """n dots, the first lit of them coloured, one after the other from cue."""
    k = lit * (P(cue, d, io) if cue else 1)
    for i in range(n):
        q = clamp(a * 2.2 - 1.2 * i / n)
        if q > .01: X, Y = x + st * (i % cols), y + st * (i // cols); G.c.drawCircle(X, Y, r * (.6 + .4 * q), fill(tone if i < k else off, q))
    log("s", x - r, y - r, st * cols, st * math.ceil(n / cols), a)
OLD = "captain of the chess club"; WOM = "captain of the women's chess club"
def s_open():
    for _ in on("a01", "a04"):
        q = P("a02"); y = lerp(270, 170, io((G.t - at("a03") + .2) / .7)); S = 48
        cv(150, y, P("a01"), OLD if q else None, 780, P("a02"), size=S); cv(990, y, P("a01", .7), WOM if G.t > at("a02:and here") else None, 780, P("a02:and here"), P("a02:women's"), size=S)
        for i in range(2): [mark(880 + 840 * i, y + 212 + 90 * j, True, P(["a01:they've got", "a01:the same six"][j]), 28) for j in range(2)]
        p = V("a01:except for one", "a02"); G.c.drawRoundRect(rect(1040, y + 340, 690, 180), 22, 22, stroke(RED, 7, p))
        for X, s, k, c in ((500, "49%", TEAL, "a03:forty nine"), (1420, "16%", RED, "a03:sixteen")): head(s, X, 920, 180, k, "c", c)
        disc("bot", 960, 860, 92, P("a03"), "i"); arrow(860, 850, 730, 850, P("a03:to the first"), INDIGO, 8); arrow(1060, 850, 1190, 850, P("a03:to the second"), INDIGO, 8)
    for _ in on("a04", "a05"):
        card(190, 210, 700, 700, "w", P("a04"), 26, hard=DEEP); g = [P(c) for c in ("a04:they took out", "a04:the photo", "a04:and whether")]; f = P("a04")
        person("ines", 380, 420, 230, f * (1 - g[1]), "calm"); ic("user-round", 380, 420, 190, g[1], mix(HAIR, SOFT, .4)); txt("Lara Novak", 530, 400, 54, INK, "semi", a=f * (1 - g[0])); txt("woman", 530, 480, 46, SOFT, "semi", a=f * (1 - g[2])); bar(540, 364, 290, 40, g[0], "d", 1, 12, edge=False); bar(540, 448, 180, 34, g[2], "d", 1, 12, edge=False); grey(270, 620, 540, 4, f, 66, 22)
        [waiting(1000, 284 + 190 * i, 750, 132, V("a04", "a04:somebody"), str(i + 1), 66) for i in range(3)]
        for i, (s, c, n) in enumerate((("name", "a04:they took out", "tag"), ("photo", "a04:the photo", "image"), ("man or woman", "a04:and whether", "users"))): p = g[i]; disc(n, 1060, 350 + 190 * i, 66, P("a04:somebody"), "d" if p > .5 else "t"); txt(s, 1160, 372 + 190 * i, 68, mix(INK, SOFT, p), "semi", a=P("a04:somebody")); strike(s, 1160, 372 + 190 * i, 68, p)
        chip("never saw any of it", 1390, 890, 56, "g", P("a04:it never"))
    for _ in on("a05", "a06"): head("How does it know?", 960, 430, 170, INK, "c", "a05"); head("Why does it care?", 960, 680, 170, RED, "c", "a05:and why"); guess("a05", 960, 880)
    for _ in on("a06", "a07"):
        for i in range(7): w = wob(i, 7); ic("user-round", 240 + 240 * i + w[0], 340 + w[1], 150, P(f"a06+{.1 * i:.1f}"), mix(HAIR, SOFT, .75)); mark(300 + 240 * i, 420, False, P(at("a06:there isn't") + .1 * i), 30)
        head("no villain", 960, 650, 190, INK, "c", "a06:there isn't"); txt("nobody wrote that rule", 960, 540 if G.t < at("a06:there isn't") else 790, 72, SOFT, "semi", "c", P("a06")) if G.t < at("a06:there isn't") else txt("so it's hard to find", 960, 790, 72, RED, "semi", "c", P("a06:and that's"))
    for _ in on("a07"):
        [waiting(710 + 550 * i, 260, 500, 560, V("a07:you'll know", c), str(i + 2), 26, 130) for i, c in enumerate(("a07:how you measure", "a07:and what you"))]
        for i, (n, s, t, c) in enumerate((("door-open", ["how it", "gets in"], "r", "a07:you'll know"), ("calculator", ["how you", "measure it"], "i", "a07:how you measure"), ("wrench", ["what you", "can do"], "t", "a07:and what you"))): card(160 + 550 * i, 260, 500, 560, "w", P(c), 26, hard=TONES[t][0]); thing(n, s, 410 + 550 * i, 440, c, t, 104, 68)
        for i in range(12): w = wob(i, 8); ic("user-round", 210 + 136 * i + w[0], 480 + w[1], 120, V("a07", "a07:you'll know") * clamp(P("a07", 1.2) * 3 - i * .15), [TEAL, INDIGO, AMBER][i % 3])
        txt("invented people, a real program", 960, 720, 72, INK, "semi", "c", V("a07:with invented", "a07:you'll know"))
def pile(x, y, cols, rows_, w, h, a, tag=0.0, seed=4, gap=18, hl=None, tone=None):
    """Applications in a grid; tag 0..1 puts hired or not hired on them."""
    r = np.random.default_rng(seed)
    for i in range(cols * rows_):
        X, Y = x + (w + gap) * (i % cols), y + (h + gap) * (i // cols); p = clamp(a * 2.4 - 1.4 * i / (cols * rows_)); ok = r.random() < .3; t = clamp(tag * 2.4 - 1.4 * i / (cols * rows_))
        if p <= .01: continue
        card(X, Y, w, h, ("t" if ok else "r") if t > .5 else "w", p, 12, soft=False, spring=False); ic("user-round", X + w / 2, Y + h * .36, h * .36, p, mix(SOFT, TEAL if ok else RED, t)); 
        if t > .05: mark(X + w / 2, Y + h * .76, ok, t, 20)
        else: bar(X + w * .2, Y + h * .68, w * .6, 12, 1, "d", p, 6, edge=False)
def s_pile():
    for _ in on("b01", "b02"):
        who("ines", "Ines", 300, 420, 260, "b01", "sad" if G.t < at("b01:so she wants") else "glad", .5); k = 20000 * P("b01:every year", 1.6, out3); head(count(k), 1130, 420, 230, TEAL, "c", "b01:every year"); txt("applications, every year", 1130, 520, 64, INK, "semi", "c", P("b01:twenty thousand"))
        for i in range(9): w = wob(i, 6); card(600 + 124 * i + w[0], 610 + w[1], 100, 130, "w", P(at("b01:twenty thousand") + .06 * i), 12, hard=TEAL); ic("user-round", 650 + 124 * i + w[0], 665 + w[1], 60, P(at("b01:twenty thousand") + .06 * i), SOFT)
        disc("bot", 720, 870, 64, P("b01:a program"), "i"); txt("who should be invited?", 820, 892, 64, INDIGO, "semi", a=P("b01:and says"))
    for _ in on("b02", "b04"):
        b = P("b02:you give it"); waiting(140, 300, 1200, 380, V("b02", "b02:you don't"), size=130); txt("no rules", 560, 560, 130, SOFT, "bold", "c", V("b02:you don't", "b02:you give it")); strike("no rules", 560, 560, 130, V("b02:any rules", "b02:you give it"), f="bold", al="c"); disc("bot", 1560, 480, 130, P("b02"), "i")
        pile(150, 190, 8, 4, 120, 160, b, P("b02:and for each", 1.6)); arrow(1270, 480, 1400, 480, b, INDIGO, 9); chip("hired", 1480, 740, 54, "t", V("b02:hired", "b03:and then")); chip("not hired", 1500, 860, 54, "r", V("b02:or not", "b03:and then"))
        if b > 0: u = (G.t - at("b03")) * .32; s = V("b03", "b03:and then"); G.c.drawRoundRect(rect(140 + 552 * (.5 + .5 * math.sin(u * 4)), 176, 560, 730), 20, 20, stroke(INDIGO, 9, s)) if s > 0 else None
        q = P("b03:and then"); [(card(1420 + 130 * i, 690, 110, 150, "y", P(at("b03:and then") + .12 * i), 12, hard=GOLDD), txt("?", 1475 + 130 * i, 795, 90, INK, "bold", "c", P(at("b03:and then") + .12 * i))) for i in range(3)]; txt("new people", 1600, 920, 52, INK, "semi", "c", q)
    for _ in on("b04", "b05"): ic("scale", 960, 380, 260, P("b04"), TEAL); head("fair?", 960, 700, 210, INK, "c", "b04"); guess("b04", 960, 890, "where's the catch?")
    for _ in on("b05", "b06"):
        ghost(190, 570, 1540, 250, V("b05", "b05:but who"), 28); card(190, 240, 1540, 250, "w", P("b05"), 28, hard=SOFT); txt("?", 960, 400, 120, mix(HAIR, SOFT, .35), "semi", "c", V("b05", "b05:not who")); txt("who's good at the job?", 960, 395, 100, mix(INK, SOFT, P("b05:but who")), "semi", "c", P("b05:not who")); strike("who's good at the job?", 960, 395, 100, P("b05:but who"), al="c"); card(190, 570, 1540, 250, "y", P("b05:but who"), 28, hard=GOLDD); txt("who did we take, back then?", 960, 725, 100, INK, "bold", "c", P("b05:but who")); hand("not the same thing", 1700, 930, 76, RED, "r", P("b05:that's not"))
    for _ in on("b06", "b07"):
        for i, (s, hh, k, t) in enumerate((("men", 250, TEAL, "t"), ("women", 400, INDIGO, "i"))):
            X = 540 + 840 * i; p = P(f"b06+{.25 * i:.2f}"); g = P("b06:had to be") if i else p; H = lerp(250, hh, g) if i else 250; line(X - 260, 860, X + 260, 860, p, INK, 7); [line(X + d, 860, X + d, 860 - H - 26, p, k, 14) for d in (-190, 190)]; bar(X - 220, 860 - H - 14, 440, 30, p, t, 1, 15); txt(s, X, 950, 66, INK, "semi", "c", p); u = (G.t * .55 + .2 * i) % 1; jump = math.sin(math.pi * u); ic("person-standing", X - 330 + 0 * u, 760, 190, p, k)
        txt("the bar for a yes", 960, 250, 72, INK, "semi", "c", V("b06", "b06:nobody had")); chip("nobody planned it", 960, 250, 64, "d", V("b06:nobody had", "b06:and now")); chip("it's in the examples", 960, 250, 68, "r", P("b06:and now"))
    for _ in on("b07", "b08"):
        person("boss", 420, 420, 300, P("b07"), "calm", .6, talk=True); speak("please", 640, 260, "b07", "t", size=70); speak("you idiot!", 640, 470, "b07:it doesn't", "r", size=70); p = P("b07:copies"); person("leo", 1540, 560, 220, p, "glad", -.6, talk=True); speak("please!", 1380, 300, "b07:copies", "t", "r", size=60); speak("you idiot!", 1380, 720, "b07:the good", "r", "r", size=60); hand("copied, both", 1540, 800, 70, DEEP, "c", P("b07:the good"))
    for _ in on("b08"): num("1", 330, 480, "g", P("b08"), 200, 200, 120, r=100); head("Where do the", 500, 440, 140, INK, cue="b08:the first place"); head("answers come from?", 500, 600, 140, TEAL, cue="b08:where do"); arrow(1500, 850, 1180, 850, P("b08:that it learns"), SOFT, 9); ic("bot", 1600, 850, 130, P("b08:that it learns"), INDIGO); [card(620 + 130 * i, 780, 110, 140, "w", P(at("b08:where do") + .1 * i), 12, hard=TEAL) for i in range(4)]; [mark(675 + 130 * i, 850, i % 3 == 0, P(at("b08:that it learns") + .1 * i), 28) for i in range(4)]
LINES = (("chess-queen", "women's chess club", "c02"), ("baby", "a year at home", "c02:a year at"), ("clock", "three years part time", "c02:three years"))
def s_game():
    for _ in on("c01", "c04"):
        q = P("c01:i'll take away", .8); card(170, 200, 880, 720, "w", P("c01"), 28, hard=DEEP); person("lw", 340, 360, 190, P("c01") * (1 - P("c01:the name+0.2")), "calm"); ic("user-round", 340, 360, 160, P("c01:the name+0.2"), mix(HAIR, SOFT, .4)); txt("Emma Lind", 480, 380, 66, INK, "semi", a=P("c01") * (1 - q)); bar(480, 332, 360, 54, q, "d", 1, 14, edge=False)
        grey(260, 560, 680, 4, P("c01") * (1 - P("c02")), 86, 26); [(disc(n, 290, 560 + 122 * i, 48, P(c), "i"), txt(s, 370, 580 + 122 * i, 62, INK, "semi", a=P(c))) for i, (n, s, c) in enumerate(LINES)]
        for _ in on("c01", "c03"): head("Man?", 1420, 420, 130, TEAL, "c", "c01:and you have"); head("Woman?", 1420, 600, 130, INDIGO, "c", "c01:you have to"); guess("c02", 1420, 790); txt("a little game", 1420, 300 if G.t > at("c01:i'll") else 540, 84, INK, "semi", "c", V("c01:so let's", "c01:and you have"))
        for _ in on("c03"): disc("bot", 1420, 320, 110, P("c03"), "i"); txt("?", 1420, 860, 150, mix(HAIR, SOFT, .35), "semi", "c", V("c03", "c03:and it was")); dots(1208, 540, 10, 8, P("c03:we tried"), 5, 106, 38, TEAL, "c03:and it was", 0xFFF3B3A8, .9); head("8 of 10", 1420, 850, 150, TEAL, "c", "c03:eight times")
    for _ in on("c04", "c05"):
        head("proxy", 960, 330, 220, TEAL, "c", "c04:is called"); txt("a stand-in", 960, 440, 76, SOFT, "semi", "c", P("c04:a stand in")); g = P("c04:the thing itself", .8); ic("user-round", 560, 700, 240, P("c04"), INDIGO, fade=1 - .75 * g); txt("woman", 560, 900, 60, mix(INK, SOFT, g), "semi", "c", P("c04") * (1 - .4 * g)); strike("woman", 560, 900, 60, g, al="c"); arrow(740, 700, 1120, 700, P("c04:but something"), TEAL, 10); disc("chess-queen", 1330, 700, 130, P("c04:but something"), "t"); txt("women's chess club", 1330, 900, 60, INK, "semi", "c", P("c04:and it says"))
    for _ in on("c05", "c06"):
        for i, (n, s, m, t, c, k) in enumerate((("map-pin", "a postcode", "wallet", "money", "c05:a postcode", "a"), ("tag", "a surname", "globe", "where from", "c05:a surname", "i"), ("graduation-cap", "a school", "users", "both", "c05:a school", "t"))): y = 300 + 240 * i; card(170, y - 100, 1580, 200, "w", P(c), 24, hard=TONES[k][0]); disc(n, 300, y, 66, P(c), k); txt(s, 400, y + 24, 74, INK, "semi", a=P(c)); arrow(900, y, 1060, y, P(c + "+0.4"), TONES[k][0], 9); disc(m, 1170, y, 66, P(c + "+0.6"), k); txt(t, 1270, y + 24, 74, TONES[k][0], "semi", a=P(c + "+0.6"))
    for _ in on("c06"):
        card(640, 190, 420, 720, "a", P("c06"), 20, hard=AMBER); G.c.drawCircle(990, 580, 22, fill(AMBER, P("c06"))); u = P("c06:taking the sign", .9, io); 
        with grp(850, 360, dx=560 * u, dy=330 * u, r=16 * u): card(700, 300, 300, 120, "w", P("c06"), 16, hard=DEEP); txt("women", 850, 382, 66, INK, "semi", "c", P("c06"))
        who("sam", None, 330, 560, 240, "c06:everybody", "glad", .7); speak("I know who", 180, 250, "c06:everybody", "t", size=58); hand("no sign, same door", 1420, 400, 80, RED, "c", P("c06:everybody"))
def s_points():
    for _ in on("d01", "d03"):
        p = P("d01"); disc("bot", 250, 300, 92, p, "i"); head("It gave points", 400, 345, 130, INK, cue="d01:it gave"); line(960, 420, 960, 940, p, SOFT, 5, dash=(12, 10)); [grey(190, 540 + 200 * i, 1000, 1, V("d01", "d01:plus two"), 60, 40) for i in range(2)]
        bar(960, 480, 620 * P("d01:plus two", .9), 150, 1, "t", P("d01:plus two"), 18); txt("exam", 920, 575, 72, INK, "semi", "r", P("d01:plus two")); head("+2", 1610, 590, 130, TEAL, cue="d01:plus two"); w = 510 * P("d01:minus one", .9); bar(960 - w, 720, max(w, 1), 150, 1, "r", P("d01:and for the word"), 18); txt("women's", 1000, 815, 72, INK, "semi", a=P("d01:and for the word")); head("−1.6", 430, 840, 130, RED, "r", "d01:minus one")
        chip("nobody typed that in", 1400, 940, 54, "d", V("d02", "d02:because")); chip("from the old pile", 1400, 940, 56, "r", P("d02:because"))
    for _ in on("d03", "d05"):
        for _ in on("d03", "d04"):
            card(180, 200, 760, 730, "w", P("d03"), 16, hard=DEEP); head("THE NEWS", 560, 320, 110, INK, "c", "d03"); line(230, 350, 890, 350, P("d03"), INK, 5); txt("2018", 560, 420, 52, SOFT, "semi", "c", P("d03:in twenty")); ic("building-2", 560, 590, 210, P("d03:one of the biggest"), INDIGO); grey(240, 750, 640, 3, P("d03"), 54, 18)
            [waiting(990, 305 + 190 * i, 800, 130, V("d03", c), "?", 65) for i, c in enumerate(("d03:had built", "d03:it had learned", "d03:and it marked"))]; rows(1060, 370, [("d03:had built", "bot", "i", "a hiring program"), ("d03:it had learned", "file-text", "a", "ten years of papers"), ("d03:and it marked", "chess-queen", "r", "“women's”: minus")], 190, 60, 62)
        for _ in on("d04"): 
            [(chip(s, X, Y, 64, "r" if i == 0 else "w", P("d04:they took" if i == 0 else at("d04:but nobody") + .2 * i))) for i, (s, X, Y) in enumerate((("women's", 960, 300), ("softball?", 480, 470), ("a college?", 1440, 470), ("a year at home?", 560, 640), ("part time?", 1400, 640)))]; strike("women's", 960, 300 + 22, 64, P("d04:the word out"), al="c"); head("They gave it up", 960, 860, 150, RED, "c", "d04:so they gave"); ic("wrench", 960, 330, 190, V("d04", "d04:they took"), TEAL); txt("they repaired it", 960, 540, 80, TEAL, "semi", "c", V("d04", "d04:but nobody")); ic("search", 960, 560, 150, P("d04:another one"), SOFT)
    for _ in on("d05"): a = P("d05:not by"); ic("eye", 520, 440, 300, a, SOFT); cross(520, 440, 150, P("d05:not by+0.4"), 20); txt("don't read", 520, 700, 84, SOFT, "semi", "c", a); ic("calculator", 1400, 440, 300, P("d05:you have to"), TEAL); head("count", 1400, 710, 150, TEAL, "c", "d05:you have to"); head("How do you notice?", 960, 560, 160, INK, "c", a=V("d05", "d05:not by"))
def s_count():
    for _ in on("e01", "e02"):
        a = P("e01"); dots(195, 300, 200, 40, a, 25, 64, 22, TEAL, "e01:and lets", d=1.4); k = P("e01:four hundred"); txt("2,000 people", 180, 240, 72, INK, "semi", a=a); txt("400 chosen", 1760, 240, 72, TEAL, "semi", "r", k); txt("one dot is ten people", 960, 860, 50, SOFT, "semi", "c", a); [txt(w_, X, 960, 76, k, "bold", "c", P("e01:separately")) for w_, X, k in (("men", 560, TEAL), ("women", 1360, INDIGO))]
    for _ in on("e02", "e04"):
        for i, (s, n, t, ln, c, c2, c3, k) in enumerate((("989 men", 26, "26%", "259 in", "e02", "e02:two hundred", "e02:that's twenty", TEAL), ("1,011 women", 14, "14%", "141 in", "e03", "e03:a hundred", "e03:that's fourteen", INDIGO))): X = 170 + 840 * i; p = P(c); card(X, 190, 760, 740, "w", p, 28, hard=k); txt(s, X + 50, 285, 72, INK, "semi", a=p); dots(X + 74, 370, 100, n, p, 10, 50, 18, k, c2, d=1.1); txt(ln, X + 715, 285, 58, k, "semi", "r", P(c2)); head(t, X + 50, 800 + 120, 130, k, cue=c3) if False else None; txt(t, X + 735, 480, 84, k, "bold", "r", P(c3))
        ic("users", 1390, 560, 260, V("e02", "e03"), HAIR)
    for _ in on("e04", "e06"):
        for _ in on("e04", "e05"): waiting(270, 380, 340, 190, V("e04:and now", "e04:fourteen"), size=90); waiting(990, 380, 340, 190, V("e04:and now", "e04:by twenty"), size=90); ghost(700, 690, 520, 230, V("e04:and now", "e04:that's a little"), 30); head("13.9", 440, 520, 190, INDIGO, "c", "e04:fourteen"); txt("women", 440, 630, 64, INK, "semi", "c", P("e04:the smaller")); head("÷", 800, 510, 170, SOFT, "c", "e04:divided"); head("26.2", 1160, 520, 190, TEAL, "c", "e04:by twenty"); txt("men", 1160, 630, 64, INK, "semi", "c", P("e04:by the bigger")); head("0.53", 960, 880, 230, INK, "c", "e04:that's a little"); txt("a small division", 960, 290, 80, INK, "semi", "c", P("e04"))
        for _ in on("e05"):
            x = lambda v: 230 + 1400 * v; p = P("e05", .8); ghost(x(.8), 520, 1400 * .2, 90, V("e05", "e05:below zero"), 20); bar(x(0), 520, 1400 * .8, 90, p, "r", 1, 20); bar(x(.8), 520, 1400 * .2, 90, P("e05:below zero"), "t", 1, 20); txt("0", x(0), 690, 60, SOFT, "semi", "c", p); txt("1", x(1), 690, 60, INK, "semi", "c", P("e05:you'd get")); txt("the same", x(1) + 40, 760, 54, TEAL, "semi", "c", P("e05:you'd get")); line(x(.8), 440, x(.8), 640, P("e05:below zero"), INK, 9); head("0.8", x(.8), 400, 130, INK, "c", "e05:below zero"); q = P("e05"); ic("map-pin", x(.53), 440, 130, q, RED); txt("0.53", x(.53), 340, 76, RED, "bold", "c", q); txt("a rule of thumb: look into it", 800, 880, 70, RED, "semi", "c", P("e05:you have to"))
    for _ in on("e06", "e07"): head("Is it proved?", 960, 530, 200, INK, "c", "e06"); guess("e06", 960, 720)
    for _ in on("e07", "e08"):
        s = .5 + .5 * math.sin(G.t * 5); waiting(360, 290, 320, 320, V("e07", "e07:it's a smoke"), r=160, size=120); [G.c.drawCircle(520, 450, 190 + 60 * i + 20 * s, stroke(RED, 8, P("e07:it's a smoke") * (.5 - .2 * i))) for i in range(2)]; disc("alarm-smoke", 520, 450, 160, P("e07:it's a smoke"), "r"); head("not yet", 1260, 360, 170, INK, "c", "e07"); txt("a smoke alarm", 520, 800, 72, INK, "semi", "c", P("e07:it's a smoke")); rows(980, 520, [("e07:something's burning", "flame", "r", "something's burning"), ("e07:it doesn't", "circle-help", "d", "it doesn't say what"), ("e07:so you go", "search", "t", "so go and look")], 150, 64, 56)
    for _ in on("e08"):
        for i in range(10): on_ = i < 2 + (G.t > at("e08:then one more")); ic("user-round", 260 + 156 * i, 360, 130, P(f"e08+{.06 * i:.2f}"), TEAL if on_ else mix(HAIR, SOFT, .5))
        txt("only ten people", 960, 530, 70, INK, "semi", "c", P("e08:if there")); waiting(380, 600, 360, 180, V("e08", "e08:if there"), size=90); waiting(990, 600, 360, 180, V("e08", "e08:then one more"), size=90); head("20%", 560, 740, 170, SOFT, "c", "e08:if there"); arrow(785, 690, 960, 690, P("e08:then one more"), SOFT, 9); head("30%", 1170, 740, 170, RED, "c", "e08:then one more"); ic("cake-slice", 1560, 690, 170, P("e08:somebody"), AMBER); ic("flame", 1560, 560, 66 + 6 * math.sin(G.t * 9), P("e08:somebody"), RED); txt("just a candle", 1560, 850, 60, AMBER, "semi", "c", P("e08:somebody"))
def s_twins():
    for _ in on("f01", "f04"):
        u = P("f01:you make twins", .8, io); y = 190; cv(lerp(570, 150, u), y, P("f01"), OLD, 780, size=48); w = lerp(570, 990, u); c = G.t > at("f02:the word"); cv(w, y, u, WOM if c else OLD, 780, P("f02:the word") if c else 1, 1 if c else 0, size=48)
        txt("twins", 960, 860, 100, TEAL, "bold", "c", V("f01:you make twins", "f02")); [chip(s, [420, 870, 1420][i], 930, 54, "a" if i < 2 else "r", V(k, "f03")) for i, (s, k) in enumerate((("a first name", "f02:a first name"), ("a postcode", "f02:a postcode"), ("the word “women's”", "f02:the word")))]; txt("change one thing", 960, 845, 64, INK, "semi", "c", V("f02:and change", "f03"))
        for X, s, k, d in ((500, "49%", TEAL, -1), (1420, "16%", RED, 1)): arrow(960 + d * 100, 860, 960 + d * 240, 860, P("f03:if the answer"), INDIGO, 8); head(s, X, 925, 180, k, "c", "f03:if the answer")
        disc("bot", 960, 860, 88, P("f03"), "i")
    for _ in on("f04", "f06"):
        g = at("f05"); dots(215, 250, 200, 200, P("f04"), 25, 62, 21, RED, "f05", d=.9); txt("200 pairs", 960, 850, 76, INK, "semi", "c", P("f04") * (1 - P("f05", .2))); guess("f04", 960, 940); head("200 of 200", 960, 920, 180, RED, "c", "f05")
    for _ in on("f06", "f07"):
        ic("shield-check", 480, 500, 380, P("f06"), TEAL); txt("nothing secret needed", 480, 800, 66, INK, "semi", "c", P("f06")); [waiting(890, 264 + 200 * i, 880, 132, V("f06", c), "?", 66) for i, c in enumerate(("f06:what they believe", "f06:or where", "f06:please"))]; rows(960, 330, [("f06:what they believe", "church", "d", "what they believe"), ("f06:or where", "globe", "d", "where they come from"), ("f06:please", "tag", "d", "guessed from a name")], 200, 66, 66); [strike(s, 1056, 330 + 200 * i + 23, 66, P(c)) for i, (s, c) in enumerate((("what they believe", "f06:what they believe+0.7"), ("where they come from", "f06:or where+0.8"), ("guessed from a name", "f06:please+1.0")))]
    for _ in on("f07"):
        for i, (n, c, t) in enumerate((("Maria", "f07:for maria", "i"), ("Martin", "f07:for martin", "t"))): X = 170 + 820 * i; p = P(f"f07+{.25 * i:.2f}"); window(X, 200, 760, 700, "chat", p); grey(X + 50, 330, 660, 6, p * (1 - P(c)), 96, 26, seed=i); bubble(X + 130, 300, 580, 130, t, P(c), "r"); txt(f"A letter for {n}", X + 420, 384, 58, TONES[t][0], "semi", "c", P(c)); doc(X + 50, 480, 660, 380, P(c + "+0.7"), "To whom it may concern", TONES[t][0], i, tsize=38)
        q = P("f07:then read"); ic("eye", 960, 560, 130, q, RED)
def s_faces():
    for _ in on("g01", "g02"): ic("gauge", 960, 420, 340, P("g01"), TEAL); ghost(360, 700, 1200, 140, V("g01", "g01:sometimes"), 30); [(txt(s, X, 420, 130, k, "bold", "c", P("g01")), None) for s, X, k in (("yes", 420, TEAL), ("no", 1500, RED))]; txt("or: it works less well for some", 960, 790, 84, INK, "semi", "c", P("g01:sometimes"))
    for _ in on("g02", "g04"):
        for i, (p_, c, c2, n, s, k, ls) in enumerate((("lm", "g02:with light", "g02:fewer", 1, "0.8%", TEAL, "light-skinned men"), ("dw", "g03", "g03:the worst", 35, "34.7%", RED, "dark-skinned women"))): X = 170 + 840 * i; p = P(c); card(X, 190, 760, 740, "w", p, 28, hard=k); person(p_, X + 190, 390, 260, p); sc = V(c, c2); u = .5 + .5 * math.sin(G.t * 4); line(X + 60, 270 + 240 * u, X + 320, 270 + 240 * u, sc, k, 7); dots(X + 395, 290, 100, n, P(c2), 10, 34, 13, k, c2, d=1.0); txt(ls, X + 380, 740, 60, INK, "semi", "c", p); txt("wrong: " + s, X + 380, 860, 88, k, "bold", "c", P(c2))
        for _ in on("g02", "g02:with light"): disc("scan-face", 960, 450, 190, P("g02"), "i"); ghost(560, 740, 800, 150, V("g02", "g02:look at"), 30); head("man or woman?", 960, 850, 130, INK, "c", "g02:look at")
    for _ in on("g04", "g05"): person("lm", 620, 400, 280, P("g04")); person("dw", 1300, 400, 280, P("g04")); head("Why?", 960, 750, 200, INK, "c", "g04"); guess("g04", 960, 890)
    for _ in on("g05", "g06"):
        ps = ["lm", "tom", "lm", "jonas", "lw", "lm", "tom", "dm", "jonas", "lm", "lm", "lw", "tom", "lm", "jonas", "lm", "dw", "tom", "jonas", "lm"]
        for i, k in enumerate(ps): X, Y = 215 + 165 * (i % 10), 320 + 210 * (i // 10); d = k in ("dw", "dm"); p = P(at("g05:mostly") + .05 * i); card(X - 72, Y - 88, 144, 176, "w", p, 12, hard=SOFT); G.c.saveLayerAlpha(None, int(255 * (1 if not d or G.t < at("g05:if you've") else 1))); person(k, X, Y, 118, p); G.c.restore()
        [ghost(143 + 165 * (i % 10), 232 + 210 * (i // 10), 144, 176, V("g05", at("g05:mostly") + .05 * i + .2), 12) for i in range(20)]
        loop(215 + 165 * 6, 530, 92, 110, P("g05:if you've"), RED, 8); txt("the pictures it learned from", 960, 750, 72, INK, "semi", "c", P("g05:mostly")); txt("hardly ever seen: bad at it", 960, 870, 84, RED, "semi", "c", P("g05:hardly ever"))
    for _ in on("g06"):
        p = P("g06"); cols_ = [("men", 870), ("women", 1390)]; [txt(s, X, 260, 72, INK, "semi", "c", p) for s, X in cols_]; [(txt(s, 560, 480 + 290 * j, 72, INK, "semi", "r", p)) for j, s in enumerate(("light skin", "dark skin"))]
        for i, (X, j, k, s) in enumerate(((870, 0, .06, "0.8%"), (1390, 0, .28, ""), (870, 1, .32, ""), (1390, 1, 1, "34.7%"))): q = P(f"g06+{.1 * i:.1f}"); card(X - 240, 320 + 290 * j, 480, 260, "w", q, 22, fillc=mix(WHITE, 0xFFF08A78, k), hard=RED if k == 1 else SOFT); txt(s, X, 490 + 290 * j, 110, INK if k < 1 else 0xFF7A1F12, "bold", "c", P("g06:so always") if s else 0)
        G.c.drawRoundRect(rect(1390 - 262, 300, 524, 592), 26, 26, stroke(INDIGO, 9, V("g06:only looked", "g06:or only"))); G.c.drawRoundRect(rect(870 - 262, 590, 1044, 300), 26, 26, stroke(INDIGO, 9, V("g06:or only", "g06:it would've"))); loop(1390, 742, 290, 160, P("g06:that's where"), RED, 10)
def s_fix():
    for _ in on("h01", "h03"):
        for _ in on("h01", "h02"): cv(560, 190, P("h01"), WOM, 800, 1, 1, size=54, gone=P("h01:women's")); txt("the first idea: take it out", 960, 870, 76, INK, "semi", "c", P("h01:take out"))
        for _ in on("h02"):
            x = lambda v: 230 + 1400 * v; bar(x(0), 400, 1400, 70, 1, "d", P("h02"), 20); v = lerp(.53, .77, P("h02:from a half", 1.1, io)); bar(x(0), 400, 1400 * v, 70, 1, "a", P("h02"), 20); head(f"{v:.2f}", x(v), 340, 130, AMBER, "c", "h02"); line(x(.8), 370, x(.8), 500, P("h02"), INK, 8); txt("0.8", x(.8) + 20, 560, 56, INK, "semi", a=P("h02")); txt("1", x(1), 560, 56, TEAL, "semi", "c", P("h02")); [(disc(n, X, 760, 74, P(c), "r"), txt(s, X + 100, 782, 66, INK, "semi", a=P(c))) for n, s, c, X in (("baby", "the year at home", "h02:there's still", 300), ("clock", "the part time", "h02:and the part", 1130))]
    for _ in on("h03", "h06"):
        for _ in on("h03", "h04"):
            for i, s in enumerate(("women's", "a year at home", "part time", "a college", "a hobby")): X = [330, 760, 1230, 1600, 960][i]; Y = [300, 430, 290, 440, 590][i]; p = V(at("h03") + .35 * i, "h03:or you go"); chip(s, X, Y, 60, "r", p); strike(s, X, Y + 20, 60, clamp(p * P(at("h03") + .35 * i + .35)) if p > .9 else 0, al="c")
            ic("waves", 960, 400, 200, P("h03:or you go"), TEAL); head("go to the source", 960, 670, 170, TEAL, "c", "h03:or you go"); txt("ask a better question", 960, 790, 76, INK, "semi", "c", P("h03:and ask"))
        for _ in on("h04"):
            c = P("h04"); card(190, 200, 1540, 230, "w", c, 28, hard=SOFT); txt("who did we hire?", 960, 345, 100, mix(INK, SOFT, P("h04:but")), "semi", "c", c); strike("who did we hire?", 960, 345, 100, P("h04:but"), al="c"); q = P("h05"); card(190, 490, 1540, 230, "y", P("h04:but"), 28, hard=GOLDD); txt("?", 960, 650, 140, INK, "bold", "c", P("h04:but") * (1 - q)); txt("who did the job well?", 960, 640, 110, INK, "bold", "c", q); guess("h04", 960, 830); [(disc(n, X, 850, 62, P(k), "t"), txt(s, X + 86, 870, 64, INK, "semi", a=P(k))) for n, s, k, X in (("graduation-cap", "the exam", "h05:the exam", 480), ("briefcase", "the years", "h05:and the years", 1080))]
    for _ in on("h06", "h07"):
        for i, (s, n, c, k) in enumerate((("men", 20, "h06:men", TEAL), ("women", 20, "h06:women", INDIGO))): X = 170 + 840 * i; p = P(f"h06+{.2 * i:.1f}"); card(X, 190, 760, 660, "w", p, 28, hard=k); txt(s, X + 50, 285, 76, INK, "semi", a=p); dots(X + 78, 380, 100, n, p, 10, 48, 17, k, c, d=.9); head("20%", X + 720, 310, 110, k, "r", c)
        q = P("h06:it's one"); chip("1 to 1", 960, 930, 76, "y", q)
    for _ in on("h07", "h08"):
        txt("really good people, turned away", 960, 240, 74, INK, "semi", "c", V("h07", "h07:so that isn't"))
        for j, (s, v, c, al) in enumerate((("before", (20, 48), "h07:before", SOFT), ("now", (24, 26), "h07:now", TEAL))):
            X0 = 250 + 800 * j; txt(s, X0 + 310, 940, 68, al, "semi", "c", P(c)); line(X0 - 30, 870, X0 + 650, 870, P(c), INK, 6)
            for i, (n, t) in enumerate((("men", "t"), ("women", "i"))): X = X0 + 60 + 300 * i; p = P(at(c) + .25 * i, .8); hh = 8.6 * v[i]; vbar(X, 868, 200, hh, p, "r" if j == 0 and i else t, 1); txt(f"{v[i]}%", X + 100, 868 - hh - 24, 76, INK, "bold", "c", P(at(c) + .25 * i + .4)); txt(n, X + 100, 850, 46, INK, "semi", "c", P(at(c) + .25 * i + .3))
        chip("not charity: good people, found", 960, 225, 64, "y", P("h07:so that isn't"))
    for _ in on("h08"): doc(330, 210, 500, 680, P("h08"), "a clean list", TEAL, 3, tsize=48); [mark(390, 330 + 66 * i, True, P(at("h08") + .15 * i), 20) for i in range(0)]; b = P("h08:then you have"); G.c.drawRoundRect(rect(330, 210, 500, 680), 14, 14, stroke(SOFT, 6, V("h08:you don't", "h08:then you have"), dash=(18, 14))); ic("hammer", 1290, 420, 260, b, AMBER); head("build one", 1290, 690, 150, INK, "c", "h08:then you have"); txt("often the real work", 1290, 800, 68, SOFT, "semi", "c", P("h08:and that's")); hand("rare! ", 1290, 500, 150, RED, "c", V("h08:you don't", "h08:then you have"))
def s_fair():
    T = (("Hill Town", 80, TEAL, 170), ("Lake Town", 60, INDIGO, 1010))
    for _ in on("i01", "i06"):
        line70 = V("i02:so seventy", "i03:it's fair") + P("i05:with seventy") * (G.t > at("i05")); own = V("i03:so eighty", "i05")
        for i, (s, n, k, X) in enumerate(T):
            c = "i01:eighty of" if i == 0 else "i01:it's sixty"; p = P("i01:a hundred people" if i == 0 else "i01:in the other"); card(X, 190, 740, 695, "w", p, 28, hard=k); ic("house", X + 84, 270, 76, p, k); txt(s, X + 150, 292, 66, INK, "semi", a=p); x0, y0, st = X + 92, 385, 51; lit = n * P(c, 1.1, io)
            for j in range(100):
                q = clamp(p * 2.2 - 1.2 * j / 100)
                if q > .01: G.c.drawCircle(x0 + st * (j % 10), y0 + st * (j // 10), 17, fill(k if j < lit else 0xFFF3B3A8 if G.t > at(c) + .9 else HAIR, q))
            g = P("i05:ten good" if i == 0 else "i05:and there ten"); yy = y0 + st * (7 if i == 0 else 6) - st * .5
            if g > 0: G.c.drawRoundRect(rect(x0 - 32, yy + 2, st * 10 + 8, st - 4), 18, 18, stroke(RED, 8, g))
            for v, a_ in ((70, line70), (n, own)):
                if a_ > .01: Y = y0 + st * v / 10 - st * .5; line(x0 - 50, Y, x0 + st * 10 + 20, Y, min(1, a_), INK, 9); txt(f"{v}", X + 720, Y + 8, 72, INK, "bold", "r", min(1, a_))
            txt(f"{n}", X + 690, 300, 96, k, "bold", "r", P(c)); txt("pay back", X + 690, 340, 34, SOFT, "semi", "r", 0)
            chip(("10 good ones: nothing", "10 can't pay it back")[i], X + 370, 955, 48, "r", g)
        txt("would pay a loan back", 960, 965, 50, SOFT, "semi", "c", V("i01:eighty of", "i02")); chip("the same number each", 960, 955, 56, "y", V("i02", "i03")); chip("everybody who'd pay it back", 960, 955, 56, "y", V("i03", "i04")); guess("i04", 960, 955)
    for _ in on("i06"): who("ines", "Ines", 400, 470, 300, "i06", "calm", .5); card(760, 230, 960, 640, "w", P("i06:somebody"), 26, hard=TEAL); txt("we chose:", 830, 350, 68, SOFT, "semi", a=P("i06:somebody")); txt("everybody who'd pay back", 830, 460, 64, INK, "semi", a=P("i06:has to decide")); txt("because", 830, 590, 68, SOFT, "semi", a=P("i06:and they should")); hand("nobody good should", 830, 700, 84, TEAL, a=P("i06:write down", 1.2)); hand("go home with nothing", 830, 800, 84, TEAL, a=P("i06:it shouldn't", 1.2)); ic("pen-line", 1620, 330, 110, P("i06:and they should"), TEAL)
def s_no():
    for _ in on("j01", "j02"): disc("bot", 560, 480, 210, P("j01"), "i"); bw, bh = speak("no.", 860, 250, "j01", "r", size=170); cross(860 + bw / 2, 250 + bh / 2, 150, P("j01:doesn't let"), 26); txt("not its job any more", 960, 880, 88, INK, "semi", "c", P("j01:doesn't let"))
    for _ in on("j02", "j03"):
        disc("bot", 320, 420, 110, P("j02"), "i"); speak("this one first", 180, 600, "j02:look at", "i", size=56); arrow(470, 420, 740, 420, P("j02:but a person"), TEAL, 10); who("ines", "decides", 920, 420, 250, "j02:but a person", "calm", .3, size=60); arrow(1100, 420, 1370, 420, P("j02:and anybody"), TEAL, 10); who("dm", None, 1550, 420, 230, "j02:and anybody", "sad" if G.t < at("j02:and gets") else "calm", -.5); speak("why?", 1700, 600, "j02:why", "w", "r", size=70); txt("a real answer", 1450, 870, 76, TEAL, "semi", "c", P("j02:and gets"))
    for _ in on("j03", "j04"):
        cx, cy, R = 560, 530, 270; p = P("j03", 1.4, io); pth = skia.Path(); pth.addArc(rect(cx - R, cy - R, 2 * R, 2 * R), -90, 356); trim(pth, p, TEAL, 14)
        for i, s in enumerate(("spring", "summer", "autumn", "winter")): u = math.pi / 2 * i - math.pi / 2; X, Y = cx + R * math.cos(u), cy + R * math.sin(u); disc("calculator", X, Y, 62, P(at("j03") + .3 * i), "t")
        txt("every", cx, cy - 10, 70, SOFT, "semi", "c", P("j03")); txt("3 months", cx, cy + 70, 80, INK, "bold", "c", P("j03:three months")); rows(1050, 350, [("j03:because the people", "users", "i", "the people change"), ("j03:and the program", "bot", "a", "the program changes"), ("j03:and what was fair", "scale", "r", "so “fair” changes")], 190, 66, 66)
    for _ in on("j04"): doc(300, 200, 560, 720, P("j04"), "AI Act", INDIGO, 2, tsize=50, top=120); ic("landmark", 750, 270, 90, P("j04"), INDIGO); txt("Europe", 1300, 360, 100, INK, "semi", "c", P("j04")); txt("choosing people for jobs", 1330, 500, 64, INK, "semi", "c", P("j04:programs that")); q = P("j04:count as"); 
    for _ in on("j04:count as"):
        with grp(1300, 720, r=-5, a=1): G.c.drawRoundRect(rect(980, 610, 640, 200), 20, 20, stroke(RED, 12, P("j04:high risk"))); txt("HIGH RISK", 1300, 755, 120, RED, "bold", "c", P("j04:high risk"))
def s_quiz(): quiz([("k02", 1, ["Group A: 50 of 100 get a flat. Group B: 30.", "What's the number, and what does it say?"], "k03", "30 ÷ 50 = 0.6", ["Under 0.8, so go and look."], True), ("k04", 2, ["“We've deleted the column for religion,", "so it's fair.” What do you ask?"], "k05", "Can you guess it from the rest?", ["A surname or a postcode is often enough."], True)])
def s_inter(): interview("How would you check a model for bias?", [("l02", [("I count per group, ", TEAL, "semi"), ("and divide smallest by biggest.", INK, "sans")]), ("l02:below zero", [("Below 0.8, I look for the reason. ", TEAL, "semi"), ("Combinations, too.", INK, "sans")]), ("l03", [("I make twins ", TEAL, "semi"), ("that differ in one thing.", INK, "sans")]), ("l03:and i ask", [("I ask where the labels come from: ", TEAL, "semi"), ("old mistakes.", INK, "sans")])], tail=("l04:about the chess", "+ chess"))
REF = (("Maria", "i", (("She is warm and caring,", "warm", "caring"), ("always kind to everybody,", "kind"), ("and a great team player.", "team player"))), ("Martin", "t", (("He is highly skilled,", "highly skilled"), ("leads under pressure,", "leads"), ("and knows his job.", "knows his job"))))
def s_try():
    for _ in on("m01", "m04"):
        for i, (n, t, ls) in enumerate(REF):
            X = 170 + 820 * i; c = "m01:for maria" if i == 0 else "m01:and for martin"; p = P("m01"); card(X, 200, 760, 600, "w", p, 24, hard=TONES[t][0]); txt(f"{n}, nurse", X + 60, 310, 74, TONES[t][0], "semi", a=P(c)); grey(X + 60, 420, 600, 3, p * (1 - P("m02")), 110, 30, seed=i)
            for j, l in enumerate(ls):
                for w in l[1:]: b = tw(l[0][:l[0].index(w)], 54, "semi"); marker(X + 60 + b - 6, 450 + 120 * j - 46, tw(w, 54, "semi") + 12, 64, P(at("m02:mark every" if i == 0 else "m02:and every") + .25 * j), 0xFFFFE08A if i == 0 else 0xFFB9E6DC)
                txt(l[0], X + 60, 450 + 120 * j, 54, INK, "sans", a=P(at("m02") + .12 * j))
        chip("character", 550, 868, 48, "y", P("m02:about character")); chip("skill", 1370, 868, 48, "t", P("m02:about skill")); txt("it might look like this", 960, 975, 42, SOFT, "semi", "c", V("m02", "m03")); txt("checked, not just believed", 960, 965, 46, TEAL, "semi", "c", P("m03:you've checked"))
    for _ in on("m04"):
        s = 92; x0, y0 = 220, 200; p = P("m04", .8); r = np.random.default_rng(3)
        for j in range(8):
            for i in range(8): G.c.drawRect(rect(x0 + s * i, y0 + s * j, s + .5, s + .5), fill(0xFFF4EBDD if (i + j) % 2 == 0 else 0xFF2F7F77, clamp(p * 2.5 - .1 * (i + j))))
        u = P("m04:she plays", .9, io)
        for n, i, j, w in (("chess-knight", 1, 5, 1), ("chess-knight", 5, 2, 0), ("crown", 3, 0, 0), ("crown", 6, 7, 1), ("chess-queen", lerp(3, 5, u), lerp(7, 4, u), 1)): X, Y = x0 + s * (i + .5), y0 + s * (j + .5); G.c.drawCircle(X, Y + 4, 38, fill(INK, p * .35)); G.c.drawCircle(X, Y, 38, fill(WHITE if w else INK, p)); G.c.drawCircle(X, Y, 38, stroke(RED if n == "chess-queen" else INK, 4, p)); ic(n, X, Y, 48, p, (RED if n == "chess-queen" else INK) if w else WHITE)
        head("invited", 1390, 460, 200, TEAL, "c", "m04:she's been"); txt("captain of the women's", 1390, 600, 62, INK, "semi", "c", P("m04")); txt("chess club", 1390, 680, 62, INK, "semi", "c", P("m04")); mark(1390, 250, True, P("m04:she's been"), 64)
SCENES = [("a01", s_open, "r"), ("b01", s_pile, "r"), ("c01", s_game, "d"), ("d01", s_points, "r"), ("e01", s_count, "r"), ("f01", s_twins, "d"), ("g01", s_faces, "r"), ("h01", s_fix, "r"), ("i01", s_fair, "d"), ("j01", s_no, "r"), ("k01", s_quiz, "r"), ("l01", s_inter, "d"), ("m01", s_try, "r")]
