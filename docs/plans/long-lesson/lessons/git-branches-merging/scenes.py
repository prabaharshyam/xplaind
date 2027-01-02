"""Git branches, merging and rebasing: the drawings. Every command, output and id is from session.txt, a real run."""
import math
import numpy as np, skia
import kit
from kit import *
from common import *
from common import quiz, interview, doc, clockface, toggle, editor, codeline, term
import timeline as TL
TITLE = ["Git branches, merging", "and rebasing"]; SUB = "two roads, and a button that means the opposite"; SIGNS = ["git-branch", "git-merge", "history", "triangle-alert"]; NEXT = "Packages and virtual environments"
CHAPTERS = dict(a="her change is gone", b="a sticky note", c="five minutes, or two", d="the fork", e="the knot", f="time travel", g="two versions", h="nobody warned her", i="once more", j="a push with a seat belt", k="the one rule", l="your turn", m="in an interview", n="try it")
WHO = dict(A=("book", "d", "5d189fd"), P1=("priya", "i", "a4e4a78"), P2=("priya", "i", "45f827b"), J=("jonas", "t", "8548aaf"), Q1=("priya", "i", "b182879"), Q2=("priya", "i", "16b8036"), M=("git-merge", "y", ""))
def pic(k, x, y, a, s=1.0, ident=True, who=None, glow=0.0, fade=1.0, tone=None, num_=None):
    """A commit: a photo with a face on it, and its name underneath."""
    if a * fade <= .004: return
    w0, t, i = WHO.get(k, ("camera", "d", "")); w0 = who or w0; t = tone or t
    with grp(x, y, z=s, a=fade):
        with pop(x, y, a, .3, 14):
            G.c.drawRoundRect(rect(x - 84, y - 74, 168, 148), 14, 14, fill(WHITE, 1)); G.c.drawRoundRect(rect(x - 70, y - 60, 140, 104), 8, 8, fill(TONES[t][1])); G.c.drawRoundRect(rect(x - 84, y - 74, 168, 148), 14, 14, stroke(mix(TONES[t][0] if t != "y" else GOLDD, RED, glow), 6 + 4 * glow))
            person(w0, x, y - 8, 88, 1, "calm", ring=False) if w0 in kit.PEOPLE else ic(w0, x, y - 8, 64, 1, TONES[t][0] if t != "y" else INK)
        txt(num_ or i, x, y + 118, 36, TONES[t][0] if t != "y" else INK, "monob", "c", a) if ident and (num_ or i) else None
    log("t", x - 84, y - 74, 168, 148, a * fade)
def road(x0, y0, x1, y1, a, color=DEEP, fade=1.0, w=8):
    """The line from a photo to the one that came before it."""
    dx, dy = x1 - x0, y1 - y0; L = math.hypot(dx, dy) or 1; k0 = 92 / max(abs(dx) / L, .6) / L; line(x0 + dx * k0, y0 + dy * k0, x1 - dx * k0, y1 - dy * k0, a, color, w, fade=fade)
def note(s, x, y, a, tone="y", below=False, size=40, gap=0):
    """A branch: a sticky note with a short line to its photo."""
    if a <= .004: return
    k = 1 if below else -1; yy = y + k * (168 if not below else 196 - gap); w = tw(s, size, "semi") + 50; line(x, y + k * (78 if not below else 130 - gap), x, yy - k * 36, a, GOLDD if tone == "y" else INDIGO, 5)
    with grp(x, yy, r=-1.6): card(x - w / 2, yy - 38, w, 76, tone, a, 6, hard=GOLDD if tone == "y" else INDIGO); txt(s, x, yy + size * .34, size, INK if tone == "y" else INDIGO, "semi", "c", a)
FX = "feature/otp-expiry"
L300 = "OTP_EXPIRY_SECONDS = 300  # changes need security sign-off"; L120 = "OTP_EXPIRY_SECONDS = 120"; GOOD = "OTP_EXPIRY_SECONDS = 120  # changes need security sign-off"
def conflict(y, a, t0=None, show=(1, 1, 1, 1, 1), btn=0.0, hi=None, label=0.0, x=130, w=1660):
    """The file with both versions in it, as the editor shows it."""
    if a <= .004: return
    editor(x, y, w, 500, "config.py", a); c = [0xFF1F4E4B, 0xFF2B3E66]; yy = lambda i: y + 130 + 66 * i
    bt = (show[1], show[3])
    for i, (r0, n, k) in enumerate(((1, 2, 0), (4, 2, 1))):
        r1 = r0 if i == 0 else 4; G.c.drawRect(rect(x + 3, yy(r1) - 46, w - 6, 132), fill(mix(c[k], GOLD, .1 * (hi == i)), bt[i] * a)); G.c.drawRect(rect(x + 7, yy(r1) - 42, w - 14, 124), stroke(GOLD, 6, a)) if hi == i else None
    for i, (t, p, col_) in enumerate((("OTP_LENGTH = 6", show[0], None), ("<<<<<<< HEAD", show[1], 0xFF8FE0B5), (L300, show[1], None), ("=======", show[2], NDIM), (L120, show[3], None), (">>>>>>> a4e4a78 (Shorten OTP expiry to 120 s)", show[4], 0xFFA9C0FF))):
        grey(x + 44, yy(i) - 30, 700 + 120 * (i % 3), 1, .2 * a * (1 - p), 60, 26, i) if p < 1 else None
        txt(t, x + 44, yy(i), 39, col_, "mono", a=p * a, rise=0) if col_ else codeline(t, x + 44, yy(i), 39, p * a)
    marker(x + 44 + 23.4 * 16, yy(5) - 40, 23.4 * 30, 56, label, MARK, .35) if label > 0 else None
    if btn > 0: [chip(t, X, yy(0) - 2, 32, k, btn * a, h=54, r=10) for t, X, k in (("Accept current change", x + 830, "t"), ("Accept incoming change", x + 1270, "i"))]
