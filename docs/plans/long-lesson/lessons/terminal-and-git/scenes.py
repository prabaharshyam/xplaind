"""The terminal and Git: the drawings. What the terminals print is what session.sh printed for real (session.txt)."""
import math
import numpy as np, skia
from kit import *
from common import quiz, interview, codeline, term, waiting, caret, grey
import timeline as TL
TITLE = ["The terminal", "and Git"]; SUB = "four places, and a key that wouldn't go away"; SIGNS = ["terminal", "folder", "camera", "cloud-upload"]; NEXT = "Git branches, merging and rebasing"
CHAPTERS = dict(a="where is the key?", b="an empty black window", c="photos, not copies", d="four places", e="for real", f="the first photos", g="when it goes wrong", h="going online", i="back to the key", j="in a team", k="your turn", l="in an interview", m="try it")
KEYF = ".env"; PY = ["expenses.py", "marks.py", "weather.py"]

def fil(name, cx, cy, a=1.0, w=330, tone="w", h=84, size=36, r=0.0):
    """A file, as a small tab with its name. The key file is always yellow."""
    if a <= 0: return
    k = name == KEYF; size = min(size, size * (w - h * .98 - 18) / tw(name, size, "monob" if k else "mono")); tone = "y" if k else tone
    with grp(cx, cy, r=r):
        with pop(cx, cy, a): card(cx - w / 2, cy - h / 2, w, h, tone, min(1, a * 1.3), 14, soft=False, hard=GOLDD if k else mix(TONES[tone][0], PAPER, .45), spring=False); ic("key-round" if k else "file", cx - w / 2 + h * .52, cy, h * .55, 1, INK if k else TEAL, fade=min(1, a)); txt(name, cx - w / 2 + h * .98, cy + size * .35, size, INK, "monob" if k else "mono", a=min(1, a), rise=0)
