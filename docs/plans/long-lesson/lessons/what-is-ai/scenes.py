"""What AI really is: the drawings."""
import json, math, os
import numpy as np, skia
from kit import *
from common import quiz, interview
import importlib.util as _u, timeline as TL
_s = _u.spec_from_file_location("nums", os.path.join(TL.DIR, "numbers.py")); N = _u.module_from_spec(_s); _s.loader.exec_module(N)
TITLE = ["What AI, machine learning", "and a language model are"]; SUB = "four circles, built by hand"; SIGNS = ["inbox", "scan-face", "shield-check", "message-square-text"]; NEXT = "Use a chat assistant"
CHAPTERS = dict(a="five things before lunch", b="rules for an inbox", c="learning from examples", d="rules or learning?", e="how a phone sees a face", f="how a model writes", g="likely is not true", h="from guessing to helping", i="back to Asha's morning", j="your turn", k="in an interview", l="try it")
NAMES = ["the inbox", "the phone", "the bank", "the assistant", "the spreadsheet"]

def mini(i, cx, cy, z=1.0, t0=0.0, a=1.0, label=True, dim=0.0):
    """Asha's five things, each with its own small life. 300 x 380 at z = 1."""
    if a <= 0: return
    t = G.t - t0; c = G.c
    with grp(cx, cy, z=z):
        card(cx - 150, cy - 190, 300, 380, "w", a, 22, hard=DEEP); T_ = P(t0 + .25)
        if i == 0:
            u = (t % 3.4) / 3.4; p = io(u * 2.2 - .5); x, y = cx - 6 + 0 * p, cy - 100 + 128 * p; ic("trash-2", cx, cy + 62, 96, T_, SOFT)
            with grp(x, y, r=lerp(-6, 26, p), z=lerp(1, .5, p), a=(1 - io(u * 5 - 3)) * a): card(x - 68, y - 44, 136, 88, "r", 1, 10, soft=False, spring=False); ic("mail", x, y, 62, 1, RED)
        if i == 1:
            G.c.drawRoundRect(rect(cx - 66, cy - 160, 132, 236), 24, 24, stroke(INK, 5, a)); u = (t % 3.0) / 3.0; person("asha", cx, cy - 46, 104, T_, ring=False); ok = u > .62
            if not ok: y = cy - 106 + 120 * (.5 - .5 * math.cos(u / .62 * 2 * math.pi)); line(cx - 58, y, cx + 58, y, 1, TEAL, 5, fade=a)
            ic("lock-open" if ok else "lock", cx, cy + 44, 34, 1, TEAL if ok else SOFT)
        if i == 2:
            u = (t % 3.2) / 3.2; x = cx - 88 + 78 * io(u * 2.4); ic("shield", cx + 58, cy - 48, 128, T_, TEAL)
            with grp(a=(1 - io(u * 6 - 4.6)) * a): chip("$550", x - 8, cy - 48, 32, "a", 1); 
            cross(cx + 58, cy - 48, 24, out3((u - .42) * 5) * (u > .42), 8)
        if i == 3:
            ic("message-square", cx - 78, cy - 124, 58, T_, INDIGO); u = t % 5.0
            for k, w in enumerate((186, 210, 160, 200, 110)): bar(cx - 105, cy - 78 + 32 * k, w, 14, clamp(u * 1.8 - k), "i", a, 7, edge=False)
        if i == 4:
            for r in range(5):
                for k in range(3): G.c.drawRect(rect(cx - 108 + 72 * k, cy - 160 + 46 * r, 72, 46), stroke(HAIR if r < 4 else INK, 3, a))
            vals = [6, 4, 9, 5]; m = int(clamp(t % 4.2 / .6, 0, 4))
            for r in range(4): txt(str(vals[r]), cx + 72, cy - 126 + 46 * r, 32, INK if r < m else SOFT, "semi", "c", a * T_)
            txt(str(sum(vals[:m])), cx + 72, cy + 58, 34, TEAL, "bold", "c", a * T_)
        if label: txt(NAMES[i], cx, cy + 152, 34, INK, "semi", "c", a * T_)
        if dim: G.c.drawRoundRect(rect(cx - 156, cy - 196, 318, 398), 24, 24, fill(PAPER, dim * .78))

CX = [284 + 338 * i for i in range(5)]
def s_morning():
    person("asha", 222, 268, 184, P("a01"), "glad", .4); head("Asha", 344, 262, 92, cue="a01"); txt("runs HR for 200 people", 346, 322, 42, SOFT, a=P("a01:a company"))
    clockt = P("a01:before lunch"); ic("clock", 1700, 262, 92, clockt, DEEP); txt("before lunch", 1630, 276, 42, SOFT, "sans", "r", clockt)
    build = P("a09:three of these", .7, io); cue = ["a02", "a03", "a04", "a05", "a06"]; sweep = V("a07", "a09")
    for i, x in enumerate(CX): ghost(x - 150, 450, 300, 380, P(at("a01:company") + .12 * i) * (1 - P(at(cue[i]) + .25, .3)), 22)
    for i, x in enumerate(CX): v = V(at("a01:company") + .35 + .22 * i, cue[i]); hp = pulse(at("a01:five smart") + .13 * i, .7); num("?", x, 640 - 34 * hp, "tiyad"[i], v, 130, 130, 88, r=65)
    for i, x in enumerate(CX):
        q = pulse(at("a08") + .22 * i, .8) + pulse(at("a08<") + .5 + .3 * i, .9); keep = i in (0, 1, 3); w = wob(i, 5); a = back((G.t - at(cue[i])) / .6)
        if G.t < at(cue[i]): continue
        mini(i, x + w[0], 640 + w[1] - 26 * q - (34 * build if keep else -14 * build), 1 + .05 * q, at(cue[i]), clamp(a), dim=0 if keep else build)
        if keep: chip("we'll build this", x, 905, 32, "t", P(at("a09:three of these") + .15 * i))
    r = P("a07:one of these five", .6) * (1 - P("a08<", .4)); a2 = P("a07:one of them is", .6) * (1 - P("a08<", .4))
    if r > 0: chip("one isn't AI at all", 520, 930, 46, "w", r, hard=DEEP)
    if a2 > 0: chip("one is about to make something up", 1240, 930, 46, "r", a2, hard=0xFFE3A79C)
    guess("a08", 960, 930, "which one is which?")

JP, RP = [(130, 372 + 122 * i) for i in range(4)], [(970, 372 + 122 * i) for i in range(4)]
def slip(m, x, y, a, junk, hot=None, ha=0.0, w=820, size=40, fade=1.0):
    if a <= 0: return
    with grp(a=fade):
        card(x, y, w, 96, "w", a, 14, soft=False, hard=0xFFF0CFC8 if junk else 0xFFBFE0D9); ic("mail", x + 56, y + 48, 50, a, RED if junk else TEAL); X = x + 104
        for wd in m.split():
            ww = tw(wd, size, "semi")
            if hot and wd == hot: marker(X, y + 26, ww, 46, ha)
            txt(wd, X, y + 62, size, INK, "semi", a=a, rise=0); X += ww + size * .28
