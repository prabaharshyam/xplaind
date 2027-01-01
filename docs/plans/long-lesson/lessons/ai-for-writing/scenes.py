"""AI for writing and summarising: the drawings. The email and the sums are in numbers.py."""
import importlib.util, math, os
import numpy as np, skia
import kit
from kit import *
from common import *
import timeline as TL
_s = importlib.util.spec_from_file_location("nums", os.path.join(TL.DIR, "numbers.py")); N = importlib.util.module_from_spec(_s); _s.loader.exec_module(N)
TITLE = ["AI for writing", "and summarising"]; SUB = "one wrong word, one missing promise"; SIGNS = ["mail", "search", "scissors", "pencil"]; NEXT = "Make, Zapier and Power Automate"
CHAPTERS = dict(a="a good email?", b="the new colleague", c="the exact words", d="number twenty three", e="the three things", f="read it aloud", g="your own sentence", h="shorter", i="there and back", j="forty minutes", k="your turn", l="in an interview", m="try it")
kit.PEOPLE.update(fatima=(0xFFC98F68, 0xFF241A1C, 0xFF8A4B86, "long"), costa=(0xFFE7B893, 0xFF7B7F80, 0xFF33424A, "short"), col2=(0xFFEDC09C, 0xFFB5793B, 0xFF0E7C74, "curly"))
def bot(x, y, r, a, k="t"): disc("bot", x, y + 3 * math.sin(G.t * 2), r, a, k)
def mailwin(x, y, w, h, a, to="Mr Costa"): window(x, y, w, h, "new message", a); txt("To: " + to, x + 50, y + 124, 38, SOFT, "sans", a=a); line(x + 50, y + 150, x + w - 50, y + 150, a, HAIR, 3)
def wrap(s, size, w, f="sans"):
    out, cur = [], ""
    for q in s.split(" "):
        if tw((cur + " " + q).strip(), size, f) > w: out.append(cur); cur = q
        else: cur = (cur + " " + q).strip()
    return out + [cur]
def s_open():
    for _ in on("a01", "a05"):
        sh = P("a02", .8, io); x = lerp(160, 130, sh); mailwin(x, 180, 960, 790, P("a01")); r = np.random.default_rng(4)
        for i in range(11): y = 380 + 50 * i; bar(x + 50, y, 860 * (.5 + .45 * r.random()) if i % 4 != 3 else 300, 18, P("a01:it's friendly", .9), "d", P("a01"), 8, edge=False)
        bx = x + 50 + 430; bar(bx, 380 + 50 * 4, 170, 24, P("a03:one wrong word"), "r", 1, 8, edge=False); loop(bx + 85, 592, 130, 44, P("a03:one wrong word", .8), RED, 9); g = P("a03:one thing missing"); ghost(x + 50, 870, 860, 56, g, 12); hand("?", x + 480, 920, 76, RED, "c", g)
        [chip(s, 1480, 330 + 150 * i, 60, k, V(c, "a02"), icon=n) for i, (s, n, k, c) in enumerate((("friendly", "heart", "t", "a01:it's friendly"), ("clear", "eye", "i", "a01:it's clear"), ("about 100 words", "pen-line", "a", "a01:about a hundred"), ("4 minutes", "timer", "y", "a01:fatima needed")))]; chip("Send", x + 850, 925, 40, "g", P("a01:she could press") * (1 - g)); who("costa", "her most important customer", 1440, 430, 300, "a02:to her most", "sad" if G.t > at("a02:he's been waiting") else "calm", -.4, size=46); q = P("a02:his goods"); ic("package", 1290, 790, 110, q, AMBER); txt("stuck in a port", 1370, 806, 52, AMBER, "semi", a=q); guess("a04", 1440, 920, "how did she find them?")
    for _ in on("a05", "a06"): head("one little trick", 960, 520, 170, TEAL, "c", "a05"); ic("timer", 760, 740, 110, P("a05:and it cost"), SOFT); txt("one minute", 840, 766, 76, INK, "semi", a=P("a05:and it cost"))
    for _ in on("a06"): who("fatima", "Fatima", 420, 480, 340, "a06", "glad", .5); head("3 times as fast", 1230, 440, 130, TEAL, "c", "a06:three times"); txt("and not like a robot", 1230, 560, 70, INK, "semi", "c", P("a06:and none of it"))