# ---- a
def s_open():
    o = 1 - P("a03:there are two", .35); mv = P("a01:three hundred becomes", .6)
    with grp(a=o):
        person("priya", 300, 420, 300, P("a01"), "glad" if G.t > at("a02") else "calm", .5); txt("Priya", 300, 640, 56, INK, "semi", "c", P("a01")); editor(560, 230, 1230, 340, "config.py", P("a01:change one")); codeline("OTP_LENGTH = 6", 610, 380, 50, P("a01:change one")); codeline("OTP_EXPIRY_SECONDS = ", 610, 470, 50, P("a01:change one")); cw = font("mono", 50).measureText("m") * 21
        v = G.t > at("a01:a hundred and twenty"); q = pulse("a01:a hundred and twenty", .8); txt("120" if v else "300", 610 + cw, 470 - 10 * q, 50 * (1 + .3 * q), MARK if v else NTEXT, "monob", a=P("a01:change one"), rise=0)
        for i, (t, c) in enumerate((("changed", "a02"), ("saved", "a02:she saves"), ("tested", "a02:she tests"))): p = P(c); mark([600, 1040, 1420][i], 720, True, p, 44); txt(t, [670, 1110, 1490][i], 744, 62, TEAL, "semi", a=p)
        waiting(560, 676, 420, 88, V("a01:change one", "a02"), "?", 16, 54); waiting(1000, 676, 360, 88, V("a01:change one", "a02:she saves"), "?", 16, 54); waiting(1380, 676, 380, 88, V("a01:change one", "a02:she tests"), "?", 16, 54)
        hand("one question from Git", 1170, 900, 92, RED, "c", P("a03", .9))
    if o < 1:
        g = 1 - P("a04-0.3", .35); a = 1 - o
        with grp(a=a * g):
            waiting(560, 185, 800, 90, V("a03:there are two", "a03:which one"), "?", 16, 54); txt("Which one do you want?", 960, 250, 84, INK, "semi", "c", P("a03:which one")); pk = P("a03:and she takes", .5)
            for i, (t, c) in enumerate((("the one on top", "a03:there are two"), ("the one below", "a03:there are two+0.3"))): p = P(c); card(430, 330 + 240 * i, 1060, 200, "y" if i == 0 and pk > .5 else "w", p, 26, hard=GOLDD if i == 0 and pk > .5 else DEEP); txt(t, 960, 452 + 240 * i, 68, INK if i == 0 or pk < .5 else SOFT, "semi", "c", p)
            mx, my = K((1700.0, 850.0), ("a03:and she takes-0.4", (1420.0, 470.0), .7)); ic("mouse-pointer", mx, my, 90, P("a03:and she takes-0.5"), INK); hand("hers, of course", 960, 930, 96, TEAL, "c", P("a03:hers", .8))
        if g < 1: b = 1 - g; q = 1 - P("a06-0.3", .35); waiting(620, 310, 680, 270, V("a04", "a04:the number says"), "?", 24, 130); [head("300", 960, 560, 330, RED, "c", "a04:the number says", a=None) if q >= 1 else txt("300", 960, 560, 330, RED, "head", "c", q)]; txt("her change is gone", 960, 720, 84, INK, "semi", "c", P("a04") * q); guess("a05", 960, 870, "how?") if q >= 1 else None
        if G.t > at("a06") - .3: s = P("a06:one picture", .6); [pic(k, x, y, P(at("a06:one picture") + .15 * i), 1.0, False) for i, (k, x, y) in enumerate((("A", 500, 470), ("J", 860, 400), ("P1", 860, 640), ("M", 1260, 400)))]; [road(x0, y0, x1, y1, P(at("a06:one picture") + .4 + .1 * i)) for i, (x0, y0, x1, y1) in enumerate(((500, 470, 860, 400), (500, 470, 860, 640), (860, 400, 1260, 400)))]; hand("one picture", 960, 930, 110, TEAL, "c", P("a06:so let's draw", .8))
# ---- b
def s_chain():
    nx = P("b03:when you take", .7, io); xs = [330, 680, 1030, 1380]; br = P("b04:it puts", .6); e = 1 - P("b05-0.3", .35)
    with grp(a=e):
        [waiting(xs[i + 1] - 92, 389, 185, 163, V("b01" if i < 2 else "b03", c), "?", 16, 70) for i, c in enumerate(("b01:and every photo", "b01:so you get", "b03:when you take"))]; waiting(920, 250, 220, 86, V("b01:so you get", "b02:and now there's"), "?", 12, 54); waiting(560, 725, 800, 84, V("b02", "b03:a branch isn't"), "?", 16, 54); waiting(250, 800, 1420, 130, V("b04", "b04:git switch"), "?", 20, 70); waiting(1180, 622, 400, 84, V("b04", "b04:it puts"), "?", 12, 54)
        for i, x in enumerate(xs): p = P(at(["b01", "b01:and every photo", "b01:so you get", "b03:when you take"][i])); pic("", x, 470, p, 1.1, True, "camera", num_=f"photo {i + 1}"); road(xs[i - 1], 470, x, 470, p) if i else None
        xm = lerp(1030, 1380, P("b03:the note moves", .7, io)); note("main", xm, 462, P("b02:and now there's"), "y", size=46); note(FX, 1380, 470, br, "i", True)
        txt("= a branch", xm + 110, 312, 52, RED, "semi", a=V("b02:and that's a", "b03:when you take")); txt("no copy of your files", 960, 780, 66, INK, "semi", "c", V("b03:a branch isn't", "b04"))
        card(250, 800, 1420, 130, "n", P("b04:git switch"), 20); txt("$", 300, 882, 52, 0xFF7FD6C6, "monob", a=P("b04:git switch")); typed("git switch -c " + FX, 360, 882, 50, NTEXT, "mono", "b04:git switch", 20, a=P("b04:git switch"), hold=.4)
    if e < 1:
        f = 1 - P("b07-0.3", .35); a = 1 - e
        with grp(a=a * f): pic("", 960, 420, 1, 1.5, False, "camera"); [card(960 + 560 * math.cos(u) * (1 - .0) - 95, 420 + 250 * math.sin(u) * 1.0 - 34, 190, 68, "yit"[i % 3], P(at("b05:so if you") + .1 * i), 6, hard=[GOLDD, INDIGO, TEAL][i % 3]) or txt(f"branch {i + 1}", 960 + 560 * math.cos(u), 420 + 250 * math.sin(u) + 13, 38, INK, "semi", "c", P(at("b05:so if you") + .1 * i)) for i, u in enumerate(np.linspace(0, 2 * math.pi, 11)[:10] + .3)]; guess("b05", 960, 860, "how much bigger?"); hand("ten sticky notes, that's all", 960, 880, 104, TEAL, "c", P("b06", .9))
        if f < 1: b = a * (1 - f); [(soon(130 + 570 * i, 220, 520, 330, "b07", at(c), 26), card(130 + 570 * i, 220, 520, 330, "w", P(c), 26, hard=INDIGO), disc(n, 390 + 570 * i, 340, 76, P(c), "i"), txt(t, 390 + 570 * i, 490, 50, INK, "semi", "c", P(c))) for i, (t, n, c) in enumerate((("a new feature", "sparkles", "b07:for a new"), ("a small fix", "wrench", "b07:for a small"), ("just to try", "lightbulb", "b07:or just")))]; p = P("b07:and main stays"); waiting(360, 680, 1200, 190, V("b07", "b07:and main stays"), "?", 20, 70); card(360, 680, 1200, 190, "y", p, 20, hard=GOLDD); txt("main", 430, 800, 80, INK, "semi", a=p); arrow(660, 775, 800, 775, P("b07:main is what"), INK, 9); disc("users", 900, 775, 62, P("b07:main is what"), "t"); txt("your customers", 990, 797, 62, INK, "semi", a=P("b07:main is what"))