def photo(cx, cy, s, a, files=(), label="", r=0.0, code=None, hot=0.0, x=0.0):
    """One commit: an instant photo with the files in it and one line underneath. s = 1 is 300 wide."""
    if a <= 0: return
    with grp(cx, cy, z=s, r=r):
        with pop(cx, cy, a, .25, 26):
            card(cx - 150, cy - 170, 300, 340, "w", min(1, a * 1.3), 10, hard=mix(mix(DEEP, PAPER, .55), GOLD, hot), spring=False); G.c.drawRoundRect(rect(cx - 126, cy - 146, 252, 226), 6, 6, fill(mix(TEALF, WHITE, .1), a)); n = len(files)
            for i, f in enumerate(files):
                q = 2 if n > 1 else 1; rows = -(-n // q); X = cx + (-58 + 116 * (i % 2) if q == 2 else 0); Y = cy - 33 + (i // 2 - (rows - 1) / 2) * 100
                if f == KEYF: G.c.drawRoundRect(rect(X - 42, Y - 42, 84, 84), 12, 12, fill(MARK, a)); ic("key-round", X, Y, 58, a, INK)
                else: ic("file", X, Y, 66 if n > 1 else 100, a, TEAL)
            if label: txt(label, cx, cy + 132, min(44, 44 * 262 / max(tw(label, 44, "pen"), 1)), INK, "pen", "c", a)
            if code: txt(code, cx, cy + 210, 32, SOFT, "monob", "c", a)
    if hot > 0: G.c.drawCircle(cx, cy, 0, fill(GOLD, 0))
def flash(cx, cy, cue, w=340, h=380):
    x = (G.t - at(cue)) / .55
    if 0 < x < 1: G.c.drawRoundRect(rect(cx - w / 2 - 30 * x, cy - h / 2 - 30 * x, w + 60 * x, h + 60 * x), 26, 26, fill(MARK, .85 * (1 - x) ** 2)); spark(cx, cy, cue, w * .72, GOLD, 12, 8)
def keycap(s, cx, cy, a, press=0.0, w=120, h=110, size=50):
    if a <= 0: return
    with pop(cx, cy, a): G.c.drawRoundRect(rect(cx - w / 2, cy - h / 2 + 12, w, h), 18, 18, fill(mix(DEEP, PAPER, .35), a)); card(cx - w / 2, cy - h / 2 + 10 * press, w, h, "w" if press < .2 else "y", a, 18, soft=False, spring=False); txt(s, cx, cy + 10 * press + size * .35, size, INK, "semi", "c", a, 0)
def bigkey(cx, cy, s, a, color=GOLDD, r=0.0):
    if a > 0:
        with grp(cx, cy, r=r): G.c.drawCircle(cx, cy, s * .72, fill(MARK, .55 * a)); ic("key-round", cx, cy, s, a, INK, 1.7)

# ---- a, the opening
def s_open():
    th = P("a03", .8, io); x0, y0, w, h = 640, 190, 1150, 640; de = P("a02:deletes the file", .7, io); up = V("a02:sends it again", at("a02:sends it again") + 1.5)
    window(x0, y0, w, h, "Lucas's project, on the internet" if G.t > at("a01:the internet") else "Lucas's project, on his laptop", P("a01", .7)); spark(x0 + w - 60, y0 + 32, "a01:the internet", 90); chip("now online", x0 + w - 190, y0 + h - 70, 40, "t", V("a01:the internet", "a02:deletes the file"), icon="globe"); ic("globe", x0 + w - 60, y0 + 32, 36, P("a01:the internet"), SOFT)
    person("lucas", 330, 400, 330, P("a01"), "oh" if at("a01:a mistake") < G.t < at("a02:sends") else "glad" if G.t < at("a03") else "calm", .6); txt("Lucas", 330, 640, 54, INK, "head", "c", P("a01:lucas"))
    b = P("a01"); soon(x0 + 60, y0 + 102, 440, 96, "a01+0.4", "a01:a secret+0.1", 14)
    for i, f in enumerate([KEYF] + PY):
        y = lerp(y0 + 150 + 130 * i, y0 + 150 + 130 * (i - 1), de) if i else y0 + 150; a = b * (1 if i else 1 - de); dx = 500 * de if not i else 0
        with grp(dx=dx): fil(f, x0 + 280, y, P(at("a01") + .25 + .12 * i if i else "a01:a secret") * (1 if i else 1 - de), 440, h=96, size=42)
        if i == 0: hand("a secret key!", x0 + 560, y + 18, 72, RED, a=P("a01:a secret+0.3", .8), fade=1 - de); loop(x0 + 280, y, 262, 74, P("a01:a secret+0.2", .7), RED, 6, 1 - de)
    chip("sent again", x0 + w - 190, y0 + h - 70, 40, "t", up, icon="upload"); mark(x0 + w - 330, y0 + 330, True, P("a02:it really isn't") * (1 - th), 70); txt("no key here", x0 + w - 330, y0 + 460, 46, TEAL, "semi", "c", P("a02:it really isn't") * (1 - th))
    if th > 0:
        px = lerp(2100, 1500, th); person("desk", px, 430, 250, th, "calm", -.7, bg=0xFFD9D7E6); txt("a stranger", px, 610, 44, INK, "semi", "c", th); k = P("a03:still read it", .7); chip("WEATHER_API_KEY = made-up-key-7f3a", 1215, 900, 44, "y", k, f="monob", hard=RED); arrow(1500, 660, 1420, 836, P("a03:still read it+0.2"), RED, 7, -.15)
        hand("two minutes later", 640, 915, 0.1, RED, a=0); txt("2 minutes later", 330, 740, 50, RED, "semi", "c", P("a03:two minutes"))
def s_where():
    w = wob(1, 9)
    with grp():
        head("The file is deleted.", 130, 300, 104, INK, cue="a04:the file"); head("Where is the key?", 130, 440, 124, RED, cue="a04:where is"); waiting(1290, 210, 420, 420, V("a04", "a04:where is"), r=210, size=190); bigkey(1500 + w[0], 420 + w[1], 230, P("a04:where is", .8), r=-14 + 5 * math.sin(G.t * 1.3)); guess("a04", 420, 620)
        for i in range(9): p = P(at("a05:almost every") + .06 * i); x = 210 + 188 * i; person(["asha", "sam", "maria", "divya", "tom", "nina", "leo", "sana", "new"][i], x, 800, 132, p, "glad"); 
        txt("almost every software team in the world uses Git", 960, 955, 50, DEEP, "semi", "c", P("a05:almost every"))

# ---- b, the terminal
def tree(a, pos, x=1190, y=250, files=True, hot=None, dim=0.0):
    """The folders, as rooms on two floors; pos = 0 home, 1 python-practice, 2 photos-2026 (may be between two)."""
    if a <= 0: return
    R = [(1470, 290), (1290, 560), (1652, 560)]
    for k in (1, 2): trim(curve(1470, 345, R[k][0], 505), a, HAIR, 6)
    for k, (n, i) in enumerate((("lucas", "house"), ("python-practice", "folder"), ("photos-2026", "folder"))):
        on = clamp(1 - abs(pos - k) * 1.6) if not (k == 1 and pos > 1.5) else 0; X, Y = R[k]; card(X - 170, Y - 56, 340, 112, "w", a, 20, fillc=mix(WHITE, MARK, on), hard=mix(HAIR, GOLDD, on)); ic(i, X - 126, Y, 50, a, DEEP); txt(n, X - 88, Y + 10, 26 if k else 38, INK, "monob", a=a)
    if files:
        for i, f in enumerate(PY): fil(f, 1290, 690 + 88 * i, P(a if False else at("b03") + .1 * i) * a, 300, "w", 72, 30)
        ic("images", 1650, 720, 110, a, HAIR)
def pin(pos, a, lift=0.0):
    R = [(1470, 290), (1290, 560), (1652, 560)]; i = min(int(pos), 1); f = pos - i; X = lerp(R[i][0], R[i + 1][0], f) if pos < 1 or f else R[i][0]; Y = lerp(R[i][1], R[i + 1][1], f); 
    if a > 0: b = 6 * abs(math.sin(G.t * 2.4)); person("lucas", X + 165, Y - 62 - b - lift, 96, a, "glad", talk=False)
def s_term():
    m = P("b02", .8, io); w = 950; rows = [("b02:p w d", "pwd", "$"), (at("b02:it prints"), "/home/lucas", "o"), ("b03:l s", "ls", "$"), (at("b03:it lists"), "photos-2026", "o"), (at("b03:it lists") + .1, "python-practice", "o"), ("b04:c d python", "cd python-practice", "$"), ("b05:c d and two", "cd ..", "$"), ("b05:c d with this", "cd ~", "$")]
    X = lerp(470, 130, m); term(X, 190, w, 700, rows, "terminal", P("a05:an empty-0.5"), 44, 1.6)
    if G.t < at("b01:you type what"): G.c.drawRect(rect(X + 92, 282, 30, 58), fill(NTEXT, P("a05:an empty-0.3") * (1 if int(G.t * 1.8) % 2 == 0 else .25)))
    if G.t < at("b02"): head("the terminal", 945, 590, 120, 0xFFFFFFFF, "c", "b01:this is", a=1 - P("b01:looks like-0.35", .35)); hand("like in a film?", 960, 560, 96, GOLD, "c", V("b01:looks like", "b01:you type", .8)); hand("no, just your computer", 960, 700, 70, 0xFF7FD6C6, "c", V("b01:but it's just", "b01:you type", .9)); txt("$", X + 36, 330, 60, 0xFF7FD6C6, "monob", a=P("a05:an empty-0.4")); typed("what you want", X + 96, 330, 60, NTEXT, "mono", "b01:you type what", 12, hold=9); hand("instead of clicking on it", 960, 985, 70, DEEP, "c", P("b01:instead of", .9)); cx, cy = K((1700.0, 880.0), ("b01:instead of", (1560.0, 760.0), .8)); ic("mouse-pointer", cx, cy, 90, P("b01:instead of"), SOFT); cross(cx, cy, 44, P("b01:instead of+0.5"), 10)
    if at("b02") <= G.t < at("b02:p w d"): txt("$", X + 36, 313, 44, 0xFF7FD6C6, "monob", a=P("b02")); G.c.drawRect(rect(X + 91, 279, 22, 42), fill(NTEXT, P("b02") * (1 if int(G.t * 1.8) % 2 == 0 else .25)))
    q = V("b02:the first question", "b02:p w d"); ic("map-pin", X + w / 2, 560 - 26 * pulse("b02:where am i", .7), 230, q, GOLD)
    pos = K(0.0, ("b04:and you're inside", 1.0, .8), ("b05:takes you one", 0.0, .8), ("b05:it doesn't matter", 2.0, .8), ("b05:brings you home", 0.0, .8)); a = P("b02:it prints", .7); tree(a, pos); pin(pos, a)
    for s, c, e in (("Where am I?", "b02:where am i", "b03"), ("What's in here?", "b03:what's in here", "b04"), ("Take me there.", "b04:and now", "b05"), ("One floor up.", "b05:takes you", "b05:it doesn't"), ("Home.", "b05:brings you", "b06")): hand(s, 620, 985, 84, TEAL, "c", V(c, e, .7), 1)
def s_lost():
    rows = [("b06:c d photos", "cd photos", "$"), (at("b06:no such file"), "cd: photos: No such file or directory", "r"), ("b07:p w d", "pwd", "$"), (at("b07:p w d") + .7, "/home/lucas/python-practice", "o"), ("b07:l s", "ls", "$")] + [(at("b07:l s") + .6 + .08 * i, f, "o") for i, f in enumerate(PY)]
    e = 1 - P("b08-0.4", .4)
    with grp(a=e): term(130, 190, 950, 700, rows, "terminal", P("b06"), 38, 1.65); tree(P("b06"), 1.0, files=False); pin(1.0, P("b06")); guess("b06", 1470, 820); hand("wrong room!", 1300, 715, 76, RED, "c", P("b07:in the wrong", .7)); loop(1650, 560, 190, 84, P("b07:in the wrong+0.4", .7), TEAL, 6); hand("photos are over here", 1650, 860, 0.1, TEAL, "c", 0)
    if e < 1:
        d = 1 - P("b09-0.4", .4); 
        with grp(a=(1 - e) * d):
            card(260, 230, 1400, 190, "n", 1, 26, spring=False); txt("$", 320, 352, 84, 0xFF7FD6C6, "monob"); n = int(clamp((G.t - at("b08:type two")) * 6, 0, 5)); s = "cd ph"[:n]; ww = tw(s, 84, "monob"); txt(s, 400, 352, 84, NTEXT, "monob", rise=0); tb = at("b08:press tab"); q = "otos-2026/"; k = int(clamp((G.t - tb - .35) * 40, 0, len(q)))
            if k: txt(q[:k], 400 + ww, 352, 84, 0xFFFFE566, "monob", rise=0)
            if int(G.t * 2) % 2: G.c.drawRect(rect(406 + ww + tw(q[:k], 84, "monob"), 280, 12, 88), fill(NTEXT))
            for i, kk in enumerate("cdph"): keycap(kk, 520 + 150 * i, 620, P(at("b08:type two") - .5 + .08 * i), pulse(at("b08:type two") + [0, .17, .5, .67][i], .3))
            keycap("Tab", 1260, 620, P(at("b08:type two") - .1), pulse(tb, .5) or (.2 if 0 else 0), 280, 110, 56); spark(1260, 620, tb + .1, 170); hand("the computer writes the rest", 960, 850, 88, TEAL, "c", P("b08:the computer writes", 1.0))
    if G.t > at("b09") - .1:
        [num(str(i + 1), 395 + 565 * i, 510, "g", V(at("b09") + .05 + .12 * i, c), 150, 150, 92, r=75) for i, c in enumerate(("b09:where am i", "b09:what's here", "b09:and take me"))]
        for i, (q, s, l, c) in enumerate((("Where am I?", "pwd", "map-pin", "b09:where am i"), ("What's here?", "ls", "eye", "b09:what's here"), ("Take me there.", "cd", "door-open", "b09:and take me"))): x = 130 + 565 * i; p = P(c); o = wob(i, 5); ghost(x, 270, 530, 480, P("b09") * (1 - P(c, .3)), 26); card(x + o[0], 270 + o[1], 530, 480, "w", p, 26, hard=[GOLD, TEAL, INDIGO][i]); disc(l, x + 265 + o[0], 390 + o[1], 72, p, "yti"[i]); txt(q, x + 265 + o[0], 540 + o[1], 54, INK, "semi", "c", p); chip(s, x + 265 + o[0], 650 + o[1], 64, "n", p, f="monob", w=240)
        hand("that's most of what you need", 960, 880, 80, DEEP, "c", P("b09:that's most", .9))

# ---- c, copies and photos
def s_copies():
    person("lucas", 330, 420, 330, P("c01"), "glad" if G.t < at("c01:afraid") else "oh" if G.t < at("c02:they make") else "calm", .6); f1 = V("c01:he's got a folder", "c02", .6); o = wob(2, 5)
    card(760 + o[0], 250 + o[1], 900, 400, "w", f1, 28, hard=TEAL); ic("folder-open", 850 + o[0], 330 + o[1], 90, f1, TEAL); txt("python-practice", 920 + o[0], 350 + o[1], 50, INK, "monob", a=f1); [fil(f, 1010 + (i % 2) * 400 + o[0], 460 + 110 * (i // 2) + o[1], P(at("c01:he's got a folder") + .2 + .12 * i) * f1, 350) for i, f in enumerate(PY)]
    hand("don't touch anything!", 1210, 780, 80, RED, "c", V("c01:afraid", "c02", .8))
    N = [("expenses.py", "c02:expenses"), ("expenses2.py", "c02:expenses two"), ("expenses_final.py", "c02:expenses final"), ("expenses_final_REALLY.py", "c02:really final")]; m = P("c03", .8, io)
    [soon(870, 210 + 140 * i, 640, 100, at("c02") + .2 + .12 * i, at(N[i][1]) + .1, 14) for i in range(4)]
    for i, (n, c) in enumerate(N):
        with grp(dx=0): fil(n, 1190 + 70 * (i % 2) * (1 - m) + 6 * m * math.sin(G.t * 1.4 + i), 260 + 140 * i, P(c), 640, h=100, size=40, r=(-2, 1.5, -1, 2)[i] * m)
    for i, (s, c) in enumerate((("which one is right?", "c03:nobody knows"), ("what's different?", "c03:or what's"), ("why?", "c03:or why"))): hand(s, [420, 420, 1190][i], [760, 890, 900][i], 80, RED, "c", P(c, .7))
    for i in range(4): txt("?", 1560 + 30 * math.sin(i * 2), 285 + 140 * i + 8 * math.sin(G.t * 2 + i), 80, RED, "head", "c", P(at("c03:nobody knows") + .15 * i))
PH = [("first totals", 1), ("handles empty amounts", 1), ("adds marks", 2)]
def s_photos():
    a = P("c04:you keep"); d = 1 - P("c06", .6, io); 
    with grp(a=d):
        card(130, 240, 460, 380, "w", a, 28, hard=TEAL); ic("folder-open", 210, 320, 84, a, TEAL); txt("one folder", 270, 338, 52, INK, "semi", a=a); fil("expenses.py", 360, 480, P("c04:with one file"), 390, h=100, size=42)
        k = P("c04:you take a photo"); 
        with grp(360, 760, z=1 + .1 * pulse("c04:you take a photo", .5)): disc("camera", 360, 760, 90, k, "g")
        for i, (l, n) in enumerate(PH):
            t0 = [at("c04:you take a photo"), at("c04:write one line"), at("c05") - .3][i]; x = 800 + 370 * i; back_ = V("c05:you can always", "c06"); h = back_ * clamp(1.2 - abs((G.t - at("c05:you can always")) * 1.1 - (2 - i)) * 1.0) if back_ > 0 else 0; photo(x, 440 - 26 * h, 1.05, P(t0, .7), PY[:n], l, [-3, 2, -1.5][i], hot=h); flash(x, 440, t0)
        under(690, 636, 220, P("c04:write one line+0.6"), RED); line(640, 760, 1720, 760, P("c05"), DEEP, 6); [G.c.drawCircle(800 + 370 * i, 760, 16 * back(P(at("c05") + .15 * i)), fill(DEEP)) for i in range(3)]; head("a commit", 1170, 900, 110, TEAL, "c", "c05:called a commit"); arrow(1690, 800, 1420, 800, V("c05:you can always", None), GOLDD, 7)
    if d < 1:
        z = 1 - d; w = wob(3, 6); photo(620 + w[0], 560 + w[1], 1.9, z, [KEYF] + PY if G.t > at("c06:it's also") else PY + [], "", -2); head("Everything,", 1050, 430, 104, INK, cue="c06:a photo of"); head("at one moment.", 1050, 560, 104, TEAL, cue="c06:at one moment"); hand("remember this one", 1040, 750, 84, RED, a=P("c06:it's also the answer", .9)); arrow(1040, 790, 900, 800, P("c06:it's also the answer+0.6"), RED, 7, .2)

# ---- d, four places
PX = [340, 753, 1167, 1580]; PN = [("your folder", "folder-open", "t"), ("the table", "table-2", "a"), ("the album", "album", "i"), ("online", "cloud", "g")]
def places(al, cues=None, y=230, h=470, hot=-1):
    if cues: [txt(str(i + 1), PX[i], y + 285, 150, HAIR, "head", "c", P(at("d01:there are only") + .2 + .12 * i) * (1 - P(at(cues[i]) + .1, .3)) * al) for i in range(4)]
    for i, (n, q, tn) in enumerate(PN):
        c = cues[i] if cues else None; p = P(c, .6) * al if c else al; x = PX[i]
        if c: ghost(x - 180, y, 360, h, P(at("d01:there are only") + .12 * i) * (1 - P(at(c) + .2, .3)) * al, 26)
        st = TONES[tn][0] if tn != "g" else DEEP; card(x - 180, y, 360, h, "w", p, 26, hard=mix(HAIR, st, 1.0 if hot in (-1, i) else .25)); disc(q, x - 118, y + 70, 42, p, tn); txt(n, x - 64, y + 85, 39, INK, "semi", a=p); num(str(i + 1), x, y + h + 2, "g", p, 62, 62, 34, r=31)
def cmd(s, i, a, y=800, tone="n"):
    """A command between place i and the next one."""
    if a <= 0: return
    x = (PX[i] + PX[i + 1]) / 2; arrow(PX[i] + 40, y - 24, PX[i + 1] - 40, y - 24, a, DEEP, 8, -.09 * 0); chip(s, x, y + 40, 44, tone, a, f="monob")
def s_places():
    q = V("d01", "d01:there are only", .4); [chip(s, 300 + 330 * (i % 5), 420 + 210 * (i // 5) + 10 * math.sin(G.t * 1.6 + i), 44, "d", P(at("d01") + .12 * i) * q, f="monob", w=300) for i, s in enumerate(("git add", "git commit", "git push", "git pull", "git stash", "git reset", "git fetch", "git merge", "git clone", "git rebase"))]; txt("learnt by heart, and lost", 960, 250, 64, SOFT, "semi", "c", q); head("Four places.", 960, 200, 0.1, INK, "c", "d01") if 0 else None
    g_ = grp(dy=100 * (1 - P("d06", .8, io))); g_.__enter__(); places(1.0, ["d02", "d03", "d04", "d05"]); u = P("d06"); txt("where you work", PX[0], 420, 36, SOFT, "sans", "c", V("d02:that's where", "d06")); 
    ft = K(0.0, ("d06:git add puts", 1.0, .9)); keep = at("d06:git commit takes")
    fil("expenses.py", lerp(PX[0], PX[1], ft), 500 - 90 * math.sin(math.pi * ft), P("d02:where you change"), 300, h=84, size=32); fil("expenses.py", PX[0], 500, P(at("d06:git add puts") + .5), 300, h=84, size=32)
    txt("the next photo", PX[1], 420, 36, SOFT, "sans", "c", V("d03:lay out", "d06")); hand("staging area", PX[1], 640, 62, AMBER, "c", P("d03:the staging area", .7))
    for i in range(2): photo(PX[2] - 70 + 140 * i, 460, .43, P(at("d04:all the") + .15 * i) * 1, PY[:1], "", -4 + 7 * i)
    txt("on your computer", PX[2], 640, 36, SOFT, "sans", "c", V("d04:on your own", "d06")); hand("GitHub", PX[3], 640, 76, DEEP, "c", P("d05:that's where github", .6)); [photo(PX[3] - 70 + 140 * i, 460, .43, P(at("d05:a copy") + .15 * i), PY[:1], "", -4 + 7 * i) for i in range(2)]
    photo(PX[2], 478, .52, P(keep + .3), PY[:1], "", 2); flash(PX[2], 478, keep + .3, 200, 220); cp = K(0.0, ("d06:git push sends", 1.0, 1.0)); 
    if cp > 0: photo(lerp(PX[2], PX[3], cp), 478 - 80 * math.sin(math.pi * cp), .52, 1, PY[:1], "", 2)
    cmd("git add", 0, P("d06:git add puts")); cmd("git commit", 1, P("d06:git commit takes")); cmd("git push", 2, P("d06:git push sends")); g_.__exit__()
def s_table():
    st = P("d09", .7, io); places(1.0, hot=0 if G.t < at("d08") else -1); fx = P("d08:you forgot", .9, io); y = 480; fil("expenses.py", PX[0], y, 1, 300, h=84, size=32)
    fil("expenses.py", lerp(PX[0], PX[1], fx), y - 90 * math.sin(math.pi * fx), 1, 300, h=84, size=32); hand("changed", PX[0], 600, 64, RED, "c", V("d07:you've changed", "d08", .6)); hand("empty!", PX[1], 500, 84, RED, "c", V("d08:it wasn't", "d08:you forgot", .6)); ghost(PX[1] - 140, 420, 280, 180, V("d07:git commit", "d08:you forgot"), 16)
    photo(PX[2], 470, .6, P("d07:git commit"), PY[:1] if G.t > at("d08:the camera") + .5 else [], "", 2); flash(PX[2], 470, at("d07:git commit") + .5, 220, 240); flash(PX[2], 470, at("d08:the camera") + .5, 220, 240); txt("?", PX[2], 485, 110, RED, "head", "c", V("d07:the change isn't", "d08:the camera")); cmd("git commit", 1, 1 * P("d07:typed git") * (1 - st)); cmd("git add", 0, P("d08:you forgot") * (1 - st)); guess("d07", 1580, 860 + 40)
    if st > 0:
        x = lerp(PX[0], PX[1], .5 + .5 * math.sin(G.t * 1.5 - 1.2)); ic("search", x + 30, 520, 200, st, RED, 1.5); term(PX[0] - 180, 765, 1040, 205, [("d09:git status", "git status", "$")], "terminal", st, 50, 1.3); hand("before everything,", 1250, 850, 70, TEAL, a=P("d09:type it before", .8)); hand("after everything", 1250, 940, 70, TEAL, a=P("d09:and after", .8))

# ---- e, the real session
def s_init():
    c = at("e03:here's what"); rows = [("e02:into his folder", "cd python-practice", "$"), ("e02:git init", "git init", "$"), (at("e02:git init") + .8, "Initialized empty Git repository", "o"), ("e03:git status", "git status", "$"), (c, "Untracked files:", "o")] + [(c + .1 + .07 * i, "    " + f, "o") for i, f in enumerate((".env", ".venv/", "__pycache__/", "expenses.py", "marks.py", "weather.py"))]
    p0 = P("e01"); Y = term(130, 190, 1000, 790, rows, "terminal: the real one", p0, 42, 1.42); 
    if G.t < at("e02"): hand("nothing here is acted", 630, 580, 84, 0xFFFFE566, "c", V("e01:out of a real", "e02", .8))
    person("lucas", 1460, 380, 300, V("e01", "e02:that makes", .6), "glad", -.5); al = V("e02:that makes", "e03:expenses"); disc("album", 1460, 380, 150, al, "i"); txt("the album", 1460, 610, 60, INK, "semi", "c", al); hand("once for each project", 1460, 700, 66, INDIGO, "c", V("e02:you do it once", "e03:expenses", .8))
    if len(Y) == 11:
        for i, (r0, r1, s, col_, cu, fn) in enumerate(((8, 10, "his programs", TEAL, "e03:those are his", 0xFF7FD6C6), (6, 7, "made by Python itself", SOFT, "e03:two folders", 0xFFBFD0CF), (5, 5, "...and this?", RED, "e03:and at the top", 0xFFFF9C8C))):
            p = P(cu); y0_, y1_ = Y[r0] - 40, Y[r1] + 16; G.c.drawRoundRect(rect(196, y0_, 520, y1_ - y0_), 10, 10, stroke(fn, 4, p)); m = (y0_ + y1_) / 2; arrow(1200, m, 735, m, p, fn, 5) if p > 0 else None; hand(s, 1220, m + 18, 72, col_, a=P(at(cu) + .3, .7))
def s_key():
    e = 1 - P("e05-0.4", .4)
    with grp(a=e):
        fil(KEYF, 960, 520, V("e04", "e04:his weather"), 560, h=190, size=90); fil("weather.py", 330, 420, P("e04:his weather"), 380, h=120, size=46); waiting(1410, 290, 260, 260, V("e04:his weather", "e04:to ask a"), r=130, size=90); waiting(870, 330, 180, 180, V("e04:his weather", "e04:needs a key"), r=90, size=76); disc("cloud-sun", 1540, 420, 130, P("e04:to ask a"), "t"); txt("weather service", 1540, 620, 48, INK, "semi", "c", P("e04:to ask a")); flow(curve(530, 420, 1400, 420, -.0), P("e04:to ask a", .8), TEAL, 6); k = P("e04:needs a key", .6); w = wob(1, 8); bigkey(960 + w[0], 420 + w[1], 170, k, r=-14); hand("a bit like a password", 960, 640, 76, RED, "c", P("e04:a bit like", .8)); fil(KEYF, 960, 800, P("e04:it's inside"), 340, h=120, size=54); arrow(960, 560, 960, 725, 0) 
        line(960, 530, 960, 530, 0)
    if e < 1:
        a = 1 - e; card(260, 200, 700, 150, "n", a, 24); caret(330, 300, 78, a * (1 - P("e05:type git", .2))); ghost(260, 640, 1400, 210, V("e05", "e05:the dot means"), 14); hand("what the guides say", 1040, 300, 76, SOFT, a=V("e05:a lot of guides", "e05:the dot means", .8)); typed("git add", 330, 300, 78, NTEXT, "monob", "e05:type git", 16, hold=0); dp = P("e05:dot"); z = 1 + .5 * pulse("e05:dot", .8) + 1.2 * V("e07:it's just one", None, .7)
        with grp(330 + tw("git add ", 78, "monob") + 24, 296, z=z): txt(".", 330 + tw("git add ", 78, "monob"), 300, 78, MARK, "monob", a=dp, rise=0)
        hand("the dot means everything", 1040, 300, 76, DEEP, a=V("e05:the dot means", "e07", .8)); hand("just one dot", 1100, 300, 96, RED, a=P("e07:it's just one", .7)); tb = P("e05:the dot means"); card(260, 640, 1400, 60, "a", tb, 14, hard=AMBER); [line(330 + 1260 * i, 700, 330 + 1260 * i, 850, tb, AMBER, 16) for i in range(2)]; txt("the table", 960, 790, 50, AMBER, "semi", "c", tb); hide = G.t < at("e07"); guess("e06", 960, 520)
        for i, f in enumerate([KEYF, "expenses.py", "marks.py", "weather.py"]):
            p = back(clamp((G.t - at("e07") - .1 * ((i - 1) % 4)) / .5)) if not hide else 0; x = 440 + 347 * i
            if hide: ghost(x - 150, 510 - 0, 300, 100, 0)
            elif p > 0: fil(f, x, 580 - 300 * (1 - min(p, 1)), clamp(p), 310, h=100, size=36)
        loop(440, 580, 186, 86, P("e07:the key too+0.5", .7), RED, 7); hand("not careless. just one dot.", 960, 960, 0.1, RED, "c", 0); txt("this is how it happens", 960, 950, 54, RED, "semi", "c", V("e07:and that's how", None))
def s_ignore():
    a = P("e08:he writes a list"); window(130, 190, 740, 420, ".gitignore", a, dark=True)
    caret(170, 345, 48, V("e08:he writes a list", "e08:he puts the things")); ghost(130, 190, 740, 420, V("e08", "e08:he writes a list"), 18)
    for i, (s, l) in enumerate(((".venv/", "made by Python"), ("__pycache__/", "made by Python"), (".env", "the key"))): p = clamp((G.t - at("e08:he puts the things") - .45 * i + .1) / .4); codeline(s, 170, 345 + 86 * i, 48, p); txt("# " + l, 842, 345 + 86 * i, 29, NDIM, "mono", "r", p)
    disc("eye", 480, 770, 82, P("e08:git should never"), "r"); line(410, 700, 550, 840, P("e08:git should never+0.3"), RED, 11); txt("Git never looks at these", 480, 920, 50, RED, "semi", "c", P("e08:git should never"))
    rows = [("e09:git status again", "git status --short", "$")] + [(at("e09:and look") + .1 * i, "?? " + f, "o") for i, f in enumerate((".gitignore", "expenses.py", "marks.py", "weather.py"))]; v = V("e08", "e09"); [fil(f, 1130 + 420 * (i % 2), 330 + 150 * (i // 2), P(at("e08:so before") + .15 + .1 * i) * v * (1 - .75 * (P(at("e08:he puts the things") + .45 * (i // 2)) if i % 2 == 0 else 0)), 390, h=100, size=38) for i, f in enumerate((".venv/", "expenses.py", "__pycache__/", "marks.py", KEYF, "weather.py"))]; [cross(1130, 330 + 150 * i, 34, P(at("e08:he puts the things") + .3 + .45 * i, .4) * v, 10) if v > .5 else None for i in range(3)]; term(920, 190, 870, 420, rows, "terminal: the real one", P("e09"), 42, 1.42)
    g = P("e09:the key is gone", .7); fil(KEYF, lerp(1360, 1360, g), 760, V("e09:the key is gone", None), 360, h=120, size=54); mark(1545, 705, True, P("e09:it's still"), 36); hand("still in his folder, safe", 1360, 905, 72, TEAL, "c", V("e09:it's still", "e10", .8)); hand("two minutes. the best habit here.", 1330, 905, 70, TEAL, "c", P("e10:two minutes", 1.0)); tm = P("e10"); ic("timer", 1010, 760, 100, tm, TEAL); G.c.drawCircle(1010, 760, 84, stroke(HAIR, 9, tm)); A_ = skia.Path(); A_.addArc(rect(926, 676, 168, 168), -90, 359.9 * clamp((G.t - at("e10")) / (at("e10<") - at("e10")))); G.c.drawPath(A_, stroke(TEAL, 9, tm))

# ---- f, photos and messages
def s_commit():
    rows = [("f01:git add", "git add .gitignore expenses.py", "$"), ("f01:git commit", 'git commit -m "Add expense totals', "$"), (at("f01:git commit") + 1.6, '  by category"', "o"), (at("f01:with a message") + .5, "[main (root-commit) 88f1132]", "g"), (at("f01:with a message") + .6, " 2 files changed, 4 insertions(+)", "o")]
    term(130, 230, 1060, 560, rows, "terminal: the real one", P("f01"), 42, 1.7); t0 = at("f01:with a message") + .5; disc("camera", 1500, 420, 130, P("f01:take the first") * (1 - P(t0, .3)), "g"); photo(1500, 490, 1.55, P(t0, .7), [".gitignore", "expenses.py"], "Add expense totals by category", 2); flash(1500, 490, t0, 480, 540)
def s_msgs():
    v = V("f02", "f03", .6)
    for i, (l, c) in enumerate((("update", "f02:update"), ("fixed stuff", "f02:fixed stuff"), ("update 2", "f02:three weeks"), ("asdf", "f02:three weeks"))): photo(360 + 400 * i, 470, 1.15, P(at(c) + (.2 if i == 3 else 0)) * v, PY[:1] if G.t < at("f02:that tells you") else [], l, [-3, 2, -1, 3][i]); txt("?", 360 + 400 * i, 440, 170, RED, "head", "c", P(at("f02:that tells you") + .1 * i) * v)
    hand("three weeks later: no idea", 960, 860, 90, RED, "c", V("f02:that tells you", "f03", .9))
    s = V("f03", "f04", .6); head("If you use this commit, it will...", 960, 290, 84, INK, "c", "f03:if you use", a=s) if s > 0 else None
    for i, (l, ok, c) in enumerate((("Add expense totals by category", True, "f03:add expense"), ("Handle empty amounts", True, "f03:handle empty"), ("update", False, "f03:it will update"))): p = P(c) * s; y = 440 + 160 * i; card(430, y - 62, 1060, 124, "w", p, 20, hard=TEAL if ok else RED); txt(l, 480, y + 18, 54, INK, "semi", a=p); mark(1490, y, ok, P(["f03:that works", "f03:that works", "f03:that doesn't"][i]) * s, 44)
    g = P("f04"); 
    if g > 0:
        q = P("f04:it's probably two", .8, io); d = 260 * q; photo(960 - d, 520, 1.5, g, ["expenses.py", "marks.py"] if q < .5 else ["expenses.py"], "" , -2); photo(960 + d, 520, 1.5, q, ["marks.py"], "", 2) if q > 0 else None
        rich([("fix the totals ", INK, "semi"), ("and", RED, "bold"), (" add marks", INK, "semi")], 960, 900, 62, "c", V("f04:if you need", "f04:it's probably two")); under(960 - 50, 916, 110, V("f04:if you need+0.5", "f04:it's probably two"), RED, 8); txt("fix the totals", 700, 900, 58, TEAL, "semi", "c", P("f04:it's probably two+0.3")); txt("add marks", 1220, 900, 58, TEAL, "semi", "c", P("f04:it's probably two+0.3")); hand("one photo, one idea", 960, 215, 76, DEEP, "c", P("f04:one photo", .8))
LOG = [("5559ec7", "Add README with examples"), ("d305d87", "Add weather fetcher"), ("b5c8ce8", "Add marks calculator"), ("c045e32", "Handle empty amounts"), ("88f1132", "Add expense totals by category")]
def s_log():
    q = V("f05", "f05:he types", .5); photo(960, 500, 1.6, V("f05", "f05:he fixes"), PY[:1], "Add expense totals", 1)
    for i, (n, l, c) in enumerate((("wrench", "Handle empty amounts", "f05:he fixes"), ("plus", "Add marks calculator", "f05:he adds"))): p = P(c) * q; photo(600 + 720 * i, 500, 1.6, p, PY[:1 + i], l, -2 + 4 * i); flash(600 + 720 * i, 500, at(c) + .1, 500, 560)
    m = P("f07", .8, io); a = P("f05:he types"); x = lerp(330, 130, m); rows = [("f05:git log", "git log --oneline", "$")] + [(at("f05:there's his whole") + .12 * i, f"{h} {s}", "o") for i, (h, s) in enumerate(LOG)]
    w = 1260; Y = term(x, 230, w, 560, rows, "terminal: the real one", a, 44, 1.7)
    if len(Y) == 6:
        n = P("f06"); [marker(x + 36, Y[i + 1] - 38, tw(LOG[i][0], 44, "mono"), 54, P(at("f06") + .1 * i)) or (n > 0 and txt(LOG[i][0], x + 36, Y[i + 1], 44, INK, "mono", a=P(at("f06") + .1 * i), rise=0)) for i in range(5)]
    hand("its name", 215 if 0 else 190, 480, 72, AMBER, "c", V("f06:that's its name", "f07", .5)); pp = V("f06:with that code", "f07", .6); photo(1700 if 0 else 1620, 560, 1.1, pp, PY[:1], "Handle empty amounts", 4); arrow(1120, (Y[4] if len(Y) == 6 else 600) - 16, 1440, 590, V("f06:with that code+0.4", "f07"), GOLDD, 7); loop(1620, 590, 190, 235, V("f06:exactly what", "f07", .8), RED, 7); hand("what changed", 1620, 905, 64, RED, "c", V("f06:exactly what", "f07", .6)); hand("a whole month, in five lines", 780, 920, 84, TEAL, "c", V("f05:there's his whole+0.6", "f07", .9))
    person("asha", 1600, 420, 260, P("f07"), "glad", -.7); txt("a company", 1600, 600, 48, INK, "semi", "c", P("f07:to a company")); hand("“so that's how you work”", 960, 920, 84, DEEP, "c", P("f07:this list tells", 1.0)); ic("badge-check", 1600, 720, 110, P("f07:than a certificate"), SOFT); cross(1600, 720, 0, 0)

# ---- g, undo
def s_diff():
    e = 1 - P("g05-0.4", .4)
    with grp(a=e):
        gone = P("g03:it's back", .6, io); rst = P("g04:the line he threw", .5); a = P("g01"); window(130, 190, 800, 360, "expenses.py", a, dark=True); codeline('print("expenses", 0)', 180, 340, 46, a); t = at("g01:he adds a line"); 
        if G.t > t and gone < 1: G.c.drawRoundRect(rect(146, 372, 768, 64), 8, 8, fill(0xFF6E3730, (1 - gone) * P(t))); codeline('print(totals["food"])', 180, 418, 46, 1.0, 1 - gone, (G.t - t) * 22)
        spark(860, 250, "g01:the program crashes", 130, RED); disc("triangle-alert", 860, 250, 60, V("g01:the program crashes", "g03:it's back"), "r"); mark(860, 250, True, P("g03:it's back+0.4"), 50)
        rows = [("g02:git diff", "git diff", "$"), (at("g02:git diff") + .7, "@@ -1 +1,2 @@", "d"), (at("g02:git diff") + .8, ' print("expenses", 0)', "o"), (at("g02:git diff") + .9, '+print(totals["food"])', "g"), ("g03:git restore", "git restore expenses.py", "$"), (at("g03:it's back"), "", "o")]
        Y = term(1000, 190, 790, 560, rows, "terminal: the real one", P("g02"), 42, 1.62); 
        if len(Y) == 6: loop(1048, Y[3] - 14, 30, 34, P("g02:a plus means", .6), MARK, 6); hand("this line is new", 1395, 860, 76, TEAL, "c", V("g02:a plus means", "g03", .8))
        photo(400, 790, .8, V("g03:how it was", "g04"), PY[:1], "the last photo", -3); u = clamp((G.t - at("g04:it's gone for")) / 1.6); 
        if rst > 0 and u < 1: chip('print(totals["food"])', 530 + 60 * u, 690 + 300 * u * u, 42, "r", rst * (1 - u * u), f="monob"); 
        txt("never in a photo", 530, 830, 50, RED, "semi", "c", V("g04:was never", None) * (1 - .0)); hand("gone for good", 530, 940, 92, RED, "c", P("g04:gone for good", .7)); disc("triangle-alert", 1395, 860, 66, V("g04", None), "r"); txt("careful with this one", 1395, 980, 46, INK, "semi", "c", P("g04:be careful"))
    if e < 1:
        photo(535, 560, 1.5, V("g05", "g05:what's in"), PY[:2], "in the album", -3); fil("expenses.py", 1385, 490, V(at("g05") + .25, "g05:what's in"), 480, h=110, size=48); txt("?", 1385, 760, 200, RED, "head", "c", V(at("g05") + .5, "g05:what's in")); head("the whole deal", 960, 200, 80, INK, "c", at("g05") + .1, a=V("g05", "g05:what's in"))
        for i, (s, l, k, c, n) in enumerate((("In a photo:", "safe", True, "g05:what's in", "shield-check"), ("Not in a photo:", "not safe", False, "g05:what isn't", "zap"))):
            x = 130 + 850 * i; p = P(c); o = wob(i, 5); ghost(x, 230, 810, 640, P("g05") * (1 - P(c, .3)), 30); card(x + o[0], 230 + o[1], 810, 640, "w", p, 30, hard=TEAL if k else RED); txt(s, x + 405, 350 + o[1], 64, INK, "semi", "c", p); head(l, x + 405, 790 + o[1], 120, TEAL if k else RED, "c", c + "+0.4")
            if k: photo(x + 405 + o[0], 530 + o[1], .85, p, PY[:2], "", -2)
            else: v = (G.t * .3) % 1; fil("expenses.py", x + 405 + 40 * math.sin(G.t * 1.7), 520 + 20 * math.sin(G.t * 2.3), p * (1 - .55 * (.5 + .5 * math.sin(G.t * 2))), 400, h=110, size=44, r=5 * math.sin(G.t * 1.9))

# ---- h, online
def s_push():
    e = 1 - P("h02-0.4", .4)
    with grp(a=e):
        al = P("h01"); card(130, 240, 560, 600, "w", al, 28, hard=INDIGO); disc("album", 220, 330, 56, al, "i"); txt("on his computer", 296, 346, 44, INK, "semi", a=al); g = P("h01:he makes a new"); window(1130, 240, 660, 600, "GitHub", g); grey(1210, 370, 480, 4, V("h01:he makes a new", "h01:empty project"), 90, 24, 3); waiting(1130, 240, 660, 600, V("h01", "h01:he makes a new"), size=130); gp = P("h01:git push", .3); txt("new project, empty", 1460, 600, 48, SOFT, "semi", "c", V("h01:empty project", "h01:git push")); ghost(1200, 380, 520, 380, V("h01:empty project", "h01:git push"), 20)
        for i in range(4):
            u = io((G.t - at("h01:git push") - .15 * i) / .9); x0, y0 = 280 + 250 * (i % 2), 520 + 210 * (i // 2); x1, y1 = 1330 + 260 * (i % 2), 450 + 210 * (i // 2); photo(x0, y0, .55, P(at("h01") + .1 * i), PY[:1 + i % 3], "", -3 + 2 * i)
            if u > 0: photo(lerp(x0, x1, u), lerp(y0, y1, u) - 90 * math.sin(math.pi * u), .55, 1, PY[:1 + i % 3], "", -3 + 2 * i)
        arrow(720, 640, 1100, 640, P("h01:he tells git"), DEEP, 9); txt("where it is", 910, 600, 46, SOFT, "semi", "c", P("h01:he tells git")); chip("git push", 910, 720, 54, "n", P("h01:git push"), f="monob")
    if e < 1:
        s = 1 - P("h03-0.4", .4)
        with grp(a=s): 
            window(420, 230, 1080, 440, "terminal", P("h02"), dark=True); caret(480, 400, 58, V("h02", "h02:asks for a password")); txt("Password for GitHub:", 480, 400, 58, NTEXT, "mono", a=P("h02:asks for a password")); n = int(clamp((G.t - at("h02:you type your")) * 9, 0, 12)); txt("•" * n, 480, 500, 70, MARK, "mono", rise=0); shake = 14 * math.sin(G.t * 40) * max(0, 1 - (G.t - at("h02:it says no")) / .5) if G.t > at("h02:it says no") else 0
            with grp(dx=shake): head("No.", 960, 640, 150, 0xFFFF9C8C, "c", "h02:it says no")
            person("lucas", 960, 850, 220, P("h02"), "oh" if G.t > at("h02:it says no") else "calm"); hand("it's the right one!", 1110, 870, 80, RED, a=P("h02:it says no+0.5", .7))
        if s < 1:
            t = 1 - P("h04-0.4", .4)
            with grp(a=t): 
                p = P("h03"); card(330, 270, 520, 520, "w", p, 30, hard=RED); G.c.drawRoundRect(rect(333, 273, 514, 120), 28, 28, fill(RED, p)); txt("August", 590, 355, 68, WHITE, "semi", "c", p); txt("?", 590, 640, 170, mix(HAIR, SOFT, .35), "semi", "c", V("h03", "h03:since august")); waiting(1050, 270, 640, 520, V("h03", "h03:you sign in"), size=130); head("2021", 590, 600, 190, INK, "c", "h03:since august"); txt("no more passwords here", 590, 720, 38, SOFT, "semi", "c", P("h03:doesn't take")); q = P("h03:you sign in"); arrow(880, 530, 1010, 530, q, DEEP, 10); window(1050, 270, 640, 520, "browser", q); ic("globe", 1370, 480, 140, q, TEAL); chip("Sign in", 1370, 670, 60, "g", P("h03:through the browser")); cx, cy = K((1700.0, 900.0), ("h03:through the browser", (1470.0, 710.0), .9)); ic("mouse-pointer", cx, cy, 84, q, INK)
            if t < 1:
                w5 = 1 - P("h05-0.4", .4)
                with grp(a=w5):
                    for i, (n, l, l2, c) in enumerate((("monitor", "Windows", "the window opens by itself", "h04:on windows"), ("laptop", "Mac and Linux", "one small tool from GitHub", "h04:on a mac"))): x = 130 + 850 * i; p = P(c); card(x, 240, 810, 560, "w", p, 28, hard=[TEAL, INDIGO][i]); disc(n, x + 130, 360, 80, p, "ti"[i]); txt(l, x + 250, 350, 64, INK, "semi", a=p); txt(l2, x + 250, 412, 38, SOFT, "sans", a=p)
                    waiting(980, 240, 810, 560, V("h04", "h04:on a mac"), r=28, size=130); ghost(1040, 520, 690, 170, V("h04:on a mac", "h04:there's a small"), 20)
                    window(250, 500, 570, 240, "Sign in", P("h04:git opens")); chip("Continue", 535, 655, 46, "g", P("h04:git opens+0.3")); card(1040, 520, 690, 170, "n", P("h04:there's a small"), 20); txt("$", 1080, 625, 60, 0xFF7FD6C6, "monob", a=P("h04:there's a small")); typed("gh auth login", 1140, 625, 60, NTEXT, "monob", "h04:g h auth", 9, hold=4); hand("once, and it remembers you", 960, 930, 84, TEAL, "c", P("h04:you do it once", .9))
                if w5 < 1:
                    a = 1 - w5; window(460, 220, 1000, 560, "Lucas's project, on the internet", a); [fil(f, 720 + 480 * (i % 2), 380 + 130 * (i // 2), P(at("h05") + .1 * i), 420, h=100, size=40) for i, f in enumerate([".gitignore"] + PY + ["README.md"])]; mark(1460, 220, True, P("h05:it goes through"), 54); spark(1460, 220, "h05:it goes through", 120)
                    for i, (wh, l, c, x) in enumerate((("maria", "see it", "h05:people can see", 270), ("tom", "read it", "h05:read it", 1650), ("nina", "use it", "h05:use it", 960))): p = P(c); y = 520 if i < 2 else 890; person(wh, x, y, 190 if i < 2 else 170, p, "glad", [.7, -.7, 0][i]); txt(l, x if i < 2 else x + 130, y + (150 if i < 2 else 16), 50, INK, "semi", "c" if i < 2 else "l", p)

# ---- i, the answer
P1, P2 = (1010, 545), (1470, 545)
def s_wrong():
    fd = P("i01", .6); card(130, 220, 470, 640, "w", fd, 28, hard=TEAL); ic("folder-open", 200, 290, 70, fd, TEAL); txt("his folder", 250, 306, 46, INK, "semi", a=fd); de = P("i03:he deletes the file", .6, io); ck = at("i02:click"); add = K(0.0, ("i02:the key goes on", 1.0, .7), (ck, 2.0, .5)); al = P("i02")
    ghost(730, 220, 1060, 640, P("i01:let's go back") * (1 - P("i02-0.4", .4)), 28); hand("the version where it went wrong", 1260, 560, 72, RED, "c", V("i01:the version", "i02", 1.0)); card(730, 220, 1060, 640, "w", al, 28, hard=INDIGO); ic("album", 800, 290, 70, al, INDIGO); txt("the album", 850, 306, 46, INK, "semi", a=al); hand("no ignore list", 365, 832, 58, RED, "c", V("i02:no list", "i03", .7)); chip("git add .", 365, 930, 52, "n", V("i02:git add", "i03"), f="monob")
    for i, f in enumerate([KEYF] + PY):
        y = 410 + 108 * i; a = P(at("i01") + .1 * i) * (1 - de if i == 0 else 1); fil(f, 365, y, a, 390, h=88, size=38, r=-8 * de if i == 0 else 0)
        if 0 < add < 2 and G.t < ck + .5: u = io(clamp(add - 1)) if add > 1 else 0; fil(f, lerp(lerp(365, 1000 + 0, min(add, 1)), P1[0], u), lerp(y, P1[1], u), 1 - u, 390, h=88, size=38)
    hs = P("i05:the key is still", .7, io); photo(*P1, 1.12 + .1 * hs, P(ck, .6), [KEYF] + PY, "First version", -2, hot=hs); flash(*P1, ck, 400, 450); t2 = at("i03:takes a new"); photo(*P2, 1.12 - .06 * hs, P(t2, .6), PY, "Remove key", 2); flash(*P2, t2, 400, 450)
    for c, x in (("i03:he sends it up", P1[0]), ("i03:sends that up", P2[0])): p = P(c, .7); chip("online too", x, 800, 36, "t", p, icon="cloud-upload")
    person("lucas", 365, 950, 0.1, 0) if 0 else None; hand("oh no", 365, 940, 90, RED, "c", V("i03:he sees it", "i03:he deletes", .5)); guess("i04", 365, 940, "how many?"); q = P("i04:so the newest"); loop(P2[0], P2[1], 215, 232, V("i04:so the newest", "i05", .7), TEAL, 6); hand("no key here", P2[0], 940, 72, TEAL, "c", V("i04:has no key", "i05", .7)); 
    num("2", 365, 940, "y", P("i05"), 130, 110, 84); loop(P1[0], P1[1] + 2, 232, 226, P("i05:the key is still+0.3", .8), RED, 8); hand("still in here", P1[0], 960, 80, RED, "c", V("i05:the key is still", "i05:deleting", .7)); loop(P2[0], P2[1], 205, 222, P("i05:it isn't in", .7), TEAL, 6); txt("an old photo doesn't change", 1230, 965, 56, INK, "semi", "c", P("i05:deleting"))
def s_proof():
    rows = [("i06:deleted it in", "git log --oneline", "$"), (at("i06:deleted it in") + .9, "4896d42 Remove key", "o"), (at("i06:deleted it in") + 1.0, "7f2f8c1 First version", "o"), ("i06:then we asked", "git show 7f2f8c1:.env", "$"), ("i06:and there it is", "WEATHER_API_KEY=made-up-key-7f3a", "y")]
    term(260, 220, 1400, 600, rows, "terminal: the real one", P("i06"), 54, 1.75); hand("a key we made up", 620, 940, 72, SOFT, "c", P("i06:we made a key", .8)); hand("and there it is!", 1300, 940, 96, RED, "c", P("i06:and there it is+0.3", .8)); spark(1100, 690, "i06:and there it is", 420, RED)
def s_lock():
    e = 1 - P("i08-0.4", .4)
    with grp(a=e):
        waiting(860, 230, 790, 320, V("i07", "i07:somebody may"), size=110); photo(420, 460, 1.35, P("i07"), [KEYF] + PY, "First version", -2); sx = K(720.0, ("i07:cut it out", 560.0, .8)); 
        with grp(sx, 420, r=180): ic("scissors", sx, 420, 160, P("i07:cut it out"), INK)
        txt("cut it out?", 420, 800, 56, SOFT, "semi", "c", P("i07:you could try")); 
        for i in range(3): photo(1000 + 250 * i, 390, .75, P(at("i07:somebody may") + .2 * i), [KEYF] + PY, "", [-4, 2, 5][i])
        txt("copies you can't reach", 1250, 580, 48, RED, "semi", "c", P("i07:have a copy")); b = P("i07:there are programs")
        for i in range(4): u = (G.t * .35 + i / 4) % 1; ic("bot", 950 + 200 * i, 740 + 12 * math.sin(G.t * 3 + i), 110, P(at("i07:there are programs") + .1 * i), INDIGO); ic("search", 1010 + 200 * i + 14 * math.sin(G.t * 2.2 + i), 790, 56, b, RED)
        txt("programs that look for keys", 1250, 890, 46, INK, "semi", "c", P("i07:search github")); ic("sun", 1010, 960, 60, P("i07:day and"), GOLDD) if 0 else None; hand("day and night", 1250, 970, 70, INDIGO, "c", P("i07:day and", .7))
    if e < 1:
        s = 1 - P("i09-0.4", .4)
        with grp(a=s): 
            [ghost(130 + 560 * i, 520, 470, 300, V("i08", c), 24) for i, c in enumerate(("i08:cancels the old", "i08:makes a new"))]; head("A lost house key?", 130, 270, 96, INK, cue="i08:treat it"); head("Change the lock.", 130, 390, 96, TEAL, cue="i08:you change"); c1 = P("i08:cancels the old"); disc("house", 1500, 420, 190, P("i08:lost house"), "t"); ic("lock", 1500, 690, 110, P("i08:you change"), TEAL)
            for i, (l, c, k) in enumerate((("the old key", "i08:cancels the old", False), ("the new key", "i08:makes a new", True))): x = 340 + 560 * i; p = P(c); card(x - 210, 520, 470, 300, "w", p, 24, hard=RED if not k else TEAL); ic("key-round", x - 100, 640, 120, p, RED if not k else TEAL); txt(l, x + 25, 765, 46, INK, "semi", "c", p); mark(x + 130, 640, k, P(at(c) + .5), 48)
            hand("the old one opens nothing now", 620, 930, 80, RED, "c", P("i08:the old one opens", 1.0))
        if s < 1:
            a = 1 - s; window(130, 220, 700, 330, ".gitignore", P("i09"), dark=True); ghost(130, 600, 1000, 290, V("i09", "i09:tells git"), 18); caret(190, 380, 60, V("i09", "i09:on the ignore")); codeline(".env", 190, 380, 60, P("i09:on the ignore")); term(130, 600, 1000, 290, [("i09:tells git to stop", "git rm --cached .env", "$"), (at("i09:tells git to stop") + 1.1, "rm '.env'", "o")], "terminal: the real one", P("i09:tells git"), 48, 1.6)
            hand("add it to the list", 900, 390, 76, TEAL, a=P("i09:on the ignore", .8)); hand("stop following it", 1190, 760, 76, TEAL, a=P("i09:stop following", .8)); card(900, 440, 890, 110, "y", P("i09:because the list"), 18, hard=GOLD); txt("The list only works for files Git doesn't know yet.", 1345, 507, 35, INK, "semi", "c", P("i09:because the list"))

# ---- j, a team
def s_team():
    e = 1 - P("j02-0.4", .4)
    with grp(a=e):
        disc("cloud", 960, 330, 150, P("j01:the project"), "g"); [photo(700 + 520 * i, 330, .5, P(at("j01:already online") + .1 * i), PY[:2], "", -3 + 6 * i) for i in range(2)]
        for i, w_ in enumerate(("asha", "lucas", "nina")):
            x = 400 + 560 * i; person(w_, x, 850, 190, P(at("j01:in a team") + .12 * i), "glad", [.5, 0, -.5][i]); u = io((G.t - at("j01:that brings") - .12 * i) / 1.0); trim(curve(960, 490, x, 740, [.15, 0, -.15][i]), P(at("j01:you start with") + .1 * i), HAIR, 6)
            if u > 0: photo(lerp(960, x + 160, u), lerp(400, 800, u), .5, 1, PY[:2], "", 4)
        chip("git clone", 960, 620, 60, "n", P("j01:git clone"), f="monob")
    if e < 1:
        y = 430; b = P("j02:you make a branch", 1.0, io); mg = P("j03:goes into the main", .8, io); line(130, y, 1790, y, P("j02", .9), DEEP, 10); [G.c.drawCircle(230 + 210 * i, y, 24 * back(P(at("j02") + .1 * i)), fill(DEEP)) for i in range(4)]; G.c.drawCircle(1070, y, 24 * back(P("j02:and nobody")), fill(DEEP)); G.c.drawCircle(1280, y, 24 * back(P("j03")), fill(DEEP)); txt("the main line", 130, y - 60, 48, DEEP, "semi", a=P("j02"))
        br = skia.Path(); br.moveTo(650, y); br.cubicTo(730, y, 740, 700, 850, 700); br.lineTo(1250, 700); trim(br, b, AMBER, 10); [G.c.drawCircle(880 + 170 * i, 700, 24 * back(P(at("j02:your own line") + .35 * i)), fill(AMBER)) for i in range(3)]; txt("your branch", 860, 790, 48, AMBER, "semi", a=P("j02:your own line")); hand("try anything here", 330, 720, 72, AMBER, "c", V("j02:you can try", "j03", .8))
        up = skia.Path(); up.moveTo(1250, 700); up.cubicTo(1420, 700, 1430, y, 1540, y); trim(up, mg, AMBER, 10); G.c.drawCircle(1540, y, 32 * back(P("j03:goes into the main+0.6")), fill(TEAL)); spark(1540, y, "j03:goes into the main+0.6", 90); pr = P("j03:open a pull"); card(1330, 560, 460, 340, "w", pr, 24, hard=TEAL); ic("git-pull-request", 1400, 625, 62, pr, TEAL); txt("pull request", 1445, 642, 44, INK, "semi", a=pr); grey(1370, 700, 330, 3, V("j03:open a pull", "j03:this is what"), 54, 20, 2); txt("“This is what I", 1370, 725, 36, SOFT, "sans", a=P("j03:this is what")); txt("changed. Please look.”", 1370, 775, 36, SOFT, "sans", a=P("j03:this is what")); person("asha", 1420, 845, 80, P("j03:somebody does"), "glad"); mark(1500, 845, True, P("j03:somebody does+0.4"), 28); txt("looks good", 1545, 857, 36, TEAL, "semi", a=P("j03:somebody does+0.4"))
        if G.t > at("j04") + .3:          # one round of the whole path: along the main line, down the branch, and back
            q = ((G.t - at("j04") - .3) / 4.2) % 1; pth = skia.Path(); pth.moveTo(230, y); pth.lineTo(650, y); pth.cubicTo(730, y, 740, 700, 850, 700); pth.lineTo(1250, 700); pth.cubicTo(1420, 700, 1430, y, 1540, y); pth.lineTo(1790, y); X_ = along(pth, q); G.c.drawCircle(X_[0], X_[1], 34, stroke(RED, 7, min(1, 8 * q, 8 * (1 - q))))
        hand("your first week, and none of it is new", 700, 960, 74, TEAL, "c", P("j04:in your first", 1.3))

def s_quiz(): quiz([("k02", 1, ["fatal: not a git repository", "What do you type first?"], "k03", "pwd", [("k03:where am i", "Where am I?"), ("k03:you're probably", "You're probably one folder too high.")], True), ("k04", 2, [".env is in an old commit. You add it", "to the ignore list. Is the key safe now?"], "k05", "No", [("k05:the old photo", "The old photo still has it."), ("k05:new key", "New key first, then clean up.")], False)])
def s_interview():
    b = lambda s: (s, DEEP, "bold"); n = lambda s: (s, INK, "sans")
    interview("What's the difference between Git and GitHub?", [("l02:git is a tool", [b("Git"), n(" is a tool on my computer. It saves commits.")]), ("l02:github is", [b("GitHub"), n(" keeps a copy online, so others can review.")]), ("l03:i stage", [b("add, commit, push"), n(": stage it, save it, send it.")]), ("l03:i keep my", [b("Small commits"), n(", each with a clear message.")]), ("l03:and secrets", [b("Secrets"), n(" stay out, from the first commit on.")])], tail=None); hand("+ why deleting the file won't help", 1480, 1022, 62, RED, "r", P("l04:why deleting", 1.0))
def s_end():
    e = 1 - P("m03-0.4", .4)
    with grp(a=e):
        for i, (n, s, c) in enumerate((("folder-open", "one folder of yours", "m01:take a folder"), ("clipboard-list", "the ignore list, first", "m01:write the ignore"), ("camera", "three photos, one idea each", "m01:then take three"), ("cloud-upload", "push it", "m01:and push"))): y = 270 + 160 * i; p = P(c); soon(148, y - 62, 760, 124, at("m01") + .8 + .12 * i, at(c) + .1, 62); disc(n, 210, y, 62, p, "taig"[i]); txt(s, 310, y + 19, 56, INK, "semi", a=p)
        p = P("m02", .7); o = wob(1, 5); card(1330 + o[0], 200 + o[1], 380, 720, "w", p, 54, sw=10, hard=DEEP); [bar(1365 + o[0], 380 + 110 * i + o[1], 310, 60, 1, "d", V("m02", "m02:that's your work"), 14, edge=False) for i in range(3)]; txt("your project", 1520 + o[0], 310 + o[1], 46, INK, "semi", "c", P("m02:open the page")); [fil(f, 1520 + o[0], 410 + 110 * i + o[1], P(at("m02:that's your work") + .12 * i), 310, h=86, size=32) for i, f in enumerate(["README.md", "expenses.py", "marks.py"])]; chip("send the link", 1520 + o[0], 830 + o[1], 34, "g", P("m02:you can send"), icon="send")
    if e < 1:
        a = 1 - e; m4 = P("m04", .5); term(260, 220, 1400, 250, [("m03:git status", "git status", "$")], "terminal", a, 78, 1.4); ic("eye", 1560, 380, 110, a, 0xFF7FD6C6); hand("look one more time", 960, 700, 96, TEAL, "c", V("m03:look one more", "m04", .8)); 
        for i, (s, l, c, k) in enumerate((("one second", "to look", "m04:it takes one", TEAL), ("all evening", "to change the locks", "m04:changing the locks", RED))): x = 260 + 720 * i; p = P(c); o = wob(i, 5); card(x + o[0], 560 + o[1], 680, 330, "w", p, 28, hard=k); head(s, x + 340 + o[0], 720 + o[1], 104, k, "c", c + "+0.2"); txt(l, x + 340 + o[0], 810 + o[1], 50, SOFT, "semi", "c", p)
SCENES = [("a01", s_open, "r"), ("a04", s_where, "r"), ("a05:an empty", s_term, "r"), ("b06", s_lost, "d"), ("c01", s_copies, "r"), ("c04", s_photos, "r"), ("d01", s_places, "d"), ("d07", s_table, "r"), ("e01", s_init, "r"), ("e04", s_key, "d"), ("e08", s_ignore, "r"), ("f01", s_commit, "u"), ("f02", s_msgs, "r"), ("f05", s_log, "d"), ("g01", s_diff, "r"), ("h01", s_push, "u"), ("i01", s_wrong, "r"), ("i06", s_proof, "d"), ("i07", s_lock, "r"), ("j01", s_team, "u"), ("k01", s_quiz, "r"), ("l01", s_interview, "d"), ("m01", s_end, "r")]