def s_desk():
    for _ in on("b01", "b02"):
        who("fatima", "Fatima", 350, 420, 300, "b01", "calm", .5); doc(760, 260, 330, 440, P("b01:there's a meeting"), "the meeting", TEAL, 1, tsize=40); txt("1 hour, every word", 925, 780, 46, TEAL, "semi", "c", P("b01:that took"))
        for i in range(8): p = P(at("b01:and there are forty") + .06 * i); card(1250 + 10 * (i % 3), 640 - 52 * i, 440, 74, "w", p, 10, soft=False, hard=AMBER); ic("mail", 1300 + 10 * (i % 3), 677 - 52 * i, 40, p, AMBER); bar(1350 + 10 * (i % 3), 667 - 52 * i, 290, 18, 1, "d", p, 8, edge=False)
        txt("40 emails", 1470, 780, 46, AMBER, "semi", "c", P("b01:and there are forty"))
    for _ in on("b02", "b04"):
        bot(420, 470, 200, P("b02")); txt("the new colleague", 420, 760, 58, INK, "semi", "c", P("b02:as a new")); rows(820, 270, (("b02:he types", "zap", "t", "types incredibly fast"), ("b02:he never", "moon", "i", "never gets tired"), ("b02:he writes", "pencil", "a", "writes beautifully"), ("b02:and he's never met", "users", "r", "never met a customer")), 150, 62, 56); guess("b03", 960, 930, "what would you give him?")
    for _ in on("b04", "b06"):
        J = (("sum it up", "list", "b04:he can sum"), ("first draft", "pen-line", "b04:he can write"), ("find mistakes", "search", "b04:he can look"), ("shorten", "scissors", "b04:he can make"), ("translate", "globe", "b04:and he can"))
        [thing(n, t, 280 + 340 * i, 360, c, "tiaty"[i] if i < 4 else "i", 100, 46) for i, (t, n, c) in enumerate(J)]; speak("I wasn't sure about this.", 560, 660, "b05:i wasn't sure", "w", "l", 62); strike("I wasn't sure about this.", 613, 752, 62, P("b05:i wasn't sure+1.3", .5)); hand("he'll never say that", 960, 930, 86, RED, "c", P("b05:he writes", 1.0))
    for _ in on("b06"): head("He writes.", 560, 540, 170, TEAL, "c", "b06:so he writes"); head("You sign.", 1380, 540, 170, INK, "c", "b06:but you sign"); hand("Fatima", 1380, 720, 130, INDIGO, "c", P("b06:but you sign+0.5", 1.1)); under(1180, 750, 400, P("b06:but you sign+1.2", .6), INK, 6); bot(560, 740, 90, P("b06:so he writes"))
def s_quote():
    for _ in on("c01", "c03"):
        ic("timer", 620, 420, 200, V("c01", "c01:about nine"), TEAL); txt("1 hour of talking", 1120, 450, 84, INK, "semi", "c", V("c01+0.15", "c01:about nine")); head("9,000 words", 960, 300, 130, INK, "c", "c01:about nine"); speak("Summarise this.", 1700, 380, "c01:summarise", "g", "r", 58); speak(["The team discussed the delay,", "and agreed on next steps."], 220, 560, "c01:the team discussed", "w", "l", 60); mark(1280, 600, False, P("c02:and it's useless"), 54); txt("true, and useless", 750, 860, 60, RED, "semi", "c", P("c02:and it's useless"))
        for i, (t, c) in enumerate((("decisions", "c02:give me"), ("open questions", "c02:the open"), ("who, what, by when", "c02:and who does"))): chip(t, [420, 880, 1420][i], 950, 46, "t", P(c))
    for _ in on("c03", "c06"):
        card(260, 260, 1400, 260, "y", P("c03:and now"), 26, hard=GOLDD); txt("For every date and every number,", 960, 370, 70, INK, "semi", "c", P("c03:for every")); txt("quote the exact words.", 960, 465, 70, INK, "bold", "c", P("c03:quote")); guess("c04", 960, 680, "why is that clever?")
        for _ in on("c05"):
            doc(240, 610, 520, 360, P("c05"), "", TEAL, 7, 8); marker(266, 720, 330, 34, P("c05:search for it"), MARK, .9); disc("search", 660 + 20 * math.sin(G.t * 2), 760 + 14 * math.cos(G.t * 1.6), 66, P("c05:search for it"), "i"); txt("it's there, or it isn't", 830, 740, 64, TEAL, "semi", a=P("c05:and it's either")); txt("a summary? can't search that", 830, 850, 52, SOFT, "semi", a=P("c05:you can't do"))
    for _ in on("c06", "c08"):
        w = P("c07", .5); card(200, 260, 620, 560, "w", P("c06"), 22, hard=TEAL); txt("the summary", 250, 340, 44, SOFT, "semi", a=P("c06")); txt("New containers", 250, 470, 66, INK, "semi", a=P("c06:new containers")); txt("by ", 250, 570, 66, INK, "semi", a=P("c06:by friday")); marker(344, 510, tw("Friday", 66, "bold") + 16, 74, w, 0xFFF9C7BD, 1); txt("Friday", 352, 570, 66, mix(INK, RED, w), "bold", a=P("c06:by friday"))
        card(900, 260, 840, 560, "t", P("c06:the quote"), 22, hard=TEAL); txt("the exact words", 950, 340, 44, TEAL, "semi", a=P("c06:the quote")); txt("“We'll have them,", 950, 470, 62, INK, "semi", a=P("c06:we'll have")); txt("let's say, by the", 950, 560, 62, INK, "semi", a=P("c06:let's say")); marker(944, 598, tw("end of next week.”", 62, "semi") + 12, 70, w, MARK, 1); txt("end of next week.”", 950, 650, 62, INK, "semi", a=P("c06:end of next"))
        arrow(700, 640, 940, 660, w, RED, 9, .3); head("+ 8 days", 960, 960, 110, RED, "c", "c07:it was eight")
    for _ in on("c08"): thing("file-text", "summary alone: never", 560, 420, "c08", "r", 140, 58, RED); thing("search", "with the quote: one look", 1360, 420, "c08:with the quote", "t", 140, 58, TEAL); hand("the best minute of her morning", 960, 880, 100, DEEP, "c", P("c08:the most valuable", 1.1))