# ---- c
def s_bank():
    o = P("c02", .6, io); G.c.drawRoundRect(rect(200, 180, 460, 780), 46, 46, fill(WHITE, P("c01"))); G.c.drawRoundRect(rect(200, 180, 460, 780), 46, 46, stroke(INK, 7, P("c01"))); log("t", 200, 180, 460, 780, P("c01")); ic("landmark", 430, 310, 110, P("c01+0.6"), DEEP); txt("log in", 430, 440, 52, INK, "semi", "c", V("c01:when you log", "c01:you get a code")); bar(250, 490, 360, 70, 1, "d", V("c01:when you log", "c01:you get a code"), 14); txt("your code", 430, 450, 46, SOFT, "semi", "c", P("c01:you get a code")); [(card(236 + 66 * i, 490, 58, 84, "t", P(at("c01:you get a code") + .08 * i), 10, soft=False), txt(d, 265 + 66 * i, 552, 54, TEAL, "monob", "c", P(at("c01:you get a code") + .08 * i))) for i, d in enumerate("407193")]
    waiting(830, 240, 560, 120, V("c01", "c01:five minutes"), "?", 20, 70); waiting(830, 385, 780, 120, V("c01", "c01:three hundred"), "?", 20, 70); waiting(830, 590, 640, 136, V("c01", "c02:the security"), "?", 20, 70); waiting(830, 755, 860, 150, V("c02", "c02:a hundred"), "?", 20, 70); grey(250, 720, 360, 4, P("c01+0.6"), 56, 24, 1)
    left = 1 - ((G.t - at("c01:that code is")) / 9 if G.t < at("c02") else (G.t - at("c02")) / 7); bar(250, 640, 360, 24, 1, "d", P("c01:that code is"), 12); bar(250, 640, 360 * clamp(left), 24, 1, "r" if o > .5 else "t", P("c01:that code is"), 12)
    txt("5 minutes", 830, 340, 110, INK, "head", a=P("c01:five minutes") * (1 - .6 * o)); head("300 seconds", 830, 480, 130, TEAL, cue="c01:three hundred", a=None if o == 0 else 1 - .6 * o); line(820, 440, 1620, 440, o, RED, 12); ic("shield", 890, 660, 130, P("c02:the security"), INDIGO); txt("“too long”", 990, 682, 72, INDIGO, "semi", a=P("c02:that's too")); head("120 seconds", 830, 880, 170, RED, cue="c02:a hundred")
GA = (330, 400)
def s_work():
    a = P("c03"); pic("A", 330, 400, a); z = P("c04", .7, io); note("main", 330, 400, a); xx = K(330, ("c03:that's one commit", 760, .7), ("c03:commit number", 1190, .7)); note(FX, xx, 400 if 0 else lerp(400, 640, clamp((xx - 330) / 430)), P("c03:she makes"), "i", True, gap=48 * clamp((xx - 330) / 430))
    waiting(676, 566, 168, 148, V("c03", "c03:that's one commit"), "?", 14, 64); waiting(1106, 566, 168, 148, V("c03", "c03:commit number"), "?", 14, 64); waiting(1250, 190, 540, 230, V("c04", "c05"), "?", 20, 70)
    p1, p2 = P("c03:that's one commit"), P("c03:commit number"); road(330, 400, 760, 640, p1, INDIGO); pic("P1", 760, 640, p1, ident=False); road(760, 640, 1190, 640, p2, INDIGO); pic("P2", 1190, 640, p2, ident=False); txt("300 → 120", 760, 540, 50, INDIGO, "semi", "c", p1); txt("the test, too", 1190, 540, 50, INDIGO, "semi", "c", p2)
    txt("still where it was", 480, 250, 54, GOLDD, "semi", a=V("c04:main is still", "c05")); q = P("c05"); card(1250, 190, 540, 230, "w", q, 20, hard=TEAL); ic("git-pull-request", 1330, 270, 76, q, TEAL); txt("pull request", 1390, 288, 54, TEAL, "semi", a=P("c05:and opens")); txt("please have a look", 1300, 372, 46, INK, "semi", a=P("c05:please")); ic("hourglass", 1560, 760, 130 + 6 * math.sin(G.t * 3), P("c05:and now she"), SOFT)
# ---- d
def fork(a=1.0, j=1.0, y0=330, y1=640, ids=True, notes=True, x=(330, 760, 1190), s=1.0):
    pic("A", x[0], y0, a, s, ids); road(x[0], y0, x[1], y1, a, INDIGO); pic("P1", x[1], y1, a, s, ids); road(x[1], y1, x[2], y1, a, INDIGO); pic("P2", x[2], y1, a, s, ids); road(x[0], y0, x[1], y0, j, TEAL); pic("J", x[1], y0, j, s, ids)
