"""Use a chat assistant: the drawings."""
import math
import numpy as np, skia
from kit import *
from common import quiz, interview
import timeline as TL
TITLE = ["Use a chat assistant for a real", "task and check the answer"]; SUB = "one article, three answers, three errors"; SIGNS = ["message-circle", "bot", "search", "check"]; NEXT = "Use AI safely at work"
CHAPTERS = dict(a="one click away", b="one line", c="a good handover", d="it fits, but is it true?", e="open the book", f="why a source can be wrong", g="what to check", h="which button?", i="the crowded table", j="what stays out", k="your turn", l="in an interview", m="try it")

def router(cx, cy, s=1.0, a=1.0, waves=True, bad=False, color=INK):
    if a <= 0: return
    with grp(cx, cy, z=s):
        with pop(cx, cy, a):
            for k in (-1, 1): line(cx + k * 78, cy - 20, cx + k * 104, cy - 150, 1, color, 9, fade=a); G.c.drawCircle(cx + k * 104, cy - 152, 9, fill(color, a))
            card(cx - 150, cy - 26, 300, 92, "w", a, 24, hard=DEEP, spring=False); [G.c.drawCircle(cx - 104 + 40 * i, cy + 20, 9, fill((RED if bad else TEAL) if math.sin(G.t * (3 + i) + i) > -.2 else HAIR, a)) for i in range(4)]
        if waves:
            for i in range(3):
                u = (G.t * .45 + i / 3) % 1; A = skia.Path(); r = 60 + 150 * u; A.addArc(rect(cx - r, cy - 150 - r, 2 * r, 2 * r), 225, 90); G.c.drawPath(A, stroke(RED if bad else TEAL, 7, a * (1 - u) * min(1, 6 * u)))
def answer(i, x, y, w, h, a, title, tone, words, bad=None, ba=0.0, hot=0.0):
    """One of the three answers, as a small page."""
    if a <= 0: return
    card(x, y, w, h, "w", a, 18, hard={0: SOFT, 1: AMBER, 2: TEAL}[i]); num(str(i + 1), x + 58, y + 60, tone, a, 68, 68, 38, r=34); txt(title, x + 108, y + 74, 38, INK, "semi", a=a); r = np.random.default_rng(i + 3)
    n = int((h - 160) / 40); L_ = [w - 90 - r.random() * 130 for _ in range(n)]; k0 = int(n * .55)
    for k in range(n):
        yy = y + 124 + 40 * k
        if bad and k in (k0, k0 + 1): continue
        bar(x + 40, yy, L_[k] * a, 15, 1, "d", a, 7, edge=False)
    if bad:
        yy = y + 124 + 40 * k0; ww = tw(bad, 34, "semi"); marker(x + 40, yy - 8, ww, 50, ba, 0xFFF6B9AE); txt(bad, x + 40, yy + 28, 34, mix(INK, RED, ba), "semi", a=a)

def s_open():
    ph = P("a03", .8, io); w3 = P("a05", .8, io)
    with grp(dy=-60 * 0, a=1 - w3):
        router(960, lerp(500, 380, ph), lerp(1.25, .72, ph), P("a01") , bad=G.t > at("a04:it's wrong"))
        y = lerp(740, 560, ph); card(270, y - 92, 1380, 150, "w", P("a01:once a week") * 1.0 + .0, 24, hard=mix(DEEP, RED, P("a04:it's wrong"))); txt("Restart your router once a week, to keep it fast.", 960, y + 2, 54, INK, "semi", "c", P("a01:once a week")); 
        hand("sounds right, doesn't it?", 960, 900, 76, DEEP, "c", V("a02:sounds right", "a03", .8))
        person("sam", 340, 830, 230, P("a03:for sam"), "oh" if G.t > at("a04") else "glad", .5); txt("Sam, support at a", 490, 815, 44, INK, "semi", a=P("a03:for sam")); txt("broadband company", 490, 872, 44, INK, "semi", a=P("a03:for sam"))
        b = P("a03:one click"); chip("Send to 4,000 customers", 1360, 830, 46, "g", b, icon="send"); cx, cy = K((1820.0, 1000.0), ("a03:one click", (1590.0, 868.0), 1.1)); ic("mouse-pointer", cx, cy, 74, b, INK); mark(1650, 482 + 0, False, P("a04:it's wrong", .5), 52); spark(1650, 482, "a04:it's wrong", 110, RED)
    if w3 > 0:
        X = [130, 700, 1270]; [soon(X[i], 200, 520, 590, at("a05") + .5 + .12 * i, at("a05:three times") + .22 * i + .1) for i in range(3)]
        for i in range(3): hp = pulse(at("a05") + .75 + .16 * i, .6); num(str(i + 1), X[i] + 260, 495 - 26 * hp, "gyt"[i], V(at("a05") + .55 + .16 * i, at("a05:three times") + .22 * i), 150, 150, 96, r=75)
        for i, (t, tone, bad) in enumerate((("one line", "d", None), ("a full brief", "a", None), ("brief + the guide", "t", None))):
            u = P(at("a05:three times") + .22 * i, .7); o = wob(i, 5); answer(i, X[i] + o[0], 200 + o[1], 520, 590, u, t, tone, None); m = P(at("a05:every answer had") + .25 * i); 
            if m > 0: ic("search", X[i] + 400 + o[0], 640 + o[1] + 10 * math.sin(G.t * 1.4 + i), 130, m, RED); 
        hand("find all three", 650, 920, 84, RED, "c", P("a06:find all three", .8)); hand("ask better", 1350, 920, 84, TEAL, "c", P("a06:how to ask", .8))