def s_pile():
    def pile(x, y, n, a, hot=None, seed=0):
        for i in range(n): p = clamp(a * n * .5 - i * .5) if a < 1 else 1; k = i == hot; card(x + 7 * ((i * 5 + seed) % 4), y - 17 * i, 330, 44, "y" if k else "w", min(a, p), 7, soft=False, spring=False, hard=None, edge=mix(DEEP, PAPER, .3))
    for _ in on("d01", "d02"): pile(780, 860, 38, P("d01", 1.0)); bot(1400, 520, 130, P("d01:she could")); arrow(1130, 520, 1250, 520, P("d01:paste them"), TEAL, 10); txt("all forty at once?", 420, 540, 62, INK, "semi", "c", P("d01:she could"))
    for _ in on("d02", "d04"):
        q0 = V("d02", "d02:when it was at"); [card(395 + 62 * i, 500, 50, 64, "y" if G.t > at("d02:hid one fact") and i == int(9.5 + 8.5 * math.sin((G.t - at("d02:hid one fact")) * 1.9)) else "w", min(q0, P(at("d02") + .05 * i)), 6, soft=False, spring=False) for i in range(19)]; txt("2023: one fact, hidden in a long text", 980, 700, 60, INK, "semi", "c", V("d02:hid one fact", "d02:when it was at"))
        pts = [(0, .93), (.14, .84), (.32, .62), (.5, .53), (.68, .58), (.85, .72), (1, .86)]; X = lambda u: 330 + 1260 * u; Y = lambda v: 860 - 620 * (v - .35) / .65; a = P("d02:when it was at"); line(330, 860, 1620, 860, P("d02"), INK, 5); line(330, 860, 330, 220, P("d02"), INK, 5); txt("found", 300, 250, 46, SOFT, "semi", "r", V("d02", "d03")); pth = skia.Path(); pth.moveTo(X(0), Y(pts[0][1]))
        for (u0, v0), (u1, v1) in zip(pts, pts[1:]): pth.cubicTo(X((u0 + u1) / 2), Y(v0), X((u0 + u1) / 2), Y(v1), X(u1), Y(v1))
        trim(pth, P("d02:when it was at", 3.2, io), TEAL, 12)
        for u, t, c, k in ((0, "beginning", "d02:at the beginning", TEAL), (1, "end", "d02:at the end", TEAL), (.5, "middle", "d02:but in the middle", RED)): G.c.drawCircle(X(u), Y(dict(pts)[u]), 20, fill(k, P(c))); txt(t, X(u), 930, 50, k, "semi", "c", P(c))
        hand("lost in the middle", 960, 340, 96, RED, "c", V("d02:it often got", "d03", .9)); txt("the shape of the 2023 result, not its numbers", 960, 990, 34, SOFT, "sans", "c", V("d02:but in the middle", "d03"))
        for _ in on("d03"): [person(["maria", "sam", "nina", "lucas", "tom"][i], X([0, .28, .5, .72, 1][i]), 330 if i in (0, 4) else 400, 150, P(["d03:who was there", "d03:and the people", "d03:and the people", "d03:and the people", "d03:and who said"][i]), "glad" if i in (0, 4) else "calm") for i in range(5)]
    for _ in on("d04"):
        for _ in on("d04", "d05"):
            s = P("d04", .8, io); pile(lerp(480, 200, s), 620, 19, 1); pile(lerp(480, 620, s), 620, 19, 1, None, 2); txt("20", 380, 720, 62, TEAL, "semi", "c", s); txt("20", 800, 720, 62, TEAL, "semi", "c", s); speak(["List everything that somebody", "promised this customer."], 1060, 260, "d04:list everything", "g", "l", 46); [chip(t, 1180 + 220 * i, 560, 42, "t", P(c)) for i, (t, c) in enumerate((("name", "d04:with the name"), ("date", "d04:the date"), ("the words", "d04:and the exact")))]
        for _ in on("d05"):
            card(330, 230, 1260, 430, "w", P("d05"), 22, hard=GOLDD); num("23", 460, 340, "y", P("d05:number twenty"), 130, 110, 64); who("col2", None, 1460, 350, 170, "d05:a colleague", "glad", -.4); txt("“And of course,", 560, 360, 60, INK, "semi", a=P("d05:and of course")); marker(434, 420, tw("the storage is free for a week.”", 60, "semi") + 12, 72, P("d05:the storage"), MARK, 1); txt("the storage is free for a week.”", 440, 474, 60, INK, "semi", a=P("d05:the storage")); ic("tree-palm", 1460, 530, 110, P("d07:and gone"), TEAL); txt("on holiday", 1460, 625, 40, TEAL, "semi", "c", P("d07:and gone"))
            guess("d06", 960, 800, "was that in the meeting?"); hand("the missing thing", 960, 850, 120, RED, "c", P("d07:and that was the missing", .9)); txt("the customer remembers it", 960, 950, 56, INK, "semi", "c", P("d07:the customer remembers"))