def s_rules():
    r = P("b02:write a rule", .6); card(130, 176, 1100, 128, "n", r, 18); typed('IF mail says "free"  →  throw it out', 176, 254, 44, NTEXT, "mono", "b02:if the mail", 22) if r > 0 else None
    txt("How would you catch a fake one?", 130, 260, 66, INK, "head", a=V("b01:how would", "b02:write a rule")); person("asha", 1690, 245, 150, P("b01"), "sad" if G.t > at("b05") else "calm", -.4)
    run = at("b04:run the rule"); sc = clamp((G.t - run) / 1.5); tj, tr = V("b03:four are junk", None), P("b03:four are real")
    txt("junk", 130, 350, 34, RED, "semi", a=tj * (1 - P("b04-0.4", .4) * 0)); txt("real", 970, 350, 34, TEAL, "semi", a=tr)
    for i in range(8):
        x, y = (JP + RP)[i]; e = P(at("b01") + .1 * i) * (1 - P("b03:eight mails", .3)); w = wob(i, 6); ghost(x, y, 820, 96, e, 14); ic("mail", x + 56 + w[0], y + 48 + w[1], 50, e, SOFT)
    for i in range(4):
        for m, (x, y), c, junk in ((N.JUNK[i], JP[i], "b03:eight mails", True), (N.REAL[i], RP[i], "b03:eight mails", False)):
            hit = "free" in m.split(); a = P(at(c) + .1 * i + (0 if junk else .25)); go = (P("b04:two of the four", .8, io) if junk else P("b05:look what else", .8, io)) if hit else 0
            back_ = P("b05:a real person", .8, io) if (hit and not junk) else 0; g = go * (1 - back_)
            with grp(x + 410, y + 48, dy=34 * g, r=(2.5 if junk else -2.5) * g, z=1 - .22 * g): slip(m, x, y, a, junk, "free", V(run + .3 + .28 * i, None, .3), fade=1 - .74 * g)
            if hit: cross(x + 410, y + 48, 30, go * (1 - back_), 10)
            miss = P("b04:walk straight in") if (junk and not hit) else 0
            if miss: mark(x + 772, y + 48, False, miss, 28); arrow(x + 822, y + 48, x + 836 + 0, y + 48, 0)
    if 0 < sc < 1: y = 366 + 500 * sc; G.c.drawRect(rect(120, y, 1680, 8), fill(TEAL, .8)); G.c.drawRect(rect(120, y - 60, 1680, 60), fill(TEAL, .07))
    loop(1380, 420, 440, 74, P("b05:feel free", .8), RED, 6, 1); hand("a real person, waiting", 1380, 935, 62, RED, "c", P("b05:a real person", .9)); arrow(1380, 878, 1380, 500, P("b05:a real person", .7) * 0, RED)
    hand("they never say free", 540, 935, 62, RED, "c", P("b04:because they never", .9))
def s_more_rules():
    R_ = ['IF "free"', 'IF "free" AND "offer"', 'IF "prize" OR "cl4im"', 'IF NOT "call me"', 'IF "fr€e"', 'IF "0ffer" AND "today"', 'IF ...']
    out = P("b07", .6, io)
    with grp(960, 560, dx=-760 * out, z=1 - .25 * out, a=1 - out):
        for i, s in enumerate(R_):
            t0 = at("b06:a second rule") + (0 if i == 1 else -.6 if i == 0 else [0, 0, 1.15, 1.7, 2.6, 3.2, 3.8][i]); a = P(t0, .4); y = 200 + 104 * i
            card(560, y, 800, 86, "n", a, 14, soft=False); txt(s, 610, y + 56, 40, NTEXT, "mono", a=a)
            if i in (1, 3, 5): cross(1290, y + 43, 20, P(t0 + 1.1, .4), 7)
        ic("refresh-cw", 1530, 520, 170, P("b06:start again"), RED) if G.t < at("b07") + .5 else None; hand("start again", 1530, 690, 66, RED, "c", P("b06:start again", .7))
    if out > 0:
        person("asha", 420, 470, 330, P("b07", .7), "calm", .5); chip("junk!", 420, 720, 54, "r", P("b07:which mail is junk"), hard=0xFFE3A79C); hand("one second", 420, 850, 64, DEEP, "c", P("b07:one second", .7))
        txt("the answers", 1010, 400, 72, INK, "head", a=P("b07:the answers")); mark(1510, 376, True, P("b07:the answers", .5), 44); txt("the rule", 1010, 540, 72, INK, "head", a=P("b07:not the rule")); mark(1510, 516, False, P("b07:not the rule", .5), 44)
        hand("so what do you do?", 1010, 700, 84, RED, a=P("b07:so what", .9)); guess("b07", 1500, 900, "any idea?")

def s_flip():
    sw = P("c01:show the answers", 1.0, io); y1, y2 = 340, 660
    txt("the old way", 395, y1 - 88, 40, SOFT, a=P("c01")); txt("turned around", 395, y2 - 88, 40, TEAL, "semi", a=P("c01:turn the whole"))
    for (s, tone, x, d) in (("a rule", "n", 560, 0), ("a mail", "w", 960, .12), ("the answer", "y", 1560, .3)): chip(s, x, y1, 58, tone, P(at("c01") + .1 + d), w=330)
    txt("+", 760, y1 + 20, 60, SOFT, "bold", "c", P("c01")); arrow(1150, y1, 1370, y1, P(at("c01") + .4), DEEP, 7)
    a = P("c01:turn the whole"); ax = lerp(1560, 960, sw); rx = lerp(560, 1560, sw); hop = math.sin(math.pi * sw)
    chip("mails", 560 if sw > .5 else lerp(960, 560, sw * 2), y2, 58, "w", a, w=330); chip("the answers", ax, y2 - 120 * hop, 58, "y", a, w=380); chip("a rule", rx, y2 + 120 * hop, 58, "n", a, w=330)
    txt("+", 747, y2 + 20, 60, SOFT, "bold", "c", P(at("c01:show the answers") + .8)); arrow(1155, y2, 1370, y2, P(at("c01:let the computer")), DEEP, 7)
    ic("cog", 1262, y2 - 84, 84, P("c01:let the computer"), TEAL); hand("the computer finds it", 1560, y2 + 150, 60, TEAL, "c", P("c01:find the rule", .8)); spark(1560, y2, "c01:find the rule", 190)