def s_fork():
    o = 1 - P("d04-0.3", .35)
    with grp(a=o):
        jx = K(330, ("d02:and that goes", 760, .7)); q = P("d02:and that goes"); fork(1, q, ids=False); note("main", jx, 330, 1); note(FX, 1190, 640, 1, "i", True, gap=48); z = 1 - P("d03-0.2", .4); person("jonas", 1060, 290, 190, P("d01:her colleague"), "glad", -.4, ring=True) if z > 0 else None
        waiting(1180, 190, 610, 220, V("d01", "d02:he doesn't"), "?", 20, 70); waiting(676, 256, 168, 148, V("d01", "d02:and that goes"), "?", 14, 64); waiting(170, 840, 620, 100, V("d02", "d03:it's a fork"), "?", 16, 54)
        with grp(a=1): card(1180, 190, 610, 220, "w", P("d02:he doesn't") , 18, hard=TEAL); txt("the number: the same", 1215, 270, 46, SOFT, "semi", a=P("d02:he doesn't")); txt("# changes need security", 1215, 330, 36, TEAL, "mono", a=P("d02:changes need")); txt("  sign-off", 1215, 376, 36, TEAL, "mono", a=P("d02:changes need"))
        hand("a fork in the road", 470, 905, 92, RED, "c", P("d03:it's a fork", .9)); loop(330, 330, 130, 120, P("d03:both of them", .8), RED, 8)
    if o < 1:
        a = 1 - o; k = P("d05", .7, io)
        with grp(960, 500, dy=-150 * k, z=lerp(1, .68, k), a=a):
            term(130, 200, 1660, 600, [("d04", "git log --oneline --graph --all", "$"), ("d04:there's the fork", "* 45f827b Update OTP expiry test", "o"), ("d04:there's the fork+0.2", "* a4e4a78 Shorten OTP expiry to 120 s", "o"), ("d04:there's the fork+0.4", "| * 8548aaf Note security policy on OTP expiry", "o"), ("d04:there's the fork+0.6", "|/", "o"), ("d04:there's the fork+0.8", "* 5d189fd Add login service", "o")], "terminal", 1, 46, 1.62)
            [grey(176, 372 + 74.5 * i, 900, 1, .2 * V("d04", c), 60, 24, i) for i, c in enumerate(("d04:there's the fork", "d04:there's the fork", "d04:there's the fork", "d04:there's the fork", "d04:there's the fork"))]
            for c, r0, n, t in (("d04:two commits", 1, 2, INDIGO), ("d04:one on the", 3, 1, TEAL), ("d04:and the one", 5, 1, GOLDD)): p = P(c); yy = 264 + 62 + 74.5 * r0; line(1560, yy - 50, 1560, yy + 74.5 * (n - 1) + 14, p, mix(t, WHITE, .35), 14); txt(["Priya", "Jonas", "both"][[1, 3, 5].index(r0)], 1600, yy + 37 * (n - 1) - 4, 46, mix(t, WHITE, .5), "semi", a=p)
        txt("completely normal", 960, 720, 84, TEAL, "semi", "c", P("d05:it's completely") * (1 - P("d05:and there are", .3))); [chip(t, 560 + 800 * i, 800, 92, "ti"[i], P(at("d05:and there are") + .3 * i), icon=n, w=560, h=170) for i, (t, n) in enumerate((("merge", "git-merge"), ("rebase", "history")))]
# ---- e
def s_merge():
    ff = P("e03-0.1", .5) * (1 - P("e04-0.3", .4)); back = P("e03", .1); kn = P("e05:so it needs", .6) if back > .5 else 1; m = P("e01:with a new") * kn
    with grp(a=1 - ff):
        fork(P("e01"), P("e01"), 330, 640, False, x=(330, 760, 1190)); road(760, 330, 1560, 480, P("e01:and ties") * kn, TEAL, w=8); road(1190, 640, 1560, 480, P("e01:and ties+0.2") * kn, INDIGO); pic("M", 1560, 480, m, 1.15, False); note("main", K(760, ("e01:with a new+0.4", 1560, .8), ("e03:that's called", 760, .1), ("e05:so it needs+0.3", 1560, .8)), K(330, ("e01:with a new+0.4", 470, .8), ("e03:that's called", 330, .1), ("e05:so it needs+0.3", 470, .8)), 1); [txt(t, 1560, 700 + 62 * i, 50, [TEAL, INDIGO][i], "semi", "c", P(at("e01:that one has") + .2 * i) * (1 - P("e02", .3))) for i, t in enumerate(("parent 1: Jonas", "parent 2: Priya"))]
        waiting(1463, 395, 194, 170, V("e01", "e01:with a new"), "?", 16, 70); waiting(1330, 655, 460, 124, V("e01", "e01:that one has"), "?", 16, 60); waiting(745, 856, 380, 88, V("e02", "e02:nothing gets lost"), "?", 16, 50); waiting(1195, 856, 560, 88, V("e02", "e02:in the picture"), "?", 16, 50); waiting(1463, 395, 194, 170, V("e04", "e05:so it needs"), "?", 16, 70); waiting(520, 845, 700, 110, V("e06", "e06:it only adds"), "?", 16, 60)
        for i, (t, c) in enumerate((("nothing changed", "e02"), ("nothing lost", "e02:nothing gets lost"), ("two roads, forever", "e02:in the picture"))): p = V(c, "e03"); mark([250, 790, 1240][i], 900, True, p, 36); txt(t, [305, 845, 1295][i], 918, 50, TEAL, "semi", a=p)
        guess("e04", 960, 920, "a fast forward?"); hand("no: main has moved", 700, 920, 88, RED, "c", V("e05", "e06", .8)); loop(760, 330, 125, 115, V("e05:jonas was", "e06"), RED, 8); hand("it only adds", 860, 930, 104, TEAL, "c", P("e06:it only adds", .8))
    with grp(a=ff):
        if ff > 0: [pic(k, x, 480, 1, 1.1, False) for k, x in (("A", 400), ("P1", 840), ("P2", 1280))]; road(400, 480, 840, 480, 1, INDIGO); road(840, 480, 1280, 480, 1, INDIGO); note("main", K(400, ("e03:then git just", 1280, 1.0)), 470, 1, size=46); waiting(500, 680, 920, 150, V("e03", "e03:that's called"), "?", 20, 70); waiting(600, 848, 720, 74, V("e03", "e03:no knot"), "?", 16, 48); head("fast forward", 960, 800, 150, TEAL, "c", "e03:that's called"); txt("no knot, no new commit", 960, 900, 62, INK, "semi", "c", P("e03:no knot"))