def s_brief():
    for _ in on("e01", "e02"): [thing(n, t, 400 + 560 * i, 440, c, k, 140, 62) for i, (n, t, c, k) in enumerate((("list-checks", "the facts", "e01:the facts", "t"), ("user-round", "the reader", "e01:who's reading", "i"), ("megaphone" if 0 else "calendar", "what's next", "e01:and what should", "a")))]
    for _ in on("e02", "e03"): speak(["We're sorry for the delay, and we'd", "like to offer you 10% off."], 420, 300, "e02:write to a customer", "w", "l", 64, hl=[(1, "10% off", "e02:ten percent", 0xFFF9C7BD)]); bot(300, 500, 90, P("e02:he'll fill")); hand("nobody said that!", 1060, 700, 110, RED, "c", P("e02:in your name", .8)); txt("a gap? he'll fill it.", 960, 860, 62, INK, "semi", "c", P("e02:because if"))
    for _ in on("e03"):
        card(150, 180, 900, 800, "w", P("e03"), 22, hard=DEEP); txt("FACTS", 210, 270, 44, TEAL, "monob", a=P("e03")); F = (("sorry for the delay", "e03:sorry"), ("new date: 14 November", "e03:the new date"), ("one week of free storage", "e03:one week"), ("a phone call, this week", "e03:and a phone")); [G.c.drawCircle(228, 340 + 72 * i, 9, fill(TEAL, P(c))) or txt(t, 260, 356 + 72 * i, 50, INK, "semi", a=P(c)) for i, (t, c) in enumerate(F)]
        txt("READER", 210, 690, 44, INDIGO, "monob", a=P("e04")); txt("annoyed, very little time", 260, 756, 50, INK, "semi", a=P("e04:who's annoyed")); txt("NEXT", 210, 850, 44, AMBER, "monob", a=P("e04:and afterwards")); txt("he picks a time", 260, 916, 50, INK, "semi", a=P("e04:he should pick"))
        who("costa", None, 1420, 320, 220, "e04:is a customer", "sad", -.5); chip("under 150 words", 1420, 520, 50, "w", P("e04:under a hundred")); card(1130, 620, 590, 190, "y", P("e04:use only"), 22, hard=GOLDD); txt("Use only", 1425, 700, 62, INK, "bold", "c", P("e04:use only")); txt("these facts.", 1425, 774, 62, INK, "bold", "c", P("e04:use only")); hand("a guess becomes a draft", 1420, 930, 72, TEAL, "c", P("e05:it turns a guess", .9))