WL = [("urgent", 2, 0, "c02"), ("free", 2, 1, "c03"), ("call", 0, 2, "c04"), ("claim", 2, 0, None), ("now", 2, 0, None), ("job", 2, 1, None), ("offer", 2, 1, None), ("feel", 0, 1, None), ("about", 0, 1, None), ("to", 0, 2, None)]
def sg(v): return ("+" if v > 0 else "−" if v < 0 else "") + str(abs(v))
def s_count():
    cur = 0 if G.t < at("c03") else 1 if G.t < at("c04") else 2; w = WL[cur][0]; many = P("c06", .8, io); c0 = ["c02:the word urgent", "c03", "c04:call"][cur]
    with grp(dx=-900 * many, a=1 - many):
        for i, m in enumerate(N.JUNK): slip(m, 130, 180 + 98 * i, P(at("c02") + .06 * i), True, w, P(at(c0) + .35 + .1 * i, .3), 700, 36)
        for i, m in enumerate(N.REAL): slip(m, 130, 600 + 98 * i, P(at("c02") + .2 + .06 * i), False, w, P(at(c0) + .7 + .1 * i, .3), 700, 36)
        j, r = WL[cur][1:3]; cj = ["c02:have it", "c03:two junk", "c04:no junk"][cur]; cr = ["c02:real ones", "c03:one real", "c04:two real"][cur]; ce = ["c02:is two", "c03:plus one", "c05"][cur]
        chip(w, 1180, 280, 72, "y", P(c0, .5), hard=GOLD)
        txt("junk", 1050, 440, 40, RED, "semi", "c", P(cj)); num(str(j), 1050, 520, "r", P(cj), 130, 110, 64); txt("−", 1190, 542, 64, INK, "bold", "c", P(cr)); txt("real", 1330, 440, 40, TEAL, "semi", "c", P(cr)); num(str(r), 1330, 520, "t", P(cr), 130, 110, 64)
        txt("=", 1470, 542, 64, INK, "bold", "c", P(cr)); 
        if cur == 2: txt("?", 1610, 552, 96, RED, "bold", "c", V("c04:what does", "c05", .3))
        num(sg(j - r), 1610, 520, "y", P(ce, .5), 150, 120, 72); spark(1610, 520, ce, 110)
        for k in range(3):
            q = P(["c02:urgent gets", "c03:plus one", "c05"][k], .6); num_y = 700
            if q > 0: chip(f"{WL[k][0]}  {sg(WL[k][1] - WL[k][2])}", 1060 + 270 * k, 790, 44, "w", q, w=240)
        guess("c04", 1500, 930)
    if many > 0:
        txt("the little table", 960, 238, 72, INK, "head", "c", P("c06", .6))
        for i, (wd, j, r, _) in enumerate(WL):
            v = j - r; x, y = 330 + 316 * (i % 5), 420 + 190 * (i // 5); a = P(at("c06") + .3 + .13 * i); f = 1
            card(x - 140, y - 74, 280, 148, "w", a, 16, soft=False, hard=0xFFF0CFC8 if v > 0 else 0xFFBFE0D9); txt(wd, x - 112, y + 16, 46, INK, "semi", a=a); txt(sg(v), x + 112, y + 18, 54, RED if v > 0 else TEAL, "bold", "r", a)
        hand("nobody wrote a rule", 560, 880, 76, DEEP, "c", P("c06:nobody wrote", .9)); hand("it came out of the examples", 1330, 880, 76, TEAL, "c", P("c06:came out", .9))
def meter(x, y, v, a):
    """A needle between inbox and junk."""
    if a <= 0: return
    R_ = 210; A = skia.Path(); A.addArc(rect(x - R_, y - R_, 2 * R_, 2 * R_), 180, 90); G.c.drawPath(A, stroke(0xFF9FD0C6, 34, a)); B = skia.Path(); B.addArc(rect(x - R_, y - R_, 2 * R_, 2 * R_), 270, 90); G.c.drawPath(B, stroke(0xFFF0A99C, 34, a))
    an = math.pi * (1 - clamp((v + 8) / 16)); G.c.drawLine(x, y, x + 168 * math.cos(an), y - 168 * math.sin(an), stroke(INK, 11, a)); G.c.drawCircle(x, y, 20, fill(INK, a)); txt("inbox", x - R_, y + 60, 40, TEAL, "semi", "c", a); txt("junk", x + R_, y + 60, 40, RED, "semi", "c", a)
def s_new_mail():
    A = [("free", 1), ("job", 1), ("offer", 1), ("claim", 2), ("now", 2)]; B = [("feel", -1), ("free", 1), ("to", -2), ("call", -2), ("about", -1), ("the", -1), ("job", 1)]
    ta = [at("c07:one two three")] + [at("c07:" + s) for s in ("two three five", "three five seven", "five seven", "seven seven")]
    sec = P("c08", .7, io); tot = 0
    with grp(dx=-2600 * sec):
        txt("a new mail", 130, 240, 60, INK, "head", a=P("c07")); [soon(165 + 330 * i, 321, 270, 118, at("c07") + .5 + .12 * i, at("c07:free job") + .28 * i + .15, 14) for i in range(5)]; soon(440, 640, 400, 250, "c07+1.1", ta[0], 120)
        for i, (w, v) in enumerate(A): x = 300 + 330 * i; chip(w, x, 380, 62, "w", P(at("c07:free job") + .28 * i), w=270); num(sg(v), x, 540, "r" if v > 0 else "t", P(ta[i], .4), 130, 104, 60); trim(curve(x, 442, x, 484), P(ta[i], .3), SOFT, 4)
        run = 0
        for i, (w, v) in enumerate(A):
            if G.t > ta[i]: run += v
        if G.t > ta[0]: txt(str(run), 1270, 850, 210, RED, "head", "c", 1); txt("total", 1270, 935, 40, SOFT, "sans", "c", P(ta[0]))
        meter(640, 880, K(0.0, *[(ta[i], float(s), .5) for i, s in enumerate((1, 2, 3, 5, 7))]), P(ta[0])); chip("junk", 1590, 800, 72, "r", P("c07:it's junk", .5), hard=0xFFE3A79C); spark(1590, 800, "c07:it's junk", 150)
    if sec > 0:
        with grp(dx=2600 * (1 - sec)):
            txt("and the one the rule got wrong", 130, 240, 60, INK, "head", a=1); tb = [at("c08:feel free") + .2 * i for i in range(7)]; tv = [at("c08:minus five") - .5, at("c08:free pulls"), at("c08:and to"), at("c08:but call"), at("c08:pull it down") + .1, at("c08:pull it down") + .35, at("c08:minus five") - .25]; X = 130; run = 0; soon(130, 325, 1500, 110, "c08+0.2", at("c08:feel free") + .1, 14); soon(440, 640, 400, 250, "c08+0.5", "c08:free pulls", 120)
            for i, (w, v) in enumerate(B):
                ww = max(tw(w, 54, "semi") + 70, 150); x = X + ww / 2; chip(w, x, 380, 54, "w", P(tb[i]), w=ww); num(sg(v), x, 530, "r" if v > 0 else "t", P(tv[i], .4), 116, 96, 54); X += ww + 34; run += v if G.t > tv[i] else 0
            m = K(0.0, (tv[1], 1.0, .5), (tv[3], -2.0, .5), (tv[4], -5.0, .7)); meter(640, 880, m, P("c08:free pulls")); txt("−5", 1270, 850, 210, TEAL, "head", "c", P("c08:minus five")); chip("inbox", 1590, 800, 72, "t", P("c08:stays in", .5)); spark(1590, 800, "c08:stays in", 150, TEAL)
def s_model():
    pa, pb = curve(520, 470, 770, 470), curve(1150, 470, 1400, 470); f = 1
    for i in range(4): card(200 + 14 * i, 330 + 18 * i - 6 * math.sin(G.t + i), 270, 180, "w", P(at("c09:examples") + .1 * i), 14, hard=None); 
    ic("mail", 392, 474, 90, P("c09:examples"), INDIGO); mark(480, 566, True, P("c09:answers"), 32); txt("examples with answers", 350, 650, 42, INK, "semi", "c", P("c09:with the answers"))
    soon(180, 330, 370, 270, "c09+0.3", "c09:examples+0.2"); soon(830, 340, 260, 260, "c09+0.5", "c09:finds the pattern+0.1", 130); soon(1420, 300, 290, 340, "c09+0.7", "c09:out comes+0.1")
    flow(pa, P("c09:finds the pattern"), TEAL); disc("cog", 960, 470, 130, P("c09:finds the pattern"), "t"); txt("finds the pattern", 960, 650, 42, INK, "semi", "c", P("c09:finds the pattern"))
    flow(pb, P("c09:out comes"), TEAL); o = P("c09:out comes"); card(1420, 300, 290, 340, "n", o, 18)
    for i, (w, v) in enumerate((("urgent", 2), ("free", 1), ("call", -2), ("claim", 2), ("to", -2))): txt(w, 1452, 368 + 54 * i, 34, NTEXT, "mono", a=P(at("c09:out comes") + .15 * i)); txt(sg(v), 1680, 368 + 54 * i, 34, MARK, "monob", "r", P(at("c09:out comes") + .15 * i))
    head("a model", 1565, 730, 72, DEEP, "c", "c09:called a model"); head("machine learning", 130, 230, 88, INK, cue="c09:that's machine")
    many = P("c10:millions", 1.2); 
    if many > 0:
        r = np.random.default_rng(3)
        for i in range(int(90 * many)): x, y = 150 + r.random() * 420, 735 + r.random() * 90; G.c.drawRoundRect(rect(x, y, 30, 20), 3, 3, fill(WHITE)); G.c.drawRoundRect(rect(x, y, 30, 20), 3, 3, stroke(INDIGO, 2))
        txt("millions of mails", 610, 800, 42, SOFT, a=many)
    n = P("c11:a new kind", .6); chip("cr0wn-drop", 870, 905, 48, "a", n); arrow(1050, 905, 1190, 905, P("c11:scores zero"), INK, 6); num("0", 1270, 905, "d", P("c11:scores zero"), 110, 92, 54); ic("refresh-cw", 1420, 905, 80, P("c11:trained again"), TEAL); txt("train again", 1620, 920, 40, TEAL, "semi", a=P("c11:trained again")) if 0 else None
    hand("again and again", 1485, 922, 52, TEAL, "l", P("c11:again and again", .7))

def s_sheet():
    out = P("d03", .7, io)
    with grp(dx=-2600 * out):
        rows = [("Ravi", 6, 20), ("Meera", 4, 20), ("Tom", 9, 20)]; head("overtime", 130, 240, 80, cue="d01:look at"); X = [330, 640, 950, 1300]
        for j, h in enumerate(("", "hours", "rate", "pay")): txt(h, X[j] + 110, 330, 38, SOFT, "semi", "c", P("d02"))
        for i, (n, h, r) in enumerate(rows):
            y = 360 + 110 * i; a = P(at("d02") + .15 * i)
            for j, (v, c) in enumerate(((n, 0), (str(h), .1), (f"$ {r}", .4), (f"$ {h * r}", 1.0))): card(X[j], y, 280 if j != 3 else 300, 94, "w" if j < 3 else "y", P(at("d02:hours") + .12 * i + c) if j else a, 8, soft=False, spring=False); txt(v, X[j] + 140, y + 62, 46, INK, "semi", "c", P(at("d02:hours") + .12 * i + c + .1) if j else a)
        [[ghost(X[j], 360 + 110 * i, 280 if j != 3 else 300, 94, P(at("d01:look at") + .05 * (i + j)) * (1 - P(at("d02:hours") + .5, .3)), 8) for j in range(4)] for i in range(3)]; txt("$ 380", 1450, 770, 72, INK, "bold", "c", P("d02:added up", .5)); line(1300, 704, 1600, 704, P("d02:added up"), INK, 5); hand("one line, and right every time", 760, 860, 72, TEAL, "c", P("d02:one line", .9)); mark(1690, 746, True, P("d02:every time"), 42)
        chip("no training needed", 640, 960, 44, "d", P("d02:nobody should"))
    if out > 0:
        with grp(dx=2600 * (1 - out)):
            for x, tone, h, i, c, ls, cs in ((130, "n", "write rules", "scroll-text", "d03:if you can write", ("fits on one page", "hardly ever changes"), ("d03:one page", "d03:hardly ever")), (985, "t", "let it learn", "brain", "d03:if people just", ("you know it when you see it", "lots of old examples"), ("d03:know it when", "d03:lots of old"))):
                a = P(c, .6); card(x, 220, 805, 620, "w", a, 26, hard=DEEP if tone == "t" else INK); disc(i, x + 110, 335, 62, a, "t" if tone == "t" else "d"); head(h, x + 210, 362, 82, TEAL if tone == "t" else INK, cue=at("d03:write rules") - .1 if tone == "n" else "d03:let it learn")
                for k, (l, cc) in enumerate(zip(ls, cs)): tick(x + 90, 500 + 110 * k, 20, P(cc), TEAL, 8); txt(l, x + 140, 516 + 110 * k, 46, INK, "semi", a=P(cc))
            txt("tax, leave days, overtime", 270, 770, 40, SOFT, a=P("d03:write rules")); txt("faces, junk mail, fraud", 1125, 770, 40, SOFT, a=P("d03:let it learn"))
CIRC = [(960, 560, 430, "AI", DEEP, 0xFFEFF7F5), (960, 610, 335, "machine learning", TEAL, TEALF), (960, 660, 240, "deep learning", AMBER, AMBERF), (960, 716, 142, "language model", INDIGO, INDIGOF)]
def circles(ps, lab=True, z=1.0, cx=960, cy=560):
    with grp(960, 560, dx=cx - 960, dy=cy - 560, z=z):
        for (x, y, r, n, st, fl), p in zip(CIRC, ps):
            if p <= 0: continue
            rr = r * back(p); G.c.drawCircle(x, y, rr, fill(fl, min(1, p * 1.5))); G.c.drawCircle(x, y, rr, stroke(st, 5)); 
            if lab: sz = 60 if r > 400 else 44 if r > 300 else 40 if r > 200 else 30; txt(n, x, y - r + (74 if r > 200 else 58 if 0 else 118 if r < 200 else 74), sz, st, "head" if r > 200 else "semi", "c", clamp(p * 2 - 1), 8)
def s_circle1():
    soon(530, 130, 860, 860, "d04", "d04:draw the first+0.1", 430); hand("the first circle", 960, 590, 110, DEEP, "c", V("d04", "d04:a i is", .9))
    circles([P("d04:draw the first", .9), P("d06", .9)]); 
    for i, s in enumerate(("a job we thought", "needed a person's", "judgement")): txt(s, 1420, 380 + 58 * i, 44, INK if i == 2 else SOFT, "semi" if i == 2 else "sans", a=P(at("d04:any software") + .35 * i))
    a = P("d05:a chess program"); chip("chess, 1990s", 960, 246 + 0, 36, "w", 0); disc("crown", 700, 420, 52, a, "d"); txt("a chess program", 130, 380, 46, INK, "semi", a=a); txt("rules people wrote", 130, 440, 42, SOFT, a=P("d05:followed rules")); txt("learnt nothing", 130, 496, 42, SOFT, a=P("d05:learnt nothing")); hand("still AI", 130, 570, 64, TEAL, a=P("d05:still", .6)); arrow(430, 400, 635, 415, a, SOFT, 4, -.1)
    disc("mail", 860, 720, 56, P("d06:inside it"), "w"); txt("finds the pattern", 1420, 650, 44, SOFT, a=P("d06:finds the pattern")); txt("from examples", 1420, 706, 44, TEAL, "semi", a=P("d06:by itself")); arrow(1405, 640, 1305, 640, P("d06:finds the pattern"), TEAL, 4)

_f = None
def face():
    """Asha's picture as a 36 x 36 grid of real brightness numbers, and what one small edge worker makes of it."""
    global _f
    if _f is None:
        n = 36; S_ = 8; s = skia.Surface(n * S_, n * S_); c = s.getCanvas(); c.clear(0xFF16262A); keep = (G.c, G.t); G.c, G.t = c, 40.0; person("asha", n * S_ / 2, n * S_ / 2 + 8, n * S_ * 1.3, 1, "glad", ring=False, bg=0xFF22363A); G.c, G.t = keep
        a = s.toarray(colorType=skia.kRGBA_8888_ColorType)[:, :, :3].astype(float) @ np.array([.3, .59, .11]); g = a.reshape(n, S_, n, S_).mean((1, 3)) / 255; g = np.clip((g - g.min()) / (g.max() - g.min()), 0, 1); e = np.zeros_like(g); e[1:-1, 1:-1] = sum(g[i:n - 2 + i, 2:] - g[i:n - 2 + i, :-2] for i in range(3)); _f = (g, np.abs(e) / np.abs(e).max())
    return _f
def pix(M, x, y, s, a=1.0, upto=1.0, col0=0xFF0C1C1F, col1=0xFFF6FAF8):
    n = len(M); q = s / n
    for r in range(n):
        for k in range(n):
            if (r * n + k) / (n * n) <= upto: p_ = fill(mix(col0, col1, float(M[r, k])), a); p_.setAntiAlias(False); G.c.drawRect(rect(x + k * q, y + r * q, q + 1, q + 1), p_)
def s_pixels():
    g, e = face(); z = P("e03:zoom in", 1.1, io); sx, sy, S_ = 1010, 210, 720; q = S_ / 36
    person("asha", 470, 520, 520, P("e01") * (1 - .0), "glad", .3); sc = (G.t - at("e01:looks at")) / 1.6
    if 0 < sc < 1.6: y = 300 + 440 * (.5 - .5 * math.cos(sc * math.pi * 1.25)); line(250, y, 690, y, 1, TEAL, 7)
    if z < 1:
        b = V("e01:in a mail", "e02:a photo"); card(1030, 250, 680, 250, "w", b, 22, hard=TEAL); ic("mail", 1120, 375, 90, b, TEAL)          # a mail has words to count, a face has none
        for i, (w_, v_) in enumerate((("free", "+1"), ("call", "-2"))): a_ = V(at("e01:count words") + .22 * i, "e02:a photo"); y_ = 340 + 90 * i; txt(w_, 1230, y_ + 16, 48, INK, "semi", a=a_); num(v_, 1560, y_, "r" if i == 0 else "t", a_, 110, 66, 40)
        txt("and in a face?", 1370, 690, 76, INK, "head", "c", V("e01:what do you", "e02:a photo")); pg = clamp((G.t - at("e02:grid of numbers")) / 1.2)
        with grp(a=1 - z):
            if pg > 0: pix(g, sx, sy, S_, 1, pg); G.c.drawRect(rect(sx, sy, S_, S_), stroke(INK, 5, P("e02:a photo")))
            hot = P("e03", .5); fx, fy = 11, 15; G.c.drawRect(rect(sx + fx * q - 3, sy + fy * q - 3, 3 * q + 6, 3 * q + 6), stroke(RED, 7, hot))
            chip("dark = low", 1150, 975, 36, "n", P("e02:dark is"), f="semi"); chip("bright = high", 1470, 975, 36, "w", P("e02:bright is"), f="semi")
    if z > 0:
        with grp(1370, 540, z=lerp(.12, 1, z), a=z):
            M = [[1, 5, 9]] * 3
            for r in range(3):
                for k in range(3): v = M[r][k]; x, y = 1050 + 214 * k, 220 + 214 * r; c0 = mix(0xFF23383C, 0xFFF2F6F4, (v - 1) / 8); G.c.drawRect(rect(x, y, 214, 214), fill(c0)); G.c.drawRect(rect(x, y, 214, 214), stroke(INK, 4)); txt(str(v), x + 107, y + 142, 100, WHITE if v < 5 else INK, "bold", "c", P(at(["e03:that's one", "e03:on the right", "e03:that's nine"][k]) + .08 * r))
        txt("dark", 1157, 950, 48, SOFT, "semi", "c", P("e03:it's dark")); txt("bright", 1585, 950, 48, SOFT, "semi", "c", P("e03:it's bright")); G.c.drawRect(rect(470 - 118, 520 - 10, 44, 44), stroke(RED, 7, z)); arrow(410, 530, 1030, 540, z, RED, 5, -.12)
def s_worker():
    ch = P("e06", .7, io); A, B = [[1, 5, 9]] * 3, [[8, 8, 8]] * 3; W_ = [[-1, 0, 1]] * 3; g, e = face(); q = 118; out = P("e07:so this worker", .8, io)
    with grp(dx=-2600 * out, dy=110):
        txt("the dots", 307, 250, 44, SOFT, "semi", "c", P("e04")); txt("the worker", 847, 250, 44, AMBER, "semi", "c", P("e04:tiny worker"))
        for r in range(3):
            for k in range(3):
                v = B[r][k] if ch > .5 else A[r][k]; x, y = 130 + q * k, 290 + q * r; fl = abs(2 * ch - 1); c0 = mix(0xFF23383C, 0xFFF2F6F4, (v - 1) / 8); G.c.drawRect(rect(x, y, q, q), fill(c0)); G.c.drawRect(rect(x, y, q, q), stroke(INK, 3)); txt(str(v), x + q / 2, y + q * .67, 60, WHITE if v < 5 else INK, "bold", "c", fl, 0)
                wa = P(at("e04:" + ("minus one", "zero", "plus one")[k]) + .06 * r); X = 670 + q * k; card(X, y, q, q, "a", wa, 2, soft=False, spring=False); txt(["−1", "0", "+1"][k], X + q / 2, y + q * .67, 56, AMBER, "bold", "c", wa, 0)
                lit = max(pulse("e05:left side", 1.6) if k == 0 else 0, pulse("e05:right side", 1.6) if k == 2 else 0, pulse("e07", 1.4) if k != 1 else 0)
                if lit: G.c.drawRect(rect(x, y, q, q), stroke(RED, 9, lit)); G.c.drawRect(rect(X, y, q, q), stroke(RED, 9, lit))
        txt("×", 575, 490, 80, INK, "bold", "c", P("e04:multiplies")); txt("=", 1120, 490, 80, INK, "bold", "c", P("e05"))
        f = 1 - ch
        rich([("−1 × 1", INK, "semi"), ("  three times", SOFT, "sans")], 1190, 356, 44, a=P("e05:left side") * f); txt("−3", 1760, 356, 56, INK, "bold", "r", P("e05:minus one") * f); rich([("+1 × 9", INK, "semi"), ("  three times", SOFT, "sans")], 1190, 446, 44, a=P("e05:right side") * f); txt("+27", 1760, 446, 56, INK, "bold", "r", P("e05:plus nine") * f)
        line(1190, 486, 1770, 486, P("e05:twenty seven"), INK, 4, fade=f); txt("24", 1480, 640, 150, RED, "head", "c", P("e05:is twenty four") * f); spark(1480, 590, "e05:is twenty four", 150) if f > .5 else None
        txt("her cheek", 307, 720, 48, TEAL, "semi", "c", clamp(2 * ch - 1)); txt("the side of her face", 307, 720, 44, SOFT, "semi", "c", P("e04") * clamp(2 * f - 1))
        z = P("e07"); txt("?", 1480, 560, 190, RED, "head", "c", V("e06:what does", "e07-0.35")); txt("−24  +  24", 1480, 380, 64, INK, "semi", "c", P("e07:minus twenty")); txt("0", 1480, 640, 200, TEAL, "head", "c", z); guess("e06", 1480, 860)
    if out > 0:
        with grp(dx=2600 * (1 - out)):
            S_ = 620; sc = clamp((G.t - at("e07:so this worker") - .5) / 4.2); pix(g, 180, 230, S_); G.c.drawRect(rect(180, 230, S_, S_), stroke(INK, 5)); pix(e, 1120, 230, S_, 1, sc, 0xFFFFFFFF, 0xFFB36B05); G.c.drawRect(rect(1120, 230, S_, S_), stroke(INK, 5)); arrow(830, 540, 1090, 540, out, DEEP, 7)
            if sc < 1: r, k = int(sc * 36), int((sc * 36 % 1) * 33); G.c.drawRect(rect(180 + k * S_ / 36, 230 + min(r, 33) * S_ / 36, S_ / 12, S_ / 12), stroke(RED, 6)); G.c.drawRect(rect(1120 + k * S_ / 36, 230 + min(r, 33) * S_ / 36, S_ / 12, S_ / 12), stroke(RED, 6))
            txt("the picture", 490, 915, 44, SOFT, "semi", "c"); txt("what the worker sees", 1430, 915, 44, AMBER, "semi", "c", 1); hand("edges!", 1430, 990, 70, RED, "c", P("e07:how to see an edge", .6))
def s_layers():
    X = [330, 700, 1070, 1440]; nn = [6, 5, 4, 1]; cue = [at("e08") - .1, "e08:first row", "e08:the next one", "e08:the later ones"]; tr = V("e09", "e10")
    P_ = [[(X[l], 545 + (i - (n - 1) / 2) * 108) for i in range(n)] for l, n in enumerate(nn)]
    for l in range(1, 4): [soon(x - 40, y - 40, 80, 80, at("e08") + .1 + .12 * l + .04 * i, at(cue[l]) + .1, 40) for i, (x, y) in enumerate(P_[l])]
    for l in range(3):
        a = P(at(cue[l + 1]) - .3, .8)
        for i, p in enumerate(P_[l]):
            for j, q in enumerate(P_[l + 1]):
                jig = .5 + .5 * math.sin(G.t * 7 + i * 2.3 + j * 1.7 + l) if tr > 0 else .3 + .5 * ((i * 7 + j * 3 + l) % 5) / 5; line(p[0] + 40, p[1], q[0] - 40, q[1], a, mix(HAIR, AMBER if tr > .3 else TEAL, jig * (.9 if tr > 0 else .6)), 2 + 3 * jig)
        if a > .98 and tr < .5:
            for k in range(3): u = (G.t * .55 + k / 3 + l * .2) % 1; i, j = (k * 2 + l) % nn[l], (k * 3) % nn[l + 1]; G.c.drawCircle(lerp(P_[l][i][0] + 40, P_[l + 1][j][0] - 40, u), lerp(P_[l][i][1], P_[l + 1][j][1], u), 7, fill(TEAL))
    for l, ps in enumerate(P_):
        for i, (x, y) in enumerate(ps):
            a = P(at(cue[l]) + .07 * i)
            if l == 3: person("asha", x + 60, y, 220, a, "glad"); continue
            with pop(x, y, a, .4): G.c.drawCircle(x, y, 40, fill(WHITE, a)); G.c.drawCircle(x, y, 40, stroke(INK, 4, a))
            if l == 0: G.c.drawCircle(x, y, 22, fill(mix(0xFF23383C, 0xFFF2F6F4, ((i * 5) % 7) / 7), a))
            if l == 1: an = [0, .6, 1.2, 1.9, 2.6][i]; dx, dy = 22 * math.cos(an), 22 * math.sin(an); G.c.drawLine(x - dx, y - dy, x + dx, y + dy, stroke(AMBER, 7, a))
            if l == 2:
                if i in (0, 1): G.c.drawOval(skia.Rect(x - 22, y - 12, x + 22, y + 12), stroke(AMBER, 5, a)); G.c.drawCircle(x, y, 6, fill(AMBER, a))
                elif i == 2: trim(curve(x - 4, y - 20, x + 10, y + 16, -.3), a, AMBER, 5)
                else: trim(curve(x - 20, y - 4, x + 20, y - 4, .35), a, AMBER, 5)
    for l, (s, c) in enumerate((("dots", cue[0]), ("edges", "e08:finds edges"), ("an eye, a nose", "e08:an eye"), ("a face", "e08:a whole face"))): txt(s, X[l] + (60 if l == 3 else 0), 915, 44, INK, "semi", "c", P(c))
    chip("guess", 640, 985, 40, "w", P("e09:makes a guess") * tr); chip("check", 900, 985, 40, "w", P("e09:checks") * tr); chip("move every number a bit", 1312, 985, 40, "a", P("e09:moves every") * tr); arrow(735, 985, 805, 985, P("e09:checks") * tr, INK, 5, fade=tr); arrow(992, 985, 1030, 985, P("e09:moves every") * tr, INK, 5, fade=tr)
    n = int(10 ** (6.4 * clamp((G.t - at("e09:millions of")) / 1.3))) if G.t > at("e09:then it does") else 1; txt(f"round {n:,}", 130, 170, 44, AMBER, "monob", a=P("e09:then it does") * tr)
    nm = P("e10"); head("a neural network", 130, 186, 68, INK, cue="e10:called a neural") if nm > 0 else None; txt("many rows = deep learning", 960, 992, 50, AMBER, "semi", "c", P("e10:called deep"))
    if G.t > at("e10:third circle"): a = P("e10:third circle"); circles([a, a, P(at("e10:third circle") + .25, .7)], False, .22, 1640, 250)

def s_once():
    u = K(0.0, ("f02", 1.0, .8)); py = lerp(540, 330, u); person("asha", 960, py, lerp(320, 210, u), P("f01"), "calm"); bubble(190, 420, 560, 140, "i", V("f01:how does", "f02", .4), "r"); txt("a leave policy, please", 240, 506, 46, INDIGO, "semi", a=V("f01:how does", "f02")); ic("file-text", 1430, 520, 240, V("f01:write a leave", "f02", 1.4), INDIGO); hand("how?", 1430, 760, 90, RED, "c", V("f01:write a leave", "f02", .8))
    w = tw("Once upon a ", 130, "head"); x0 = 960 - (w + 300) / 2; ghost(x0 - 50, 560, w + 420, 190, V("f02:first", "f02:once upon"), 24); hand("finish this sentence", 960, 860, 90, RED, "c", V("f02:finish this", "f03")); typed("Once upon a", x0, 680, 130, INK, "head", at("f02:once upon") - .1, 9, a=1, hold=1.2) if G.t > at("f02:once") - .3 else None
    line(x0 + w, 704, x0 + w + 320, 704, P("f02:once upon"), SOFT, 6); g = P("f03:time", .6)
    if g > 0: marker(x0 + w, 590, 300, 110, g); head("time", x0 + w + 10, 680, 130, TEAL, cue="f03:time"); spark(x0 + w + 150, 640, "f03:time", 210)
    hand("you just knew what comes next", 960, 860, 78, DEEP, "c", P("f03:you just knew", 1.1))
NX = dict(name=(230, 620), on=(700, 620), leave=(990, 510), site=(990, 780), until=(1280, 620), Friday=(1620, 510), Monday=(1620, 780)); NX["is"] = (460, 620)
def graph(a, hot=(), dy=0, zero=None):
    E_ = [("is", "on", 4, "f05:always on"), ("on", "leave", 3, "f05:leave three"), ("on", "site", 1, "f05:site once"), ("leave", "until", 3, "f06:after leave"), ("site", "until", 1, "f06:comes until"), ("until", "Friday", 3, "f06:friday three"), ("until", "Monday", 1, "f06:monday once")]
    for u, v, n, c in E_:
        (x0, y0), (x1, y1) = NX[u], NX[v]; p = P(c, .6) * a; h = (u, v) in hot; hw = tw(u, 46, "semi") / 2 + 38; vw = tw(v, 46, "semi") / 2 + 44
        if p > 0: arrow(x0 + hw, y0 + dy, x1 - vw, y1 + dy, p, TEAL if h else INK if n > 1 else SOFT, 3 + 3.2 * n + (3 if h else 0), 0, 15 + 2 * n); mx, my = (x0 + hw + x1 - vw) / 2, (y0 + y1) / 2 + dy; num(f"{n}×", mx, my - 52, "y" if n > 1 else "d", P(at(c) + .2) * a, 74, 52, 32)
    cues = {"is": "f05:after is", "on": "f05:always on", "leave": "f05:leave three", "site": "f05:site once", "until": "f06:comes until", "Friday": "f06:friday three", "Monday": "f06:monday once"}
    for k, c in cues.items(): x, y = NX[k]; g_ = V("f04:four short", at(c) + .3) * a; ghost(x - 75, y + dy - 44, 150, 88, g_, 14)
    for k, c in cues.items(): x, y = NX[k]; chip(k, x, y + dy, 46, "t" if any(k in q for q in hot) else "w", P(c) * a)
def s_tiny():
    w = P("f07", .8, io)
    with grp(dy=-560 * w, a=1 - w * .999):
        txt("everything it will ever read", 130, 196, 42, SOFT, a=P("f04:this is"))
        for i in range(4): soon(130 + 850 * (i % 2), 222 + 98 * (i // 2), 810, 82, at("f04:this is") + .12 * i, at("f04:four short") + .15 * i, 12)
        for i, m in enumerate(N.NOTES):
            x, y = 130 + 850 * (i % 2), 222 + 98 * (i // 2); a = P(at("f04:four short") + .15 * i); card(x, y, 810, 82, "w", a, 12, soft=False, hard=0xFFC9C5EC); X = x + 36; hl = {"is": "f05:after is", "on": "f05:after on", "until": "f06:after until"}
            for q in m.split():
                ww = tw(q, 42, "semi"); mk = V(hl[q], at(hl[q]) + 2.4) if q in hl else 0; marker(X, y + 18, ww, 46, 1, MARK, .85 * mk) if mk else None; txt(q, X, y + 55, 42, INK, "semi", a=a, rise=0); X += ww + 13
    seq = [("is", "on", "f07:picks on"), ("on", "leave", "f07:leave wins"), ("leave", "until", "f07:then until"), ("until", "Friday", "f07:then friday")]; hot = [(u, v) for u, v, c in seq if G.t > at(c)]
    graph(1, hot, 60 - 40 * w); hand("that's the whole model", 960, 985, 70, DEEP, "c", V("f06:that's the whole", "f07", .8))
    if w > 0:
        ws = [("Tom", "f07:tom is"), ("is", at("f07:tom is") + .25), ("on", "f07:picks on"), ("leave", "f07:leave wins"), ("until", "f07:then until"), ("Friday", "f07:then friday")]; tot = sum(tw(q, 84, "head") for q, _ in ws) + 5 * 34; X = 960 - tot / 2; full = P("f08:a clean sentence")
        card(X - 60, 190, tot + 120, 160, "w", w, 24, hard=INDIGO)
        for q, c in ws: ww = tw(q, 84, "head"); p = P(c, .5); txt(q, X, 300 - 30 * 0, 84, INK if q in ("Tom", "is") else TEAL, "head", a=p, rise=-60); X += ww + 34
        txt(".", X - 30, 300, 84, TEAL, "head", a=full); hand("it never read that one", 960, 985, 70, RED, "c", P("f08:never read", .9)); tick(960 + tot / 2 + 100, 270, 26, full)
def s_loop():
    St = ["predict", "pick", "add", "repeat"]; tone = ["i", "y", "t", "w"]; cx, cy, R_ = 520, 560, 270; cyc = (G.t * .55) % 4 if G.t > at("f09:that's how") else -1
    for i, s in enumerate(St):
        an = -math.pi / 2 + i * math.pi / 2; a = P(at("f09") + .32 * i); 
        A = skia.Path(); A.addArc(rect(cx - R_, cy - R_, 2 * R_, 2 * R_), math.degrees(an) + 24, 42); arrow(0, 0, 0, 0, P(at("f09") + .32 * i + .25), DEEP, 6, path=A)
        x, y = cx + R_ * math.cos(an), cy + R_ * math.sin(an); k = 1 + .12 * (1 - min(abs(cyc - i), 1)) if cyc >= 0 else 1
        with grp(x, y, z=k): chip(s, x, y, 50, tone[i], a)
    bubble(980, 210, 800, 230, "w", P("f09:every chat"), "l"); s = "Sure! Here is a short leave policy for your team."; n = int(clamp((G.t - at("f09:every chat") - .3) * 2.6, 0, 10)); wd = s.split()[:n]; l1, l2 = " ".join(wd[:6]), " ".join(wd[6:]); txt(l1, 1030, 306, 46, INK, "semi", a=1); txt(l2, 1030, 372, 46, INK, "semi", a=1)
    p1, p2 = P("f09:read a huge"), P("f09:whole text"); chip("ours", 1070, 540, 38, "d", p1, w=170); txt("four notes, and the last word", 1185, 554, 40, SOFT, a=p1); chip("a real one", 1070, 650, 38, "t", p2, w=210); txt("a huge part of the internet,", 1205, 640, 40, INK, "semi", a=p2); txt("and your whole text", 1205, 690, 40, INK, "semi", a=p2)
    X = 1000; b = P("f09:called tokens")
    for i, q in enumerate(("under", "stand", "ing", " a", " leave")): w = tw(q.strip(), 52, "semi") + 44; p = P(at("f09:called tokens") + .12 * i); card(X, 770, w, 88, "aityi"[i], p, 10, soft=False); txt(q.strip(), X + w / 2, 832, 52, TONES["aityi"[i]][0], "semi", "c", p); X += w + (8 if i < 2 else 22)
    hand("tokens", 1000, 950, 72, AMBER, a=P("f09:called tokens", .6))
def s_circles4():
    circles([1, 1, 1, P("f10:large language", .9)]); spark(960, 716, "f10:large language", 200, INDIGO); hand("done on text", 1500, 700, 70, INDIGO, a=P("f10:on text", .7)); arrow(1480, 690, 1120, 716, P("f10:large language"), INDIGO, 5, .1)
def sent(ws, x, y, a, hot, tone, ha):
    X = x
    for w in ws.split(): ww = tw(w, 76, "semi"); marker(X, y - 62, ww, 84, ha, tone) if w in hot else None; txt(w, X, y, 76, INK, "semi", a=a, rise=0); X += ww + 22
def s_wrong():
    a, b = P("g02:tom is on site"), P("g01"); card(260, 510, 1400, 170, "w", b, 22, hard=INDIGO); txt("what it wrote", 260, 484, 42, INDIGO, "semi", a=b); sent("Tom is on leave until Friday.", 320, 622, b, ("leave",), 0xFFF6B9AE, P("g03:a wrong one"))
    card(260, 230, 1400, 170, "w", a, 22, hard=TEAL); txt("what it read", 260, 200, 42, TEAL, "semi", a=a); sent("Tom is on site until Friday.", 320, 342, a, ("site",), 0xFFA9DCD0, P("g02:on site")); person("tom", 1560, 316, 130, P("g02:at work"), "glad"); mark(1580, 595, False, P("g03:a wrong one"), 40); ghost(260, 230, 1400, 170, b * (1 - a), 22); hand("did you see it?", 960, 810, 84, RED, "c", V("g01:did you", "g02", .7))
    p = P("g04", .6); chip("likely", 660, 850, 90, "y", P("g04:what's likely"), hard=GOLD); txt("is not", 960, 868, 56, SOFT, "semi", "c", P("g04:nobody ever")); chip("true", 1230, 850, 90, "t", P("g04:what's true"), hard=TEAL)
def s_policy():
    card(130, 190, 860, 800, "w", P("g05"), 18, hard=INDIGO); txt("Leave policy", 190, 290, 64, INK, "head", a=P("g05")); typing = at("g05:well written")
    for i, w in enumerate((720, 690, 740)): bar(190, 330 + 44 * i, w, 16, clamp((G.t - typing + .4) * 2 - i), "d", 1, 8, edge=False)
    m = P("g05:according to"); marker(180, 508, 760, 130, m, 0xFFFFE566, .8); txt("According to Section 14(2) of the", 190, 566, 44, INK, "semi", a=m); txt("Hybrid Workplace Rules,", 190, 622, 44, INK, "semi", a=m)
    for i, w in enumerate((730, 650, 700, 380)): bar(190, 690 + 44 * i, w, 16, clamp((G.t - at("g06")) * 2 - i), "d", 1, 8, edge=False)
    for i, q in enumerate(("clear", "friendly", "complete")): v = V(at("g05:well written") + .3 * i, "g06:one problem"); tick(1180, 380 + 120 * i, 24, v, TEAL, 9); txt(q, 1240, 398 + 120 * i, 64, INK, "semi", a=v)
    out = 1 - P("g07-0.4", .4); s = P("g06:one problem"); card(1090, 230, 700, 110, "w", s * out, 55); ic("search", 1150, 285, 54, s * out, SOFT); typed("Hybrid Workplace Rules", 1200, 300, 42, INK, "sans", "g06:one problem", 24, a=out) if out > 0 else None
    z = P("g06:don't exist"); txt("0 results", 1440, 480, 110, RED, "head", "c", z * out); hand("made up for this lesson,", 1440, 620, 54, SOFT, "c", P("g06:we made this", .7) * 1, out); hand("but real models do this", 1440, 684, 54, SOFT, "c", P("g06:real assistants", .7), out)
    a = 1 - P("g08-0.4", .4); 
    for i, (l, v, c) in enumerate((("a section number", .86, "g07:section number"), ("\"see your manager\"", .5, "g07:is likely"), ("nothing", .12, "g07:is likely"))): y = 300 + 100 * i; p = P(c) * a; txt(l, 1100, y, 36, INK, "semi", a=p); bar(1480, y - 32, 300 * v, 42, P(c, .7), "y", a)
    txt("what often comes next", 1100, 216, 40, SOFT, a=P("g07") * a); head("hallucination", 1100, 720, 92, RED, cue="g07:called a hall", a=a) if G.t < at("g08") + .5 else None
    for i, (n, q, c) in enumerate((("names", "user-round", "g08:names"), ("numbers", "calculator", "g08:numbers"), ("dates", "calendar-days", "g08:dates"), ("rules", "scroll-text", "g08:rules"))): x, y = 1270 + 350 * (i % 2), 330 + 230 * (i // 2); disc(q, x, y, 66, P(c), "a"); txt(n, x, y + 116, 46, INK, "semi", "c", P(c))
    hand("look these up yourself", 1440, 790, 66, DEEP, "c", P("g08:you look them", .9)); txt("the more exact, the more it needs a check", 1440, 880, 34, RED, "semi", "c", P("g08:the more exact"))
def s_school():
    b = V("h02", "h03"); 
    if G.t < at("h03") + .4:
        w = 1 - P("h03-0.4", .35); person("asha", 250, 330, 170, P("h02") * w, "calm", .4); bubble(370, 260, 700, 130, "t", P("h02") * w); txt("Write me a leave policy", 420, 344, 50, DEEP, "semi", a=P("h02") * w); ic("brain", 1660, 330, 150, P("h02:raw model") * w, INDIGO); txt("a raw model", 1660, 460, 42, INDIGO, "semi", "c", P("h02:raw model") * w)
        for i, s in enumerate(("Can I take leave in my first month?", "Who approves leave at your company?", "Does anyone have a template?")): y = 500 + 140 * i; p = P(at("h02:more questions") + .45 * i) * w; bubble(690, y, 950, 104, "i", p, "r"); txt(s, 735, y + 68, 44, INDIGO, "semi", a=p)
        hand("like a forum page", 420, 650, 60, RED, "c", P("h02:like a page", .8), w); v = V("h01:only finishes", "h02"); v2 = V("h01:answers questions", "h02")
        for x, n, t, l1, l2, q in ((560, "brain", "i", "our little model", "finishes sentences", v), (1360, "bot", "g", "yours", "answers questions", v2)): disc(n, x, 520, 130, q, t); txt(l1, x, 740, 46, SOFT, "sans", "c", q); txt(l2, x, 806, 60, INK, "semi", "c", q)
        hand("how come?", 960, 540, 80, RED, "c", V("h01:how come", "h02", .6))
    a = P("h03"); ps = [(300, "brain", "i", "h03+0.05", "finishes text"), (760, "message-square-text", "t", "h03:good conversations", "good examples"), (1220, "thumbs-up", "y", "h04", "people choose"), (1640, "bot", "g", "h05", "an assistant")]
    if a > 0:
        for i, (x, n, tone, c, l) in enumerate(ps):
            if i: flow(curve(ps[i - 1][0] + 110, 330, x - 110, 330), P(c), TEAL)
            i and soon(x - 92, 238, 184, 184, at("h03") + .15 * i, c, 92); disc(n, x, 330, 92, P(c), tone); txt(l, x, 480, 46, INK, "semi", "c", P(c))
        sc_ = V("h03:back to", "h03:a request"); disc("graduation-cap", 640, 740, 74, sc_, "y"); hand("back to school, twice", 770, 765, 92, AMBER, "l", V("h03:back to", "h03:a request", 1.1))
        e = 1 - P("h04-0.4", .4); bubble(420, 580, 560, 110, "w", P("h03:a request") * e, "r"); txt("a request", 465, 650, 46, INK, "semi", a=P("h03:a request") * e); bubble(980, 740, 620, 110, "t", P("h03:a good answer") * e); txt("a good answer", 1030, 810, 46, DEEP, "semi", a=P("h03:a good answer") * e); 
        e2 = V("h04", "h05"); 
        for i in range(3): x = 520 + 440 * i; best = P("h04:which one is") * (i == 1); card(x - 180, 590 - 26 * best, 360, 230, "t" if best > .5 else "w", P(at("h04:several answers") + .15 * i) * e2, 16, soft=False); [bar(x - 140, 640 + 40 * k - 26 * best, 280 - 50 * ((i + k) % 3), 14, 1, "d", P(at("h04:several answers") + .15 * i + .2) * e2, 7, edge=False) for k in range(4)]; mark(x + 160, 590 - 26 * best, True, best * e2, 38)
        g = P("h05:under the hood"); card(560, 590, 800, 130, "n", g * (1 - P("h06-0.4", .4)), 18); typed("still guessing the next word", 610, 670, 42, MARK, "monob", "h05:still guessing", 22, a=1 - P("h06-0.4", .4)) if g > 0 and G.t < at("h06") + .4 else None
        for i, (n, l, c) in enumerate((("search", "a search", "h06:lets it search"), ("paperclip", "your files", "h06:your files"))): disc(n, 640 + 640 * i, 690, 74, P(c), "a"); txt(l, 740 + 640 * i, 706, 50, INK, "semi", a=P(c))
        hand("without them, it writes from what it learnt", 960, 900, 68, DEEP, "c", P("h06:it writes from", 1.1))
def s_sort():
    circles([P("i01") * 1, P(at("i01") + .12), P(at("i01") + .24), P(at("i01") + .36)], True, 1.0, 1230, 575)
    home = [(250, 250), (250, 420), (250, 590), (250, 760), (250, 930)]; tgt = [(945, 640), (1040, 700), (1515, 640), (1230, 782), (600, 930)]; cue = ["i02:inbox learnt", "i03:goes one circle", "i05", "i06:goes right into", "i07:stays outside"]; nm = ["mail", "scan-face", "shield", "message-square-text", "table"]; tone = ["t", "a", "t", "i", "d"]
    for i in range(5):
        p = P(cue[i], .9, io); x0, y0 = home[i]; x1, y1 = tgt[i]; x, y = lerp(x0, x1, p), lerp(y0, y1, p) - 120 * math.sin(math.pi * p); act = V(["i02", "i03", "i04", "i06", "i07"][i], cue[i]) if G.t > at("i02") else 0; w = wob(i, 3)
        disc(nm[i], x + w[0], y + w[1], (62 + 10 * act) * lerp(1, .68 if i < 4 else .9, p), P(at("i01:five things") + .1 * i), tone[i] if p > .5 else "w"); txt(NAMES[i], x0 + 92, y0 + 14, 42, INK, "semi", a=P(at("i01:five things") + .1 * i) * (1 - clamp(p * 6))); spark(x1, y1, at(cue[i]) + .75, 80)
    txt("just software", 520, 944, 42, SOFT, "semi", "r", P("i07:just software")); guess("i04", 420, 420, "which circle?"); hand("it made something up", 130, 560, 60, RED, a=V("i06:made something", "i07", .7)); hand("got both?", 130, 480, 90, TEAL, a=P("i08:got both", .6)); spark(270, 450, "i08:well done", 190)
def s_quiz(): quiz([("j02", 1, ["The bank stops a payment that was fine.", "Did it hallucinate?"], "j03", "No", [("j03:it didn't make", "It didn't make anything up."), ("j03:it answered yes", "It said yes or no, and got it wrong: a false alarm.")], False), ("j04", 2, ["Is every language model machine learning?", "Is all machine learning a language model?"], "j05", "Yes, then no", [("j05:the small circle", "The small circle is inside the big one."), ("j05:never", "Never the other way round.")], True)])
def s_interview():
    b = lambda s: (s, DEEP, "bold"); n = lambda s: (s, INK, "sans")
    interview("What is AI?", [("k02", [b("AI"), n(" does tasks we thought needed human judgement.")]), ("k02:machine learning", [b("Machine learning"), n(" learns the pattern from examples.")]), ("k02:a large language", [b("A language model"), n(" is trained on text, to predict what's next.")]), ("k03:because it predicts", [n("So it can "), ("sound right, and still be wrong", RED, "bold"), n(".")]), ("k04:a fraud alert", [n("A fraud alert is machine learning, "), b("not a language model"), n(".")])], tail=("k04:an example", "always add an example"))
def s_end():
    v = 1 - P("l02-0.4", .4); 
    if v > 0:
        with grp(a=v):
            circles([P("l01")], False, .72, 1180, 580); head("your next five apps", 130, 240, 76, cue="l01")
            for i, n in enumerate(("map-pin", "camera", "music", "calculator", "mail")): p = P(at("l01:put each one") + .28 * i, .8, io); x0, y0 = 230 + 0 * i, 380 + 130 * i; x1, y1 = [(1050, 480), (1300, 470), (1330, 700), (760, 880), (1040, 720)][i]; disc(n, lerp(x0, x1, p), lerp(y0, y1, p), 54, P(at("l01:next five") + .1 * i), "w" if p < .6 or i == 3 else "t")
            hand("outside? say why", 640, 1000, 56, RED, "c", P("l01:outside all", .8)) 
    a = P("l02"); 
    if a > 0:
        b = V("l02", "l02:think of"); disc("bot", 430, 540, 110, b, "g"); bubble(600, 450, 880, 180, "i", b); typed("Section 14(2) says ...", 660, 560, 64, INDIGO, "semi", at("l02:a chat"), 14, a=b); hand("an exact number", 1050, 760, 84, RED, "c", V("l02:an exact", "l02:think of"))
        a = P("l02:think of"); person("tom", 960, 380, 330, a, "glad"); chip("Friday", 1340, 300, 48, "w", P("l02:until friday"), icon="calendar"); chip("at his desk", 560, 300, 48, "t", P("l02:at his desk")); head("It's likely.", 960, 720, 110, INK, "c", "l03"); head("But is it true?", 960, 860, 130, TEAL, "c", "l03:but is it"); under(560, 896, 800, P("l03:that's yours", .7), GOLD, 10)
SCENES = [("a01", s_morning, "r"), ("b01", s_rules, "r"), ("b06", s_more_rules, "d"), ("c01", s_flip, "r"), ("c02", s_count, "d"), ("c07", s_new_mail, "r"), ("c09", s_model, "d"), ("d01", s_sheet, "r"), ("d04", s_circle1, "u"), ("e01", s_pixels, "r"), ("e04", s_worker, "d"), ("e08", s_layers, "r"), ("f01", s_once, "d"), ("f04", s_tiny, "r"), ("f09", s_loop, "d"), ("f10", s_circles4, "u"), ("g01", s_wrong, "r"), ("g05", s_policy, "d"), ("h01", s_school, "r"), ("i01", s_sort, "u"), ("j01", s_quiz, "r"), ("k01", s_interview, "d"), ("l01", s_end, "r")]