def chatbox(x, y, w, h, a, name="assistant"): window(x, y, w, h, name, a)
def s_oneline():
    person("sam", 270, 330, 230, P("b01"), "calm" if G.t < at("b04") else "sad", .5, talk=False); bubble(420, 230, 640, 130, "w", V("b01:sam's boss", "b03", .5)); txt("Why is my Wi-Fi slow?", 470, 312, 50, INK, "semi", a=V("b01:why is my", "b03"))
    m = V("b01", "b03"); person("desk", 270, 720, 200, m, "calm", .3); bubble(420, 620, 660, 130, "i", m); txt("A short help article, please", 466, 702, 44, INDIGO, "semi", a=m); txt("Sam's boss", 420, 830, 40, SOFT, "semi", a=m)
    chatbox(1130, 190, 660, 780, P("b01:opens a chat")); bubble(1180, 300, 560, 110, "t", P("b02"), "r"); typed("Write an article about", 1216, 348, 38, DEEP, "semi", "b02:write", 20, hold=0); typed("slow Wi-Fi.", 1216, 392, 38, DEEP, "semi", at("b02:write") + 1.15, 20, hold=.4, lead=0)
    dots = V("b02<", "b03:six hundred"); [G.c.drawCircle(1220 + 34 * i, 490 + 8 * math.sin(G.t * 7 - i), 9, fill(SOFT, dots)) for i in range(3)]
    n = clamp((G.t - at("b03:six hundred") + .2) * 6, 0, 24)
    with clip(1134, 440, 652, 520):
        sc = 40 * max(0, n - 12)
        for k in range(int(n)): bar(1190, 470 + 40 * k - sc * 1.0, [520, 480, 540, 440, 510, 360][k % 6], 15, 1, "d", 1, 7, edge=False)
    cnt = int(600 * out3((G.t - at("b03:six hundred")) / 1.4)); txt(f"{cnt} words", 470, 330, 90, INK, "head", a=P("b03:six hundred")) if G.t > at("b03:six hundred") else None
    for i, (s, c) in enumerate((("far too long", "b04:far too long"), ("could be for anyone", "b04:for anyone"), ("“buy a mesh kit”", "b04:buy a mesh"))): mark(210, 560 + 110 * i, False, P(c), 34); txt(s, 270, 578 + 110 * i, 56, INK, "semi", a=P(c))
    hand("they don't sell those!", 270, 888, 62, RED, a=V("b04:doesn't even", "b05", .8)); q = P("b05"); hand("bad assistant, or something missing?", 200, 930, 62, DEEP, a=P("b05:bad", 1.2) if G.t > at("b05") else 0); guess("b05", 640, 1000 - 40, "what do you think?") if 0 else None; ringish("b05")
def ringish(cid): guess(cid, 880, 452)
def s_newcol():
    soon(230, 290, 380, 380, "b06", "b06:new colleague+0.1", 190)
    person("new", 420, 480, 380, P("b06:new colleague"), "glad" if G.t < at("b07") else "oh", .4); chip("first day", 420, 740, 48, "y", P("b06:first morning"), hard=GOLD)
    for i, (n, s, c) in enumerate((("book-open", "has read almost everything", "b06:read almost"),)): disc(n, 800, 330, 70, P(c), "t"); txt(s, 900, 348, 56, INK, "semi", a=P(c))
    for i, (n, s, c) in enumerate((("building-2", "your company", "b06:your company"), ("users", "your customers", "b06:your customers"), ("package", "your products", "b06:your products"))): x = 860 + 340 * i; p = P(c); disc(n, x, 560, 78, p, "d"); txt(s, x, 700, 42, SOFT, "semi", "c", p); cross(x, 560, 40, P(at(c) + .3, .4), 10)
    hand("so it can only guess", 800, 860, 80, RED, a=V("b07:only guess", "b08:the mesh kit", .9)); hand("“buy a mesh kit”: right, for someone else", 800, 860, 70, RED, a=P("b08:it's good advice", 1.2)); 
    a = P("b07:average of everything"); b = P("b08")
    chip("the average of everything", 1400, 850, 0.1, "d", 0)
    if b > 0: chip("mistake 1: a hole you left open", 1230, 960, 50, "r", P("b08:mistake number one"), hard=0xFFE3A79C)