def s_cut():
    L = []; [L.append((l, m, j)) for j, (m, t) in enumerate(N.DRAFT) for l in wrap(t, 33, 1010)]
    rd = {1: "f01:i hope this", 3: "f02:we sincerely", 6: None, 10: "f02:please do not"}; cu = {1: "f04:this goes", 3: "f04:and this", 6: "f04:and this whole", 10: "f04:and this whole+0.5"}
    for _ in on("f01", "f07"):
        k = P("f06", 1.0, io); window(140, 165, 1120, 835, "new message", P("f01")); y = 282
        for l, m, j in L:
            h = 42.5; c = P(cu[j], .8) if m else 0; gone = P("f06", .8, io) if m else 0
            if m and rd[j]: marker(184, y - 31, tw(l, 33), 40, P(rd[j]) * (1 - c), 0xFFF9C7BD, 1)
            if gone < 1: txt(l, 190, y, 33, mix(INK, SOFT, c), "sans", a=P("f01") * (1 - gone), rise=0); line(182, y - 11, 182 + tw(l, 33) + 16, y - 13, c * (1 - gone), RED, 6) if c * (1 - gone) > .01 else None
            y += h * (1 - gone)
        q = V("f01:would you ever", "f02:he's read"); speak(["I hope this email", "finds you well."], 1330, 210, "f01:would you ever", "w", "l", 50, a=q) if q > 0 else None; txt("out loud?", 1550, 466, 60, RED, "semi", "c", V("f01:out loud", "f02:he's read")); q = V("f02:he's read", "f05"); disc("bot", 1550, 330, 84, q, "t"); [ic("mail", 1380 + 68 * i, 200 + 24 * math.sin(G.t * 2 + i), 44, min(q, P(at("f02:he's read") + .1 * i)), SOFT) for i in range(6)]; txt("a million emails", 1550, 480, 52, INK, "semi", "c", V("f02:a million", "f05")); ic("megaphone", 1550, 570, 120, V("f03:read it aloud", "f05"), TEAL); txt("read it aloud", 1550, 690, 56, TEAL, "semi", "c", V("f03:read it aloud", "f05")); guess("f05", 1550, 720, "how many left?"); head("113", 1550, 480, 150, SOFT, "c", "f05:a hundred", a=None) if G.t > at("f05:a hundred") - .1 and G.t < at("f06") - .1 else None; head("74", 1550, 480, 230, TEAL, "c", "f06:seventy four"); txt("words", 1550, 565, 52, SOFT, "semi", "c", P("f05:a hundred")); txt("0 facts lost", 1550, 720, 60, TEAL, "semi", "c", P("f06:there wasn't"))
    for _ in on("f07"):
        card(260, 250, 1400, 260, "t", P("f07"), 24, hard=TEAL); hand("I know that this is your busiest month.", 960, 408, 90, INDIGO, "c", P("f07:i know that", 1.6)); txt("the only line he'll remember", 960, 610, 62, INK, "semi", "c", P("f07:and it's the only"))
        q = P("f08"); [doc(480 + 250 * i, 700, 210, 260, P(at("f08:paste in") + .15 * i), "", INDIGO, 20 + i, 5) for i in range(2)]; arrow(960, 830, 1080, 830, P("f08:write like"), INDIGO, 9); speak("Write like this.", 1110, 770, "f08:write like", "g", "l", 58)