# ---- f
def s_rebase():
    o = P("f02-0.3", .4); tt = (G.t - at("f01")) * -3
    with grp(a=1 - o): clockface(960, 430, 230, tt % 12, (tt * 60) % 60, P("f01")); head("rebase", 960, 860, 200, INDIGO, "c", "f01:is called")
    if o > 0:
        e = 1 - P("f05-0.3", .35)
        with grp(a=o * e):
            up = P("f02:and puts them", .8, io); dn1 = P("f02:and then it puts", .8, io); dn2 = P("f02:one after the", .8, io); nm = P("f04:but look", .5); pic("A", 330, 440, 1, ident=False); pic("J", 740, 440, 1, ident=False); road(330, 440, 740, 440, 1, TEAL)
            x1, y1 = lerp(lerp(740, 1000, up), 1150, dn1), lerp(lerp(760, 800, up), 440, dn1); x2, y2 = lerp(lerp(1150, 1400, up), 1560, dn2), lerp(lerp(760, 800, up), 440, dn2); road(330, 440, 740, 760, 1 - up, INDIGO); road(740, 760, 1150, 760, 1 - up, INDIGO); road(740, 440, 1150, 440, P("f02:and then it puts+0.5"), INDIGO); road(1150, 440, 1560, 440, P("f02:one after the+0.5"), INDIGO)
            waiting(1066, 366, 168, 148, V("f02", "f02:and then it puts"), "?", 14, 64); waiting(1476, 366, 168, 148, V("f02", "f02:one after the"), "?", 14, 64); waiting(420, 770, 640, 110, V("f03", "f03:one straight"), "?", 16, 60); waiting(330, 720, 620, 200, V("f04", "f04:before"), "?", 20, 70); waiting(1090, 720, 620, 200, V("f04", "f04:now it's"), "?", 20, 70)
            re = P("f04:now it's called", .6); pic("P1", x1, y1, 1, ident=False, glow=.0, tone="i" if re < .5 else "a"); pic("P2", x2, y2, 1, ident=False, tone="i" if re < .5 else "a"); note("main", 740, 440, 1); hx = K(1150, ("f02:then it moves", 740, .7), ("f02:and then it puts+0.4", 1150, .6), ("f02:one after the+0.4", 1560, .6)); hy = K(760, ("f02:then it moves", 440, .7)); note(FX, hx, hy, 1, "i", True, 36, gap=48)
            hand("one straight line", 740, 840, 92, TEAL, "c", V("f03:one straight", "f04", .9)); q = P("f04:before"); card(330, 720, 620, 200, "w", q, 20, hard=INDIGO); txt("before", 370, 790, 42, SOFT, "semi", a=q); waiting(370, 808, 320, 84, V("f04:before", "f04:a four"), "?", 14, 50); txt("a4e4a78", 370, 872, 76, INDIGO, "monob", a=P("f04:a four")); arrow(970, 820, 1070, 820, P("f04:now it's"), INK, 9); card(1090, 720, 620, 200, "a", P("f04:now it's"), 20, hard=AMBER); txt("now", 1130, 790, 42, SOFT, "semi", a=P("f04:now it's")); waiting(1130, 808, 320, 84, V("f04:now it's", "f04:b one"), "?", 14, 50); txt("b182879", 1130, 872, 76, AMBER, "monob", a=P("f04:b one"))
        if e < 1:
            k = P("f06", .6, io); b = 1 - e
            with grp(960, 460, dy=-110 * k, z=lerp(1, .78, k), a=b):
                for i, (t, v, n, c, tn) in enumerate((("merge", "adds to the story", "git-merge", "f05:so a merge", "t"), ("rebase", "rewrites the story", "history", "f05:and a rebase", "i"))): x = 130 + 860 * i; p = P(c); soon(x, 220, 800, 520, "f05", at(c), 30); card(x, 220, 800, 520, tn, p, 30, hard=TONES[tn][0]); ic(n, x + 400, 350, 140, p, TONES[tn][0]); txt(t, x + 400, 520, 110, TONES[tn][0], "head", "c", p); txt(v, x + 400, 640, 66, INK, "semi", "c", p)
            waiting(360, 830, 1200, 120, V("f05", "f06"), "?", 20, 70); lock = P("f06"); txt("nobody else has it, so she may", 960, 790, 62, INK, "semi", "c", V("f06", "f06:she types")); card(360, 800, 1200, 140, "n", P("f06:she types"), 20); txt("$", 420, 890, 60, 0xFF7FD6C6, "monob", a=P("f06:she types")); typed("git rebase origin/main", 490, 890, 60, NTEXT, "mono", "f06:git rebase", 18, a=P("f06:she types"), hold=9)
# ---- g
def s_conflict():
    o = 1 - P("g03-0.3", .35)
    with grp(a=o): term(130, 200, 1660, 340, [("g01", "git rebase origin/main", "$"), ("g01:conflict", "CONFLICT (content): Merge conflict in config.py", "r")], "terminal", P("g01"), 50, 1.7); waiting(580, 600, 760, 120, V("g01", "g02:but it isn't"), "?", 20, 70); waiting(475, 775, 170, 170, V("g01", "g02:two people"), "?", 85, 70); waiting(1275, 775, 170, 170, V("g01", "g02:two people"), "?", 85, 70); txt("not an error", 960, 690, 110, TEAL, "head", "c", P("g02:but it isn't")); [person(w, 560 + 800 * i, 860, 170, P(at("g02:two people") + .2 * i), "calm", .5 - i) for i, w in enumerate(("priya", "jonas"))]; txt("one line, two people", 960, 880, 52, INK, "semi", "c", P("g02:two people"))
    if o < 1:
        z = P("g07:and now think", .7, io); g8 = P("g08-0.3", .35)
        with grp(960, 440, dy=-60 * z, z=lerp(1, .6, z), a=P("g03+0.05", .4) * (1 - g8)): conflict(190, 1, show=(1, P("g03:there are arrows"), P("g03:a line in"), P("g03:and arrows") if 0 else P("g03:a line in+0.4"), P("g03:and arrows")), btn=P("g05:and her editor"), hi=0 if at("g05:accept current") < G.t < at("g05:or accept") else 1 if at("g05:or accept") < G.t < at("g05:she thinks") else None)
        with grp(a=(1 - o) * (1 - z) * (1 - g8)):
            waiting(600, 750, 720, 84, V("g03", "g03:above the line"), "?", 16, 54); waiting(1290, 750, 260, 84, V("g04", "g04:below"), "?", 16, 54); waiting(470, 760, 1150, 150, V("g05", "g05:i'm on my"), "?", 20, 70); waiting(235, 765, 190, 190, V("g05", "g05:she thinks"), "?", 95, 70)
            lp = V("g04:on top", "g05"); txt("300, with the comment", 560, 810, 62, 0xFF1F7A74, "semi", "c", lp); txt("120", 1420, 810, 62, INDIGO, "semi", "c", V("g04:below", "g05")); txt("two versions, one file", 960, 810, 62, INK, "semi", "c", V("g03:above the line", "g04")); person("priya", 330, 860, 190, P("g05:she thinks"), "glad", .5); bubble(470, 760, 1150, 150, "w", P("g05:i'm on my")); txt("I'm on my branch. So current is mine.", 520, 856, 56, INK, "semi", a=P("g05:i'm on my")); guess("g06", 960, 1000, "which one is hers?")
        if g8 < 1 and z < 1: hand("hers: the bottom one", 960, 1012, 92, INDIGO, "c", P("g07", .8) * (1 - z))
        if z > 0 and g8 < 1:
            a = z * (1 - g8)
            with grp(a=a): pic("A", 420, 800, a, .9, False); pic("J", 800, 800, a, .9, False); road(420, 800, 800, 800, a, TEAL); loop(800, 800, 120, 110, P("g07:git is standing", .8), RED, 8); txt("Git stands here", 800, 960, 50, RED, "semi", "c", P("g07:git is standing")); waiting(1486, 734, 150, 132, V("g07:and now think", "g07:and her commit"), "?", 14, 60); cx = K(1560, ("g07:and her commit", 1230, 1.0)); pic("P1", cx, 800, P("g07:and her commit"), .9, False); arrow(cx - 110, 800, 930, 800, P("g07:and her commit+0.6"), INDIGO, 9); txt("coming in", 1230, 960, 50, INDIGO, "semi", "c", P("g07:that's coming"))
        if g8 > 0:
            k = P("g09-0.1", .4); waiting(990, 200, 800, 560, V("g08", "g08:in a rebase"), "?", 28, 140); waiting(500, 815, 920, 120, V("g08", "g08:and the sides"), "?", 20, 70)
            for i, (t, c, top, bot) in enumerate((("merge", "g08", ("yours", "t"), ("theirs", "d")), ("rebase", "g08:in a rebase", ("theirs", "d"), ("yours", "t")))):
                x = 130 + 860 * i; p = P(c) if i else P("g08+0.05", .45); card(x, 200, 800, 560, "w", p, 28, hard=[TEAL, INDIGO][i]); txt(t, x + 400, 300, 76, [TEAL, INDIGO][i], "head", "c", p)
                sw = P("g08:it's the other", .9, io) if i else 1
                for j, (l, tn) in enumerate((top, bot)): yy = 350 + 200 * j; yy = lerp(350 + 200 * (1 - j), yy, sw) if i else yy; card(x + 60, yy, 680, 160, tn, p, 18, soft=False, hard=TONES[tn][0]); txt(l, x + 400, yy + 104, 72, TEAL if tn == "t" else SOFT, "semi", "c", p)
            hand("the sides have swapped", 960, 900, 110, RED, "c", V("g08:and the sides", "g09", .9)); txt("she kept “mine”, and got Jonas's", 960, 900, 78, RED, "semi", "c", k)