SL = [("who's asking, who reads", "user-round", "c02", ["I work for a broadband provider.", "It's for customers at home."]), ("the job", "clipboard-list", "c03", ["Write a help article:", "“Why is my Wi-Fi slow?”"]), ("what it can't know", "key-round", "c04", ["Cover router place, too many", "devices, when to restart. No brands."]), ("what it looks like", "file-text", "c05", ["250 words. Simple English.", "Numbered steps."])]
LC = [("c02:i work for", "c02:for customers"), ("c03:write a help", "c03:why is my"), ("c04:cover where", "c04:and when"), ("c05:two hundred", "c05:numbered")]
def s_brief():
    f = P("c07", .8, io); g = P("c09", .8, io)
    with grp(960, 560, dx=-250 * f * 0, z=1, a=1 - g):
        head("four things to hand over", 130, 236, 72, cue="c01:four things")
        for i, (n, q, c, ls) in enumerate(SL):
            x, y = 130 + 840 * (i % 2), 290 + 275 * (i // 2); ghost(x, y, 810, 245, P(at("c01:four things") + .12 * i) * (1 - P(at(c) + .2, .3)), 22); a = P(c, .6); act = V(c, SL[i + 1][2] if i < 3 else "c06"); card(x, y, 810, 245, "w", a, 22, hard=mix(HAIR, TEAL, act)); disc(q, x + 80, y + 76, 46, a, "t"); txt(n, x + 146, y + 92, 42, TEAL, "semi", a=a); num(str(i + 1), x + 758, y + 56, "g", a, 60, 60, 34, r=30)
            for j, l in enumerate(ls): txt(l, x + 40, y + 168 + 50 * j, 40, INK, "sans", a=P(LC[i][j]))
        o = 1 - f; head("a prompt", 1790, 236, 72, AMBER, "r", "c06:called a prompt", a=o); hand("= a good handover", 960, 930, 70, DEEP, "c", P("c06:good handover", .8), 1 - P("c07-0.35", .35))
        if f > 0: card(130, 862, 1660, 124, "y", f, 22, hard=GOLD); typed("Before you start, ask me any questions you need answered.", 180, 940, 50, INK, "semi", "c07:before you start", 26); 
        h = P("c08:now it asks"); chip("Which router?", 1185, 212, 40, "i", P("c08:so the holes", .5)); chip("How many devices?", 1590, 212, 40, "i", P(at("c08:so the holes") + .5, .5));
        if h > 0: ic("circle-help", 1700, 924, 74, h, RED)
    if g > 0:
        with grp(a=g):
            head("don't aim for perfect", 960, 250, 84, INK, "c", "c09"); R_ = [("send it", "send", "c09:send it"), ("look", "eye", "c09:look at"), ("say what to change", "message-square-text", "c09:say what")]
            for i, (s, n, c) in enumerate(R_): x = 380 + 580 * i; disc(n, x, 500, 110, P(c), "tia"[i]); txt(s, x, 690, 50, INK, "semi", "c", P(c)); 
            for i in range(2): flow(curve(510 + 580 * i, 500, 830 + 580 * i, 500), P(R_[i + 1][2]), TEAL)
            bk = skia.Path(); bk.moveTo(1540, 720); bk.cubicTo(1540, 900, 380, 900, 380, 730); arrow(0, 0, 0, 0, P("c09:drop the second", 1.0), DEEP, 6, path=bk); chip("“cut it in half”", 690, 850, 44, "w", P("c09:cut it in half")); chip("“drop the second part”", 1200, 850, 44, "w", P("c09:drop the second")); hand("two or three rounds", 960, 980, 66, TEAL, "c", P("c09:two or three", .8))
def article(x, y, w, a, rows, z=1.0):
    pass
STEPS = ["Move closer to the router.", "Turn off devices you don't use.", "Close downloads you forgot.", "Restart your router once a week,", "Still slow? Call us."]
def greys(x, y, step, ws, a, b):
    """Grey lines that stand for text until it arrives."""
    [bar(x, y + step * i, w, 24, P(at(a) + .25 + .1 * i), "d", P(at(a) + .25 + .1 * i) * (1 - P(at(b) + .2 * i, .3)), 12, edge=False) for i, w in enumerate(ws)]
def s_full():
    card(130, 180, 900, 810, "w", P("d01"), 22, hard=AMBER); txt("Why is my Wi-Fi slow?", 190, 280, 58, INK, "head", a=P("d01"))
    for i, s in enumerate(STEPS):
        a = P(at("d01:numbered") + .25 * i - .8); y = 380 + 118 * i; bad = i == 3; h = P("d02:restart your") if bad else 0
        if bad: marker(256, y - 34, 700, 106, h, 0xFFF6B9AE)
        num(str(i + 1), 210, y, "a", a, 62, 62, 34, r=31); txt(s, 264, y + 14, 42, mix(INK, RED, h), "semi", a=a)
        if bad: txt("to keep it fast.", 264, y + 58, 42, mix(INK, RED, h), "semi", a=1 * P(at("d01:numbered") + .25 * i - .8))
    greys(210, 372, 118, (620, 560, 640, 590, 420), "d01", "d01:numbered-1.1")
    f = V("d04", "d04:something that many", .5); txt("His brief never said:", 1120, 330, 50, SOFT, "semi", a=f); card(1110, 380, 680, 130, "y", V("d04:but he never", "d04:something that many"), 18, hard=GOLD); txt("when to restart this router", 1450, 462, 46, INK, "semi", "c", V("d04:but he never", "d04:something that many")); hand("one more hole", 1450, 620, 72, RED, "c", V("d04:one more hole", "d04:something that many", .7))
    for i, (s, c) in enumerate((("the right length", "d01:right length"), ("the right tone", "d01:right tone"), ("numbered steps", "d01:numbered"))): v = V(c, "d03"); tick(1160, 300 + 110 * i, 26, v, TEAL, 9); txt(s, 1220, 318 + 110 * i, 58, INK, "semi", a=v)
    person("sam", 1580, 850, 250, P("d02"), "glad" if G.t < at("d02:there it is") else "oh", -.5); hand("so where does this come from?", 1110, 420, 66, RED, a=V("d03:so where", "d04", .9)); arrow(1100, 440, 960, 690, V("d03:where does", "d04"), RED, 6, .15); guess("d03", 1400, 560)
    r = P("d04", .5) * (1 - P("d05-0.4", .4))
    if r > 0:
        for i in range(18): x, y = 1130 + 215 * (i % 3), 210 + 74 * (i // 3); p = P(at("d04:something that many") + .06 * i, .3) * r; card(x, y, 200, 58, "w", p, 8, soft=False, sw=2); txt("once a week", x + 100, y + 38, 26, RED, "semi", "c", p, 0)
        hand("many people have written it", 1450, 710, 50, RED, "c", P("d04:written on the", .7), r)
    n = P("d05", .5) * (1 - P("d06-0.4", .4)); bubble(1110, 230, 680, 250, "i", n); person("desk", 1190, 610, 180, n, "calm", .3); txt("the network team", 1300, 626, 42, INDIGO, "semi", a=n); [txt(s, 1156, 330 + 62 * i, 42, INDIGO, "semi", a=P(c) * n) for i, (s, c) in enumerate((("Please don't.", "d05:please"), ("Only when there's a problem.", "d05:only restart")))]
    if G.t > at("d06"): 
        chip("mistake 2", 1300, 240, 50, "r", P("d06:mistake number"), hard=0xFFE3A79C); head("A good brief", 1110, 400, 68, cue="d06:a good brief"); head("makes it fit.", 1110, 480, 68, AMBER, cue="d06:makes the answer"); head("Not true.", 1110, 600, 88, RED, cue="d06:it doesn't make")
def s_exam():
    o = P("e03", .7, io)
    with grp(dx=-2600 * o):
        for x, t, n, c, q in ((520, "from memory", "brain", "e01:in one", "d"), (1400, "open book", "book-open", "e01:in the other", "t")): a = P(c, .6); card(x - 340, 230, 680, 560, "w", a, 28, hard=TEAL if q == "t" else SOFT); disc(n, x, 460, 140, a, q); txt(t, x, 720, 64, INK, "head", "c", a)
        person("new", 520, 270, 0.1, 0); b = P("e02:let's give", .9, io); hand("so far", 520, 900, 80, SOFT, "c", V("e02:so far", "e02:so let's", .6)); arrow(880, 520, 1040, 520, b, TEAL, 10, 0, 24); hand("give it the book", 1400, 900, 80, TEAL, "c", P("e02:so let's give", .8))
    if o > 0:
        with grp(dx=2600 * (1 - o)):
            y = K(0.0, ("e03:attaches", 1.0, .9)); person("sam", 480, 460, 340, 1, "calm", .5); gx, gy = lerp(740, 1240, y), lerp(300, 300, y) - 70 * math.sin(math.pi * y); 
            window(900, 190, 890, 640, "a new chat", 1); 
            with grp(gx, gy + 100, z=lerp(1.25, .62, y)): card(gx - 130, gy - 60, 260, 320, "t", P("e03:setup guide"), 14, hard=TEAL); ic("book-open", gx, gy + 60, 120, P("e03:setup guide"), TEAL); txt("setup guide", gx, gy + 210, 36, TEAL, "semi", "c", P("e03:setup guide"))
            chip("on the public website", 480, 760, 44, "d", V("e03:on their website", "e04"), icon="globe"); chip("the same brief", 1600, 340, 42, "a", P("e03:same brief"))
            p = P("e04"); card(950, 520, 790, 240, "y", p, 20, hard=GOLD); [typed(s, 990, 600 + 58 * i, 42, INK, "semi", c, 24, hold=.1) for i, (s, c) in enumerate((("Use only the attached guide,", "e04:use only"), ("and say which section", "e04:and say which"), ("each step comes from.", at("e04:and say which") + 1.0)))]
S3 = [("Move closer to the router.", "2.1"), ("Pick the 5 GHz band for video.", "3"), ("Turn off devices you don't use.", "4.2"), ("The 5 GHz band covers the whole house.", "3"), ("Restart only if there's a problem.", "6")]
def s_guide():
    op = P("e08", .8, io); x0 = 130; card(x0, 180, 980, 700, "w", P("e05", .5), 22, hard=TEAL); txt("Why is my Wi-Fi slow?", x0 + 60, 276, 56, INK, "head", a=P("e05"))
    greys(190, 358, 100, (600, 560, 620, 700, 640), "e05", "e05:the steps now")
    for i, (s, n) in enumerate(S3):
        y = 370 + 100 * i; a = P(at("e05:the steps now") + .22 * i); bad = i == 3; h = P("e06:the five gigahertz") if bad else 0
        if h: marker(x0 + 118, y - 36, 712, 72, h, 0xFFFFE566 if G.t < at("e08:the opposite") else 0xFFF6B9AE)
        num(str(i + 1), x0 + 84, y, "t", a, 58, 58, 32, r=29); txt(s, x0 + 132, y + 14, 36, INK, "semi", a=a); q = P(at("e05:small number") + .12 * i); chip("§ " + n, x0 + 912, y, 32, "a", q, f="semi")
    v = V("e05:restart is gone", "e06"); txt("once a week", 1190, 330, 60, SOFT, "semi", a=v); line(1180, 312, 1190 + tw("once a week", 60, "semi") + 10, 312, v, RED, 7); hand("gone", 1600, 330, 76, TEAL, a=v); w = V("e06:every line has", "e06:then there's"); mark(1450, 470, True, w, 70); txt("looks finished", 1450, 620, 60, INK, "semi", "c", w)
    hand("would you send it?", 1150, 420, 82, RED, a=V("e07:would you", "e08", .7)); guess("e07", 1420, 560)
    if op > 0:
        o2 = P("e09", .6, io)
        with grp(1450, 540, z=lerp(.7, 1, op), a=op * (1 - o2)):
            card(1150, 200, 640, 560, "t", 1, 20, hard=TEAL, spring=False); txt("Setup guide  § 3", 1200, 280, 44, TEAL, "head"); 
            greys(1200, 370, 74, (480, 420, 500, 360, 460), "e08", "e08:is faster-0.5")
            for i, (b, l, c) in enumerate((("5 GHz", "faster, close by", "e08:is faster"), ("2.4 GHz", "reaches further", "e08:reaches further"))): p = P(c); txt(b, 1200, 400 + 150 * i, 60, INK, "head", a=p); txt(l, 1200, 458 + 150 * i, 44, DEEP, "semi", a=p); 
            hand("the opposite!", 1470, 850, 76, RED, "c", P("e08:the opposite", .7))
        if o2 > 0 and G.t < at("e10") + .5:
            z = o2 * (1 - P("e10-0.4", .4))
            with grp(a=z):
                G.c.drawRect(rect(1440, 190, 44, 600), fill(0xFFC9B7A6)); [G.c.drawLine(1440, 190 + 50 * k, 1484, 190 + 50 * k, stroke(0xFFA99480, 3)) for k in range(13)]; ic("music", 1240, 480, 0.1, 0)
                for y, f, am, col_, c, thr, l in ((330, .11, 26, RED, "e09:the high notes", False, "5 GHz"), (610, .032, 48, TEAL, "e09:the bass", True, "2.4 GHz")):
                    p = P(c, .9); pt = skia.Path(); X1 = 1790 if thr else 1470
                    for k in range(0, 121): X = 1150 + (X1 - 1150) * k / 120 * p; dm = 1 if X < 1440 else (.72 if thr else max(0, 1 - (X - 1440) / 26)); Y = y + am * dm * math.sin(X * f - G.t * 5); (pt.moveTo if k == 0 else pt.lineTo)(X, Y)
                    G.c.drawPath(pt, stroke(col_, 7, p)); txt(l, 1150, y - 76, 46, col_, "semi", a=p)
                hand("like music next door", 1470, 880, 64, DEEP, "c", P("e09:music", .8))
        if G.t > at("e10"):
            for i, (s, k, c) in enumerate((("section 3 is real", True, "e10:is real"), ("it's on the topic", True, "e10:right thing"), ("it doesn't say that", False, "e10:it just doesn't"))): mark(1190, 270 + 105 * i, k, P(c), 34); txt(s, 1250, 288 + 105 * i, 50, INK, "semi", a=P(c))
            chip("mistake 3", 1330, 640, 50, "r", P("e11:mistake number"), hard=0xFFE3A79C); hand("looks like proof", 1512, 658, 56, RED, a=P("e11:looks like proof", .8)); txt("A source is only proof", 1150, 770, 54, INK, "head", a=P("e11:a source is")); txt("once you've opened it.", 1150, 836, 54, TEAL, "head", a=P("e11:once you've"))
def s_why():
    v = V("f01", "f02"); disc("book-open", 560, 540, 130, v, "t"); flow(curve(710, 540, 1160, 540), P("f01:still") * v, TEAL, fade=v); disc("file-text", 1320, 540, 130, V("f01:still", "f02"), "r"); hand("how?", 960, 470, 90, RED, "c", V("f01:get it wrong", "f02", .6)); txt("it read the guide", 560, 740, 46, TEAL, "semi", "c", v); txt("and got it wrong", 1320, 740, 46, RED, "semi", "c", V("f01:get it wrong", "f02"))
    txt("the next word", 130, 230, 60, INK, "head", a=P("f02")); s = "The 5 GHz band  "; txt(s, 130, 380, 72, INK, "semi", a=P("f02:it writes")); x0 = 130 + tw(s, 72, "semi"); line(x0, 396, x0 + 380, 396, P("f02:it writes"), SOFT, 6)
    greys(130, 520, 120, (620, 480, 560), "f02", "f02:something that's likely-0.4")
    g = P("f02:your file makes", 1.0, io); W_ = [("is faster nearby", .42, .82, TEAL), ("reaches far", .30, .06, SOFT), ("covers the house", .28, .12, RED)]
    for i, (l, p0, p1, k) in enumerate(W_):
        y = 520 + 120 * i; a = P(at("f02:something that's likely") + .15 * i); txt(l, 130, y + 14, 50, k if k != SOFT else INK, "semi", a=a); v = lerp(p0, p1, g); bar(600, y - 30, 900 * v, 64, a, "tdr"[i], a)
    b = P("f02:your file"); disc("book-open", 1640, 330, 80, b, "t"); txt("your file", 1640, 460, 44, TEAL, "semi", "c", b); arrow(1590, 480, 1390, 520, g, TEAL, 7, -.1); loop(715, 760, 160, 62, P("f02:doesn't lock", .8), RED, 6); hand("still possible", 900, 780, 66, RED, a=P("f02:doesn't lock", .8))
    r = P("f03"); chip("§ 3", 260, 920, 60, "a", r); txt("is written the same way.", 370, 940, 54, INK, "semi", a=P("f03:written in")); ic("receipt", 1180, 918, 90, P("f03:receipt"), SOFT); cross(1180, 918, 48, P(at("f03:receipt") + .3, .4), 10); txt("not a receipt", 1260, 940, 54, RED, "semi", a=P("f03:receipt"))
def s_layers():
    L_ = [("one line", "for anyone", "f04:one line", SOFT, 1), ("a full brief", "fits", "f04:the full brief", AMBER, 2), ("your source", "facts", "f04:the guide fixed", TEAL, 3), ("you", "check", "f04:only sam", INDIGO, 4)]
    head("three layers", 130, 230, 76, cue="f05"); 
    for i, (s, l, c, k, n) in enumerate(L_[1:]):
        y = 400 + 200 * i; a = P(c, .6); w = [1300, 1000, 700][i]; card(960 - w / 2, y - 62, w, 124, "ati"[i], a, 22); txt(s, 960 - w / 2 + 50, y + 18, 54, TONES["ati"[i]][0], "semi", a=a); txt(["fit", "facts", "check"][i], 960 + w / 2 - 50, y + 24, 72, TONES["ati"[i]][0], "head", "r", P(["f05:fit", "f05:facts", "f05:check"][i]))
    r = np.random.default_rng(5); on_ = P(at("f04") - .1)
    for i in range(16):
        u = (G.t * .16 + i / 16) % 1; lane = r.random(); st = [.30, .56, .82, 9][int(r.random() * 3.0)]; x = 960 + (lane - .5) * 620; y = 200 + 800 * u
        if G.t < at("f04:the full brief"): st = 9
        elif G.t < at("f04:the guide fixed"): st = min(st, 9) if st == .30 else 9
        elif G.t < at("f04:only sam"): st = st if st < .6 else 9
        a = on_ * (1 if u < st - .12 else max(0, 1 - (u - st + .12) / .05)) * min(1, u * 12) * min(1, (1 - u) * 10)
        if a > 0: G.c.drawCircle(x, y, 17, fill(RED, a)); cross(x, y, 6, a, 4, WHITE)
    txt("mistakes", 1720, 250, 44, RED, "semi", "c", on_); 
def s_check():
    head("check every line?", 130, 240, 80, cue="g01") if G.t < at("g02") + .3 else None; q = P("g02")
    for i, (s, n, c) in enumerate((("Will anyone rely on it?", "users", "g02:will anyone"), ("What if it's wrong?", "triangle-alert", "g02:what happens"))): x = 130 + 840 * i; card(x, 180, 800, 130, "at"[i], P(c), 22); ic(n, x + 76, 245, 66, P(c), TONES["at"[i]][0]); txt(s, x + 140, 262, 52, INK, "semi", a=P(c))
    if G.t < at("g02") + .3: hand("faster to write it yourself", 130, 890, 76, RED, a=V("g01:you'd be faster", "g02", .9)); hand("so what do you check?", 1000, 890, 76, TEAL, a=V("g01:so what", "g02", .8))
    if G.t < at("g02"): [bar(130, 330 + 62 * i, [1100, 940, 1180, 860, 1020, 1120, 700, 980][i], 24, P(at("g01") + .08 * i), "d", 1, 12, edge=False) or tick(1420, 342 + 62 * i, 18, P(at("g01:every line") + .1 * i), SOFT if G.t < at("g01:you'd be faster") else HAIR, 6) for i in range(8)]
    R_ = [("A slow connection is annoying.", "g03:a slow", "g03:leave it", False, "leave it"), ("Hold the reset button for ten seconds.", "g04", "g04:check it", True, "check it"), ("Our support line is open until eight.", "g05", "g06", True, "check it"), ("Move the router away from thick walls.", "g07", "g07:a quick look", None, "a quick look")]
    e = 1 - P("g08-0.4", .4) * 1
    for i, (s, c, d, ok, l) in enumerate(R_):
        y = 350 + 150 * i; a = P(c) * e; card(130, y, 1180, 122, "w", a, 18, soft=False, hard=HAIR); txt(s, 180, y + 78, 50, INK, "semi", a=a); chip(l, 1560, y + 61, 50, "r" if ok else "t" if ok is False else "y", P(d, .5) * e, w=400); spark(1560, y + 61, d, 190, [TEAL, RED, RED, GOLDD][i])
    guess("g05", 1560, 712)
    if G.t > at("g08"):
        f = 1 - P("g09-0.4", .4); W_ = [("names", "user-round"), ("numbers", "calculator"), ("dates", "calendar-days"), ("prices", "tag"), ("rules", "scroll-text"), ("steps", "list-checks")]
        for i, (s, n) in enumerate(W_): x = 300 + 264 * i; p = P(f"g08:{s}") * f; disc(n, x, 520, 84, p, "r"); txt(s, x, 670, 48, INK, "semi", "c", p)
        hand("nice words, you just edit", 960, 860, 72, TEAL, "c", P("g08:nice words", .8), f); g = P("g09")
        for x, c, l, t, k in ((520, "g09:the two disagree", "they disagree", "now you know where to look", True), (1400, "g09:they agree", "they agree", "it proves nothing", False)):
            a = P(c); card(x - 370, 380, 740, 480, "w", a, 24, hard=TEAL if k else RED); disc("bot", x - 130, 530, 72, a, "t"); disc("bot", x + 130, 530, 72, a, "t" if not k else "i"); txt("=" if not k else "≠", x, 552, 72, INK, "bold", "c", a); txt(l, x, 700, 54, INK, "semi", "c", a); txt(t, x, 780, 44, TEAL if k else RED, "semi", "c", P("g09:where to look" if k else "g09:it proves"))
        ic("file-text", 1400, 440, 0.1, 0); hand("the same old page", 1400, 950, 62, RED, "c", P("g09:same old page", .7))
BT = [("new chat", "plus", "h02", "a clean table", "h02:a clean"), ("web search", "globe", "h03", "things that change", "h03:for anything"), ("attach a file", "paperclip", "h04", "your own document", "h04:your own"), ("voice", "mic", "h05", "your own language", "h05:in your own"), ("thinking mode", "brain", "h06", "plans and sums", "h06:good for plans")]
def s_buttons():
    qz = P("h07", .8, io); pick = 1 if G.t < at("h09") else 2; an = "h08" if pick == 1 else "h10"
    for t_, x_, c_ in (("how to ask", 330, "h01:how to ask"), ("what to check", 1010, "h01:what to check")): v = V(c_, "h01:which button"); mark(x_, 225, True, v, 40); txt(t_, x_ + 70, 245, 62, INK, "semi", a=v)
    head("which button?", 960, 245, 84, INK, "c", "h01:which button", a=1 - P("h02-0.3", .35))
    for i, (n, q, c, l, c2) in enumerate(BT):
        x = 298 + 331 * i; y = lerp(500, 400, qz); a = P(c, .6); act = V(c, BT[i + 1][2] if i < 4 else "h07"); w = wob(i, 4); hit = P(an, .5) if (i == pick and G.t > at("h07")) else 0; dim = 1 - .55 * P(an) * (i != pick) if G.t > at("h07") else 1
        ghost(x - 150, y - 190, 300, 380, P(at("h01") + .1 * i) * (1 - P(at(c) + .2, .3)), 24)
        ic(q, x, y - 20, 110, V(at("h01:which button") + .15 * i, at(c) - .05), HAIR)
        with grp(x, y, dx=w[0], dy=w[1] - 16 * act - 20 * hit, z=1 + .05 * act + .05 * hit, a=dim): card(x - 150, y - 190, 300, 380, "t" if hit > .5 else "w", a, 24, hard=mix(DEEP, TEAL, act)); disc(q, x, y - 62, 72, a, "tiayr"[i]); txt(n, x, y + 72, 40, INK, "semi", "c", a); txt(l, x, y + 128, 29, SOFT, "sans", "c", P(c2)); 
        spark(x, y, an, 260) if i == pick and G.t > at("h07") else None
    hand("check the names and numbers", 1290, 790, 54, RED, "c", V("h05:but read what", "h06", .8)); hand("not for a short email", 1500, 790, 54, SOFT, "c", V("h06:for a short", "h07", .7))
    for c, e, l, ans in (("h07", "h09", "What does a train ticket cost today?", "h08:open the link"), ("h09", None, "Thirty pages. When can I cancel?", "h10:read that")): v = V(c, e); card(330, 690, 1260, 140, "w", v, 28, hard=INDIGO); ic("train-front" if c == "h07" else "scroll-text", 420, 760, 76, v, INDIGO); txt(l, 500, 780, 56, INK, "semi", a=v); hand("then open the link" if c == "h07" else "then read that paragraph yourself", 960, 940, 66, TEAL, "c", V(ans, e, .8))
    guess("h07", 960, 930, "which button?"); guess("h09", 960, 930, "which button?")
def s_table():
    n0 = at("i01"); n = clamp((G.t - at("i02:every question")) * 2.2, 0, 14); fix = P("i04:open a new", .9, io); T0, T1 = 380, 1540
    with grp(dx=-2600 * fix):
        G.c.drawRoundRect(rect(T0, 760, T1 - T0, 34), 10, 10, fill(0xFFC49A6C)); [G.c.drawRect(rect(x, 794, 30, 190), fill(0xFFA97F55)) for x in (T0 + 60, T1 - 90)]
        ck = V("i01", "i03:called the"); h_ = K(7.0, (at("i01") + .6, 9.0, 3.2), ("i01:and at eleven", 11.0, 1.4)); G.c.drawCircle(960, 340, 130 * back(ck), fill(WHITE, ck)); G.c.drawCircle(960, 340, 130 * back(ck), stroke(INK, 7, ck)); [G.c.drawLine(960 + 108 * math.sin(k * math.pi / 6), 340 - 108 * math.cos(k * math.pi / 6), 960 + 118 * math.sin(k * math.pi / 6), 340 - 118 * math.cos(k * math.pi / 6), stroke(SOFT, 5, ck)) for k in range(12)]; an = h_ * math.pi / 6; G.c.drawLine(960, 340, 960 + 64 * math.sin(an), 340 - 64 * math.cos(an), stroke(INK, 11, ck)); an = h_ * 2 * math.pi; G.c.drawLine(960, 340, 960 + 92 * math.sin(an), 340 - 92 * math.cos(an), stroke(TEAL, 7, ck))
        person("sam", 1290, 652, 190, V("i01", "i01:at eleven"), "glad", -.5); soon(450, 670, 260, 88, "i01+1.2", "i01:no brand names+0.1", 8)
        bt = V("i02:an assistant can", "i04"); disc("bot", 1690, 690 + 5 * math.sin(G.t * 1.6), 92, bt, "t");
        r = np.random.default_rng(2); fall = P("i03:fallen off", 1.0, lambda x: clamp(x) ** 2)
        with grp(560, 700, dx=-230 * fall, dy=225 * fall, r=-20 * fall): 
            sq = P("i01:no brand names"); card(450, 670, 260, 88, "y", sq, 8, hard=GOLD); txt("no brand names", 580, 726, 32, INK, "semi", "c", sq); txt("9:00", 580, 650, 30, SOFT, "semi", "c", sq * (1 - P("i02:every question")))
        for i in range(int(n)): x, y = 430 + r.random() * 830, 640 - 38 * (i // 2) + r.random() * 30; an = (r.random() - .5) * 16; p = clamp((n - i)); \
            grp_card(x, y - 260 * (1 - out3(p)), an, "question" if i % 2 == 0 else "answer", i, p)
        v = V("i01:at eleven", "i02"); chip("11:00  ...with a BrandX router", 1130, 700, 38, "r", v); brace(T0, T1, 1010, P("i03:called the context", .8), 22, DEEP, True) if 0 else None
    head("the context window", 960, 240, 88, DEEP, "c", "i03:called the context", a=1 - fix) if G.t > at("i03:called") else None; hand("how much it can look at, at once", 960, 320, 56, SOFT, "c", V("i03:called the context", "i04", .9))
    a = P("i04"); 
    if a > 0:
        o = 1 - P("i05-0.4", .4); y0 = lerp(300, 250, fix); x = lerp(1300, 960, fix) if G.t > at("i04:in five") else 1300; chip("Sum up what we agreed, in 5 points", 960, 220, 46, "t", P("i04:ask for a summary") * o)
        c_ = P("i04:in five"); xx = K(1330.0, ("i04:open a new", 960.0, .9)); 
        with grp(a=o):
            card(xx - 300, 320, 600, 420, "w", c_, 18, hard=TEAL); [(num(str(i + 1), xx - 240, 382 + 74 * i, "t", P(at("i04:in five") + .15 * i), 50, 50, 28, r=25), txt(("no brand names", "home customers", "250 words", "numbered steps", "our own guide")[i], xx - 190, 394 + 74 * i, 40, INK, "semi", a=P(at("i04:in five") + .15 * i))) for i in range(5)]
            if fix > 0: G.c.drawRoundRect(rect(480, 790, 960, 34), 10, 10, fill(0xFFC49A6C, fix)); [G.c.drawRect(rect(x, 824, 30, 150), fill(0xFFA97F55, fix)) for x in (540, 1350)]; hand("a clean table", 1480, 780, 64, TEAL, a=P("i04:on top again", .8))
        if G.t > at("i05"): disc("settings", 520, 520, 130, P("i05"), "t"); soon(760, 380, 960, 230, "i05+0.4", "i05:who you are+0.2", 30); bubble(760, 380, 960, 230, "w", P("i05:who you are")); txt("I work in broadband support.", 820, 470, 50, INK, "semi", a=P("i05:who you are")); txt("Keep answers short and plain.", 820, 540, 50, INK, "semi", a=P("i05:how you like")); hand("save it once", 960, 800, 88, TEAL, "c", P("i05:save it once", .7))
def off_(x): return P("j03:decide", .5, io)
def grp_card(x, y, an, s, i, p):
    with grp(x + 110, y + 40, r=an): card(x, y, 230, 80, "wt"[i % 2], p, 8, soft=False, sw=2.5, spring=False); txt(s, x + 115, y + 52, 32, INK if i % 2 == 0 else TEAL, "semi", "c", p, 0)
def s_private():
    e = 1 - P("j03-0.4", .4); 
    with grp(a=e):
        head("am I allowed to?", 960, 250, 100, INK, "c", "j01:am i allowed"); G.c.drawRoundRect(rect(1180, 380, 560, 480), 30, 30, stroke(TEAL, 5, P("j01"), (20, 16), -G.t * 20)); txt("the chat", 1460, 930, 48, TEAL, "semi", "c", P("j01"))
        g = P("j02:the guide", 1.0, io); x = lerp(330, 1460, g); y = 470 - 90 * math.sin(math.pi * g); disc("book-open", x, lerp(500, 610, g), 90, P("j02"), "t"); txt("public guide", x, lerp(640, 760, g), 44, TEAL, "semi", "c", P("j02")); mark(1640, 480, True, P(at("j02:the guide") + .9), 40)
        t = P("j02:customer tickets"); s = pulse("j02:left the customer", 1.2); bx = 330 + 520 * s; disc("users", bx, 800, 90, P("j02"), "r"); txt("customer tickets", bx, 940, 44, RED, "semi", "c", P("j02")); line(1080, 360, 1080, 900, t, RED, 8, (26, 18)); hand("names, addresses", 640, 815, 58, RED, a=P("j02:there are names", .7) * (1 - s))
    a = P("j03")
    if a > 0:
        o = 1 - P("j05-0.4", .4)
        with grp(a=o):
            card(330, 210, 1260, 170, "w", a, 28, hard=DEEP); fl = V("j03", "j04:about"); disc("message-square-text", 560, 700, 110, fl, "t"); disc("brain", 1360, 700, 110, fl, "i"); flow(curve(690, 700, 1230, 700), fl, TEAL if off_(0) < .5 else HAIR, dots=off_(0) < .5, fade=fl); cross(960, 700, 44, V("j03:decide", "j04:about"), 11); txt("your chats", 560, 870, 46, INK, "semi", "c", fl); txt("the next model", 1360, 870, 46, INK, "semi", "c", fl); txt("Use my chats to train the next model", 390, 312, 48, INK, "semi", a=a); off = P("j03:decide", .5, io); G.c.drawRoundRect(rect(1390, 256, 150, 80), 40, 40, fill(mix(TEAL, 0xFFB9C6C5, off), a)); G.c.drawCircle(lerp(1500, 1430, off), 296, 32, fill(WHITE, a)); cx, cy = K((1700.0, 560.0), ("j03:find it", (1470.0, 330.0), .9)); ic("mouse-pointer", cx, cy, 64, P("j03:find it"), INK)
            for i, (s, k, c) in enumerate((("not used for training", True, "j04:about training"), ("can still be stored for a while", False, "j04:still be stored"), ("no permission to share work data", False, "j04:it doesn't give"))): p = P(c); y = 520 + 140 * i; (mark(420, y, True, p, 40) if k else (G.c.drawCircle(420, y, 40 * p, fill(AMBER)), txt("!", 420, y + 20, 56, WHITE, "bold", "c", p))); txt(s, 500, y + 20, 58, INK, "semi", a=p)
        if G.t > at("j05"): disc("building-2", 560, 470, 130, P("j05"), "t"); txt("the approved one,", 560, 690, 54, INK, "semi", "c", P("j05:approved")); txt("for work", 560, 756, 54, INK, "semi", "c", P("j05:for work")); disc("circle-help", 1360, 470, 130, P("j05:not sure"), "a"); txt("not sure?", 1360, 690, 54, INK, "semi", "c", P("j05:not sure")); txt("ask first", 1360, 756, 54, AMBER, "semi", "c", P("j05:ask first"))
def s_quiz(): quiz([("k02", 1, ["There's a source under every line.", "What do you still have to do?"], "k03", "Open them", [("k03:and read them", "Read the ones that matter."), ("k03:a source can be real", "A source can be real, and still say something else.")], True), ("k04", 2, ["You write a much better prompt.", "What gets better: the fit, or the facts?"], "k05", "Mostly the fit", [("k05:for the facts", "For the facts, give it your source."), ("k05:and then check", "And then check.")], True)])
def s_interview():
    b = lambda s: (s, DEEP, "bold"); n = lambda s: (s, INK, "sans")
    interview("How do you use AI at work?", [("l02:i treat it", [n("I treat it like a "), b("capable new colleague"), n(".")]), ("l02:i start a new", [b("New chat"), n(" for each task. Who, what, context, format.")]), ("l02:if there's a source", [n("If there's a source, "), b("I attach it"), n(".")]), ("l03", [n("I check names, numbers, dates and steps "), b("before I use it"), n(".")]), ("l03:confidential data", [n("Confidential data "), ("stays out", RED, "bold"), n(", unless it's approved.")])], tail=("l04:one time you", "+ one mistake you caught"))
def s_end():
    e = 1 - P("m04-0.4", .4)
    with grp(a=e):
        head("ask three times", 130, 240, 80, cue="m01"); [soon(130 + 560 * i, 300, 520, 420, at("m01") + .4 + .15 * i, c_) for i, c_ in enumerate(("m01:one line+0.2", "m01:then a full+0.2", "m01:then the brief+0.2"))]
        for i, (s, c, t) in enumerate((("one line", "m01:one line", "d"), ("a full brief", "m01:then a full", "a"), ("brief + your source", "m01:then the brief", "t"))): x = 130 + 560 * i; o = wob(i, 4); answer(i, x + o[0], 300 + o[1], 520, 420, P(c, .6), s, t, None); ic("search", x + 420 + o[0], 600 + o[1], 100, P(at("m02:pick one fact") + .2 * i), RED); mark(x + 60 + o[0], 760 + o[1], i > 0, 0)
        hand("one fact in each", 960, 850, 76, RED, "c", P("m02:pick one fact", .8)); hand("you'll never read them the same way again", 960, 960, 66, DEEP, "c", P("m03:you'll never", 1.2))
    if e < 1: router(960, 575, 1.35, P("m04")); head("Leave it on. It's fine.", 960, 860, 110, TEAL, "c", "m04:leave it")
SCENES = [("a01", s_open, "r"), ("b01", s_oneline, "r"), ("b06", s_newcol, "d"), ("c01", s_brief, "r"), ("d01", s_full, "d"), ("e01", s_exam, "r"), ("e05", s_guide, "d"), ("f01", s_why, "r"), ("f04", s_layers, "u"), ("g01", s_check, "r"), ("h01", s_buttons, "d"), ("i01", s_table, "r"), ("j01", s_private, "u"), ("k01", s_quiz, "r"), ("l01", s_interview, "d"), ("m01", s_end, "r")]