def s_own():
    S = "Please reply me about the invoice which I sended yesterday."
    for _ in on("g01", "g02"): who("fatima", None, 500, 480, 330, "g01", "calm", .5); head("“Is this right?”", 1230, 470, 120, INK, "c", "g01:and you just"); txt("for everybody who writes in a second language", 1230, 600, 44, SOFT, "semi", "c", P("g01:this is for you"))
    for _ in on("g02"):
        card(150, 180, 1620, 170, "w", P("g02"), 20, hard=DEEP); q1 = P("g05:sended"); q2 = P("g05:reply me"); sz = 50; x0 = 200; f1, f2 = G.t > at("g05:yes"), G.t > at("g05:and yes"); w1, w2 = "sent" if f1 else "sended", "reply to me" if f2 else "reply me"; tt = lambda s: font("semi", sz).measureText(s); marker(x0 + tt("Please ") - 5, 244, tt(w2) + 10, 58, q2, MARK, 1); marker(x0 + tt("Please " + w2 + " about the invoice which I ") - 5, 244, tt(w1) + 10, 58, q1, MARK, 1); txt("Please " + ("reply to me" if f2 else "reply me") + " about the invoice which I " + ("sent" if f1 else "sended") + " yesterday.", x0, 286, sz, INK, "semi", a=P("g02:please reply"))
        for _ in on("g02:make this", "g04"):
            speak("Make this more professional.", 1740, 400, "g02:make this", "g", "r", 50); speak(["I am writing to kindly follow up regarding", "the invoice, which was submitted for your", "esteemed consideration."], 180, 560, "g03:i am writing", "w", "l", 56); hand("correct, but not you", 1340, 930, 90, RED, "c", P("g03:but that's not", .9))
        for _ in on("g04"):
            speak(["Show me the mistakes. Tell me why, in", "five words. Don't change anything else."], 1740, 400, "g04:show me", "g", "r", 50)
            for i, (a_, b_, w, c, y_) in enumerate((("sended", "sent", "an irregular verb", "g05:sended", "g05:yes"), ("reply me", "reply to me", "reply needs “to”", "g05:reply me", "g05:and yes"))): p = P(c); y = 620 + 150 * i; card(180, y, 1240, 126, "w", p, 18, hard=INDIGO); txt(a_, 230, y + 82, 54, RED, "semi", a=p); arrow(500, y + 64, 570, y + 64, p, SOFT, 6); txt(b_, 610, y + 82, 54, TEAL, "semi", a=P(at(c) + .6)); txt(w, 950, y + 80, 44, SOFT, "sans", a=P(at(c) + .9)); mark(1510, y + 62, True, P(y_), 44)
            txt("first way: a text", 420, 975, 52, SOFT, "semi", "c", P("g06:you get a text")); txt("second way: you get better", 1130, 975, 56, TEAL, "semi", "c", P("g06:the second way"))
def s_short():
    for _ in on("h01", "h02"): ic("scissors", 960, 480, 320, P("h01"), TEAL); txt("what could go wrong?", 960, 800, 76, INK, "semi", "c", P("h01:what could"))
    for _ in on("h02"):
        g = P("h04", .5); card(170, 200, 1580, 220, "w", P("h02"), 22, hard=DEEP); txt("original", 230, 262, 38, SOFT, "semi", a=P("h02")); xs = 220; sz = 51
        for t, hot, c in (("Return it ", 0, "h02:return it"), ("within 30 days", 1, "h02:within thirty"), (", ", 0, "h02:within thirty"), ("unopened", 1, "h02:unopened"), (", and we'll pay you back.", 0, "h02:and we'll")): w = tw(t, sz, "semi"); marker(xs - 3, 302, w + 6, 66, P("h04:thirty days") if t[0] == "w" else P("h04:and unopened"), MARK, 1) if hot else None; txt(t, xs, 354, sz, INK, "semi", a=P(c)); xs += font("semi", sz).measureText(nice(t, "semi"))
        card(170, 480, 1580, 200, "t", P("h02:and here's the short"), 22, hard=TEAL); txt("short", 230, 542, 38, TEAL, "semi", a=P("h02:and here's the short")); txt("Return it, and we'll pay you back.", 230, 630, 58, INK, "semi", a=P("h02:return it#2")); guess("h03", 1480, 800, "what's the problem?")
        cal = V("h04:somebody comes", "h05"); ic("calendar", 560, 850, 130, cal, RED); txt("March", 560, 960, 46, RED, "semi", "c", cal); ic("package", 960, 850, 130, cal, AMBER); txt("opened", 960, 960, 46, AMBER, "semi", "c", cal); q = P("h05:keep every"); speak("Keep every number, and every condition.", 1700, 740, "h05:keep every", "g", "r", 54); txt("2 before, 2 after", 960, 965, 72, TEAL, "head", "c", P("h05:two before"))