# ---- h
def s_silent():
    o = 1 - P("h06-0.3", .35)
    with grp(a=o):
        txt("we tried it, with a real project", 960, 560, 100, INK, "head", "c", V("h01", "h01:you take-0.2")); term(130, 190, 1100, 560, [("h01:you take", "git rebase --continue", "$"), ("h01:git says", "Successfully rebased and updated", "g"), ("h01:git says+0.2", f"refs/heads/{FX}.", "g"), ("h02", "git log --oneline", "$"), ("h02:her first", "4219a1e Update OTP expiry test", "o"), ("h02:her first+0.2", "8548aaf Note security policy", "o"), ("h02:her first+0.4", "5d189fd Add login service", "o")], "terminal", P("h01:you take-0.3"), 40, 1.6)
        [grey(176, 352 + 64 * i, 760, 1, .2 * V("h01:you take", c), 60, 24, i) for i, c in enumerate(('h01:git says', 'h01:git says', 'h02'))]; [grey(176, 544 + 64 * i, 760, 1, .2 * V("h01:you take", "h02:her first"), 60, 24, i + 3) for i in range(3)]; waiting(1290, 232, 440, 92, V("h01:you take", "h01:no warning"), "?", 16, 54); waiting(1390, 315, 240, 206, V("h02", "h02:her first"), "?", 16, 80); waiting(240, 800, 360, 160, V("h02", "h03"), "?", 20, 70)
        hand("no warning at all", 1510, 300, 78, RED, "c", V("h01:no warning", "h02", .8)); q = P("h02:her first"); pic("P1", 1510, 400, q, 1.3, True, fade=1 - .72 * P("h02:so git dropped")); cross(1510, 390, 90, P("h02:so git dropped"), 14)
        head("300", 420, 940, 170, RED, "c", "h03", a=None) if G.t < at("h05") - .2 else None; guess("h04", 1100, 870, "her second commit?"); p = P("h05"); card(330, 800, 1260, 170, "r", P("h05:so it turns") if 0 else p, 22, hard=RED); ic("siren", 430, 885, 90, p, RED); waiting(530, 826, 560, 112, V("h05", "h05:it expects"), "?", 16, 60); txt("the test expects 120", 530, 868, 54, INK, "semi", a=P("h05:it expects")); txt("and finds 300", 530, 934, 54, RED, "semi", a=P("h05:and it finds")); mark(1500, 885, False, P("h05:so it turns"), 50)
    if o < 1: a = 1 - o; conflict(190, a, label=P("h06:behind the arrows", .7)); waiting(430, 738, 260, 84, V("h06", "h06:mine"), "?", 16, 54); waiting(990, 738, 260, 84, V("h06", "h06:theirs"), "?", 16, 54); waiting(600, 850, 720, 110, V("h06", "h06:read the label"), "?", 16, 60); [(txt(t, 560 + 560 * i, 800, 72, SOFT, "semi", "c", P(c)), line(560 + 560 * i - 130, 776, 560 + 560 * i + 130, 776, P(at("h06:read the label")), RED, 9)) for i, (t, c) in enumerate((("“mine”", "h06:mine"), ("“theirs”", "h06:theirs")))]; hand("read the label", 960, 940, 120, TEAL, "c", P("h06:read the label", .8))