def s_back():
    for _ in on("i01", "i02"): who("fatima", None, 440, 480, 280, "i01", "calm", .5); thing("building-2", "a warehouse in Spain", 1380, 430, "i01:she has to send", "a", 130, 56); arrow(620, 470, 1210, 440, P("i01:she has to send"), TEAL, 9, -.1); txt("but enough to be sure?", 960, 860, 70, RED, "semi", "c", P("i01:but enough"))
    for _ in on("i02", "i05"):
        bot(960 - 420, 250, 76, P("i02:let one tool")); txt("tool one", 540, 390, 44, TEAL, "semi", "c", P("i02:let one tool")); disc("bot", 1380, 250, 76, P("i02:a different tool"), "i"); txt("tool two", 1380, 390, 44, INDIGO, "semi", "c", P("i02:a different tool")); arrow(650, 250, 1270, 250, P("i02:and then give"), SOFT, 9); txt("Spanish", 960, 225, 44, SOFT, "semi", "c", P("i02:and then give"))
        b = P("i04", .5)
        for i, (t0, hot, t1, c, k) in enumerate((("Please send the papers ", "by", " the 14th.", "i03:please send", TEAL), ("Please send the papers ", "from", " the 14th.", "i03:please send the papers#2", INDIGO))): y = 480 + 190 * i; p = P(c); card(330, y, 1260, 150, "w", p, 20, hard=k); x = 390; sz = 62; w0 = font("semi", sz).measureText(t0); w1 = font("semi", sz).measureText(hot); marker(x + w0 - 6, y + 40, w1 + 12, 72, b, MARK if i == 0 else 0xFFF9C7BD, 1); txt(t0, x, y + 96, sz, INK, "semi", a=p); txt(hot, x + w0, y + 96, sz, INK if b < .5 or i == 0 else RED, "semi", a=p); txt(t1, x + w0 + w1, y + 96, sz, INK, "semi", a=p); ic("upload" if i == 0 else "undo-2", 250, y + 75, 70, p, k)
        hand("one tiny word", 960, 950, 100, RED, "c", P("i04:one tiny", .8))
    for _ in on("i05", "i06"):
        mark(430, 330, True, P("i05"), 44); txt("finds a wrong meaning", 510, 352, 62, INK, "semi", a=P("i05")); mark(430, 470, False, P("i05:but it won't"), 44); txt("doesn't hear if it's rude", 510, 492, 62, INK, "semi", a=P("i05:but it won't")); [card(460 + 520 * i, 580, 460, 200, k, P(c), 22) or (txt(t, 690 + 520 * i, 670, 84, TONES[k][0], "head", "c", P(c)), txt(d, 690 + 520 * i, 738, 44, INK, "semi", "c", P(at(c) + .3))) for i, (t, d, c, k) in enumerate((("tú", "for friends", "i05:one's for friends", "a"), ("usted", "for a customer", "i05:and one's", "t")))]; who("ravi" if 0 else "maria", None, 1600, 360, 220, "i05:let somebody", "glad", -.4); txt("important? ask somebody who speaks it", 960, 920, 54, TEAL, "semi", "c", P("i05:let somebody"))
    for _ in on("i06"):
        for i, n in enumerate(("list", "pen-line", "search", "scissors", "globe")): disc(n, 480 + 240 * i, 330, 76, P(at("i06") + .12 * i), "tiaty"[i] if i < 4 else "i")
        head("He writes.", 560, 660, 120, TEAL, "c", "i06:he writes"); head("You look at the little words.", 1200 if 0 else 960, 840, 110, INK, "c", "i06:and you look")
def s_morning():
    B = ((60, 10, "the meeting", "j01:the meeting", "j02:ten minutes"), (45, 15, "the emails", "j01:the emails", "j02:fifteen"), (45, 15, "the writing", "j01:and the writing", "j02:and fifteen"))
    for _ in on("j01", "j05"):
        u = P("j02", .6)
        for i, (b, a_, t, c, c2) in enumerate(B): y = 220 + 190 * i; p = P(c, .8, io); txt(t, 470, y + 62, 54, INK, "semi", "r", P(c)); bar(510, y, 15 * b * p, 88, 1, "d", P(c), 12); bar(510, y, 15 * a_, 88, P(c2, .6), "t", 1, 12); txt(f"{b} min", 510 + 15 * b + 30, y + 62, 54, SOFT, "semi", a=P(c)); txt(f"{a_}", 510 + 15 * a_ / 2, y + 62, 54, TEAL, "bold", "c", P(c2))
        head("2 h 30", 640, 900, 130, SOFT, "c", "j02:two and a half"); arrow(880, 860, 1020, 860, P("j02:into forty"), TEAL, 10); head("40 min", 1270, 900, 150, TEAL, "c", "j02:into forty"); txt("her own guesses", 1270, 970, 40, SOFT, "sans", "c", P("j02:those are"))
        guess("j03", 1610, 560, "writing?"); hand("mostly checking!", 1610, 575, 80, RED, "c", P("j04:most of it", .9))
    for _ in on("j05"):
        [thing(n, t, 400 + 560 * i, 400, c, k, 120, 52) for i, (n, t, c, k) in enumerate((("mail", ["a normal email:", "no need to say"], "j05:for a normal", "t"), ("graduation-cap", ["an exam:", "find the rule"], "j05:for an exam", "a"), ("book", ["your name on it:", "find the rule"], "j05:or something", "i")))]; speak("I had help from an AI with this text.", 480, 700, "j06:one honest", "w", "l", 56); ic("lock", 560, 920, 76, P("j06:and never"), RED); txt("nothing secret, unless your company allows it", 630, 940, 50, RED, "semi", a=P("j06:and never"))
def s_quiz(): quiz([("k02", 1, ["A summary of a long meeting. What do you", "ask for, so you can check it in a minute?"], "k03", "The exact words", ["A quote next to every date and every number."], True), ("k04", 2, ["To keep your own style: “Make this better”,", "or “Show me the mistakes”?"], "k05", "Show me the mistakes", ["Then you decide, and it stays yours."], True)], "Two questions")
def s_inter(): interview("How do you use AI for writing?", [("l02", [("Like a fast new colleague.", TEAL, "semi")]), ("l02:i give it", [("Facts, reader, goal: ", TEAL, "semi"), ("and only those facts.", INK, "sans")]), ("l02:for summaries", [("For summaries, quotes, ", TEAL, "semi"), ("so that I can check them.", INK, "sans")]), ("l03", [("I edit ", TEAL, "semi"), ("until it sounds like me.", INK, "sans")]), ("l03:i compare", [("Every name, number, date and promise ", TEAL, "semi"), ("against the source.", INK, "sans")]), ("l03:because if", [("If I send it, I said it.", TEAL, "semi")])], tail=("l04:about friday", "+ Friday"))
def s_try():
    for _ in on("m01", "m03"):
        doc(260, 200, 620, 760, P("m01:take a long"), "a text you know", TEAL, 9, 15, tsize=44); sm = P("m01:ask for a summary"); card(1040, 200, 640, 400, "w", sm, 20, hard=INDIGO); txt("summary, with quotes", 1090, 280, 44, INDIGO, "semi", a=sm)
        for i in range(3): ok = i < 2; p = P(at("m02:search for three") + .5 * i); txt("“", 1090, 400 + 74 * i, 70, INDIGO, "bold", a=sm); bar(1130, 352 + 74 * i, 440, 26, 1, "d", sm, 8, edge=False); mark(1620, 364 + 74 * i, ok, p, 28); marker(290, 320 + 180 * i, 420, 28, p if ok else 0, MARK, .9)
        hand("sometimes one isn't there", 1360, 760, 76, RED, "c", P("m02:sometimes one", .9))
    for _ in on("m03", "m04"): ic("megaphone", 420, 520, 250, P("m03:read it aloud"), TEAL); card(700, 260, 1040, 520, "w", P("m03"), 16, hard=TEAL); [(txt(t, 760, 360 + 110 * i, 58, INK, "sans", a=P(at("m03") + .2 + .15 * i)), line(740, 342 + 110 * i, 780 + tw(t, 58, "sans"), 338 + 110 * i, P(at("m03:and cross out") + .15 * i, .5), RED, 9) if i in (0, 2) else None) for i, t in enumerate(("I hope you are doing well.", "The meeting moves to Monday.", "Please don't hesitate to reach out.", "See you then."))]
    for _ in on("m04"): who("costa", None, 440, 480, 360, "m04", "glad", .5); speak(["Thank you for", "remembering the storage."], 720, 380, "m04:thank you", "t", "l", 74); txt("after six minutes", 1180, 760, 54, SOFT, "semi", "c", P("m04:he wrote back"))
SCENES = [("a01", s_open, "r"), ("b01", s_desk, "r"), ("c01", s_quote, "d"), ("d01", s_pile, "r"), ("e01", s_brief, "r"), ("f01", s_cut, "d"), ("g01", s_own, "r"), ("h01", s_short, "r"), ("i01", s_back, "d"), ("j01", s_morning, "r"), ("k01", s_quiz, "r"), ("l01", s_inter, "d"), ("m01", s_try, "r")]