# ---- i
def s_again():
    o = 1 - P("i02-0.3", .35)
    with grp(a=o): head("lost?", 960, 400, 190, INK, "c", "i01:so let's"); hand("there's always a way out", 960, 610, 104, TEAL, "c", V("i01:there's always", "i01:git rebase", .9)); waiting(330, 520, 1260, 180, V("i01:so let's", "i01:there's always"), "?", 20, 70); waiting(500, 792, 900, 100, V("i01:git rebase", "i01:and everything's"), "?", 16, 54); card(330, 520, 1260, 180, "n", P("i01:git rebase"), 22); txt("$", 400, 634, 72, 0xFF7FD6C6, "monob", a=P("i01:git rebase")); typed("git rebase --abort", 480, 634, 72, NTEXT, "mono", "i01:git rebase", 18, a=P("i01:git rebase"), hold=.3); ic("undo-2", 560, 840, 110, P("i01:and everything's"), TEAL); txt("everything back as it was", 660, 862, 68, TEAL, "semi", a=P("i01:and everything's"))
    if o < 1:
        a = P("i02+0.05", .4); f = P("i05", .5, io); e = 1 - P("i06-0.3", .35)
        with grp(a=a * e):
            conflict(190, 1 - f, hi=0 if at("i03:but jonas") < G.t < at("i03:so which") else 1 if at("i03:her number") < G.t < at("i03:but jonas") else None, btn=P("i03:so which")); waiting(270, 765, 520, 80, V("i02", "i03:her number"), "?", 16, 54); waiting(1130, 765, 540, 80, V("i02", "i03:but jonas"), "?", 16, 54); txt("her number: right", 530, 820, 62, INDIGO, "semi", "c", P("i03:her number") * (1 - f)); txt("his comment: right", 1400, 820, 62, TEAL, "semi", "c", P("i03:but jonas") * (1 - f)); guess("i04", 960, 950, "top, or bottom?")
            if f > 0: editor(130, 190, 1660, 500, "config.py", f); codeline("OTP_LENGTH = 6", 174, 320, 39, f); dl = P("i05:then she deletes", .7); [txt(t, 174, 386 + 264 * i, 39, NDIM, "mono", a=f * (1 - dl)) for i, t in enumerate(("<<<<<<< HEAD", ">>>>>>> a4e4a78 (Shorten OTP expiry to 120 s)"))]; n = int(clamp((G.t - at("i05:a hundred and twenty")) / 2.0) * len(GOOD)); codeline(GOOD, 174, lerp(500, 386, dl), 42, 1.0, n=max(n, 21 if G.t > at("i05:she writes") else 0)); hand("neither: she writes it", 960, 880, 110, RED, "c", f and P("i05+0.5", .8))
        if e < 1:
            g = 1 - P("i07-0.3", .35); b = a * (1 - e)
            with grp(a=a * P("i06+0.05", .4) * g): term(130, 200, 1660, 420, [("i06", "git add config.py", "$"), ("i06:git rebase", "git rebase --continue", "$"), ("i06:the second commit", "Successfully rebased and updated", "g")], "terminal", 1, 54, 1.75); [grey(176, 398 + 94.5 * i, 760, 1, .2 * V("i06", c), 60, 24, i) for i, c in enumerate(('i06:git rebase', 'i06:the second commit'))]; waiting(859, 701, 202, 178, V("i06", "i06:the second commit"), "?", 16, 70); waiting(520, 912, 880, 66, V("i06", "i06:nobody else"), "?", 14, 44); txt("= I've solved this one", 1000, 330, 52, MARK, "semi", a=V("i06:that means", "i06:the second")); pic("P2", 960, 790, P("i06:the second commit"), 1.2, False); txt("no conflict: only she touched the test", 960, 960, 52, INK, "semi", "c", P("i06:nobody else"))
            if g < 1:
                xs = [330, 750, 1170, 1590]; cs = ["i07", "i07:jonas", "i07:and then priya", "i07:and then priya+0.7"]
                with grp(a=b * (1 - g)): [waiting(xs[i] - 92, 319, 185, 163, V("i07", cs[i]), "?", 16, 70) for i in (1, 2, 3)]; [waiting([248, 758, 1288][i], 696, [400, 440, 330][i], 88, V("i07", c), "?", 16, 50) for i, c in enumerate(("i07:the number's", "i07:the comment's", "i07:and the test"))]; waiting(230, 850, 1460, 110, V("i07", "i07:the number's"), "?", 16, 54); [(road(xs[i - 1], 400, xs[i], 400, P(cs[i]), [0, TEAL, INDIGO, INDIGO][i]) if i else None, pic(k, xs[i], 400, P(cs[i]), 1.1)) for i, k in enumerate(("A", "J", "Q1", "Q2"))]; note("main", 750, 395, P("i07:jonas")); [(mark([290, 800, 1330][i], 740, True, P(c), 42), txt(t, [355, 865, 1395][i], 761, 56, TEAL, "semi", a=P(c))) for i, (t, c) in enumerate((("the number", "i07:the number's"), ("the comment", "i07:the comment's"), ("the test", "i07:and the test")))]; card(230, 850, 1460, 110, "n", P("i07:the number's"), 18); codeline(GOOD, 275, 918, 38, P("i07:the number's"))
# ---- j
def s_push():
    o = 1 - P("j02-0.3", .35)
    with grp(a=o): term(200, 300, 1520, 400, [("j01", "git push", "$"), ("j01:rejected", f"! [rejected]  {FX}", "r"), ("j01:rejected+0.3", "  (non-fast-forward)", "r")], "terminal", P("j01"), 54, 1.75); [grey(246, 498 + 94.5 * i, 760, 1, .2 * V("j01", c), 60, 24, i) for i, c in enumerate(('j01:rejected', 'j01:rejected'))]
    if o < 1:
        e = 1 - P("j03-0.3", .35); a = 1 - o
        with grp(a=a * e):
            for i, (t, n, c, ks) in enumerate((("on the server", "cloud", "j02:on the server", ("P1", "P2")), ("here", "laptop", "j02:here she's", ("Q1", "Q2")))): x = 130 + 860 * i; p = P(at("j02") + .1 + .15 * i); card(x, 210, 800, 560, "w", p, 28, hard=[INDIGO, AMBER][i]); ic(n, x + 90, 300, 84, p, [INDIGO, AMBER][i]); txt(t, x + 160, 320, 60, INK, "semi", a=p); [waiting(x + 133 + 340 * j, 435, 193, 170, V("j02", c), "?", 16, 70) for j in range(2)]; [pic(k, x + 230 + 340 * j, 520, P(at(c) + .2 + .15 * j), 1.15, True, tone="ia"[i]) for j, k in enumerate(ks)]; road(x + 230, 520, x + 570, 520, P(at(c) + .5), [INDIGO, AMBER][i])
            waiting(420, 840, 1080, 110, V("j02", "j02:those are two"), "?", 16, 60); hand("two different stories", 960, 920, 104, RED, "c", P("j02:those are two", .9))
        if e < 1:
            b = a * (1 - e); g = P("j04", .5, io); waiting(200, 540, 1520, 270, V("j03:that's a push", "j04:force with lease"), "?", 26, 110)
            for i, (t, c, tn, l, c2) in enumerate((("git push --force", "j03:that's a push", "r", "writes over everything", "j03:it writes over"), ("git push --force-with-lease", "j04:force with lease", "t", "looks first, then stops if something's new", "j04:it looks first"))): y = 210 + 330 * i; p = P(c); card(200, y, 1520, 270, "w", p * b, 26, hard=TONES[tn][0]); txt("$ " + t, 260, y + 112, 64, TONES[tn][0], "monob", a=p * b); waiting(260, y + 150, [680, 1080][i], 76, V(c, c2), "?", 14, 46); txt(l, 260, y + 206, 54, INK, "semi", a=P(c2) * b); ic(["triangle-alert", "shield-check"][i], 1610, y + 130, 120, p * b, TONES[tn][0])
            txt("please replace them", 960, 560, 100, INK, "semi", "c", V("j03", "j03:that's a push")); hand("type it anyway", 960, 980, 104, TEAL, "c", P("j05:type it", .8))
# ---- k
def s_rule():
    o = 1 - P("k03-0.3", .35)
    with grp(a=o):
        waiting(990, 200, 800, 600, V("k01", "k01:imagine that"), "?", 28, 140); waiting(480, 832, 960, 100, V("k01:imagine that", "k02:and now both"), "?", 16, 56)
        for i, (w, c, ks) in enumerate((("priya", "k01", ("P1", "P2")), ("jonas", "k01:imagine that", ("P1", "P2")))):
            x = 130 + 860 * i; p = P(c); nw = P("k02:she rewrites", .6) * (i == 0); card(x, 200, 800, 600, "w", p, 28, hard=[INDIGO, TEAL][i]); person(w, x + 110, 310, 150, p, "oh" if G.t > at("k02:and now both") else "calm"); txt(FX, x + 210, 330, 48, INDIGO, "semi", a=p); [pic((k if nw < .5 else "Q1 Q2".split()[j]), x + 240 + 330 * j, 570, P(at(c) + .3 + .15 * j), 1.1, True, tone="i" if nw < .5 else "a") for j, k in enumerate(ks)]; road(x + 240, 570, x + 570, 570, P(at(c) + .6), INDIGO if nw < .5 else AMBER)
        txt("same name, different story", 960, 900, 70, RED, "semi", "c", V("k02:and now both", "k02:the next time")); hand("a mess", 960, 940, 130, RED, "c", P("k02:it's a mess", .7))
    if o < 1:
        e = 1 - P("k05-0.3", .35); a = 1 - o
        with grp(a=a * e):
            for i, (t, v, n, c, c2, tn) in enumerate((("somebody else has it", "merge", "users", "k03:if somebody", "k03:merge", "t"), ("only yours", "you can rebase", "user-round", "k03:if it's only", "k03:you can rebase", "i"))): x = 130 + 860 * i; p = P(c); soon(x, 200, 800, 500, "k03", at(c), 28); card(x, 200, 800, 500, "w", p, 28, hard=TONES[tn][0]); disc(n, x + 400, 330, 90, p, tn); txt(t, x + 400, 500, 62, INK, "semi", "c", p); waiting(x + 150, 545, 500, 112, V(c, c2), "?", 16, 60); txt(v, x + 400, 630, 96, TONES[tn][0], "head", "c", P(c2))
            q = P("k04"); waiting(430, 790, 1060, 160, V("k03", "k04"), "?", 20, 70); card(430, 790, 1060, 160, "y", q, 16, hard=GOLDD); txt("nobody ever rebases main", 960, 892, 72, INK, "semi", "c", q)
        if e < 1:
            b = a * (1 - e); waiting(430, 640, 1180, 104, V("k05:two days", "k05:and not"), "?", 16, 60); waiting(560, 848, 800, 110, V("k05:two days", "k05:the more has"), "?", 16, 60); txt("small branches", 960, 280, 110, INK, "head", "c", P("k05:small"))
            for i, (t, w, c, tn) in enumerate((("2 days", 150, "k05:two days", "t"), ("3 weeks", 1180, "k05:and not", "r"))): y = 430 + 210 * i; p = P(c, 1.0 if i else .5); txt(t, 380, y + 72, 66, TONES[tn][0], "semi", "r", P(c)); bar(430, y, w * p, 104, 1, tn, P(c), 16)
            [ic("git-commit", 500 + 120 * i, 692, 60, P(at("k05:the longer") + .1 * i), RED) for i in range(9)]; hand("more time, more surprises", 960, 940, 96, RED, "c", P("k05:the more has", .9))
def s_quiz(): quiz([("l02", 1, ["On main, you merge a branch.", "Conflict. Which side is main?"], "l03", "The top one", ["In a merge, you stand on your own", "branch. This time, that's main."], True), ("l04", 2, ["A colleague works on your branch too.", "Main moved on. Merge, or rebase?"], "l05", "Merge", ["She's got your photos.", ("l05:so you add", "So you add, and rewrite nothing.")], True)], "Two questions")
def s_inter(): interview("Merge or rebase?", [("m02", [("A branch is a label ", TEAL, "semi"), ("on a commit, so it costs nothing.", INK, "sans")]), ("m02:a merge", [("Merge: ", TEAL, "semi"), ("joins two lines, old commits stay.", INK, "sans")]), ("m02:a rebase", [("Rebase: ", TEAL, "semi"), ("my commits on top again, with new names.", INK, "sans")]), ("m03", [("Rebase what's mine, ", TEAL, "semi"), ("merge what's shared.", INK, "sans")]), ("m03:and after every", [("After every conflict, ", TEAL, "semi"), ("I run the tests.", INK, "sans")])], tail=("m04:the sides swap", "+ the sides swap"))
def s_try():
    o = 1 - P("n04-0.3", .35)
    with grp(a=o):
        for i, (t, c) in enumerate((("one file, two branches, the same line", "n01:make a small"), ("merge the first one", "n01:merge the"), ("rebase the second one", "n01:rebase the"), ("it stops: don't press. Read.", "n01:and when it"), ("say which side is yours", "n02"))): y = 250 + 128 * i; p = P(c); ghost(230, y - 52, 1460, 104, P(at("n01") + .1 * i) * (1 - p), 18); num(str(i + 1), 300, y, "g", P(at("n01") + .1 * i), 80, 80, 46, r=40); txt(t, 380, y + 20, 58, RED if i == 3 else INK, "semi", a=p)
        [star(700 + 260 * i, 940, P(at("n03") + .3 + .2 * i)) for i in range(3)]
    if o < 1: a = 1 - o; left = clamp(1 - (G.t - at("n04")) / 9); clockface(560, 480, 250, 0, 2 * left * 30 if 0 else 60 * left, a, RED); txt("your code", 1260, 330, 60, SOFT, "semi", "c", a); [(card(960 + 102 * i, 380, 90, 130, "r" if left < .55 else "t", P(at("n04") + .07 * i), 14), txt(d, 1005 + 102 * i, 476, 84, RED if left < .55 else TEAL, "monob", "c", P(at("n04") + .07 * i))) for i, d in enumerate("407193")]; waiting(890, 580, 740, 140, V("n04", "n04:two minutes"), "?", 20, 70); waiting(700, 838, 520, 110, V("n04", "n04:so hurry"), "?", 16, 60); head("2 minutes", 1260, 690, 130, RED, "c", "n04:two minutes"); hand("hurry up!", 960, 930, 120, RED, "c", P("n04:so hurry", .7))
def star(x, y, a): disc("star", x, y, 62, a, "y")
SCENES = [("a01", s_open, "r"), ("b01", s_chain, "r"), ("c01", s_bank, "d"), ("c03", s_work, "r"), ("d01", s_fork, "r"), ("e01", s_merge, "r"), ("f01", s_rebase, "d"), ("g01", s_conflict, "r"), ("h01", s_silent, "r"), ("i01", s_again, "r"), ("j01", s_push, "d"), ("k01", s_rule, "r"), ("l01", s_quiz, "r"), ("m01", s_inter, "r"), ("n01", s_try, "r")]
