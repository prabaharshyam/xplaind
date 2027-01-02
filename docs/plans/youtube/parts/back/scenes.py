"""The outro, the same in every video except for the next lesson's name."""
SHOT = {k: load_(f"{BRAND}/product/{k}-light.webp") for k in ("roadmap", "report", "call")}; CLICK = "o01:subscribing+0.3"
def ask():
    a = P("o01-0.3", .6); disc("thumbs-up", 960, 250, 104, a, "y", GOLDD); head("Was this helpful?", 960, 520, 150, INK, "c", "o01:if this"); c = at(CLICK); k = P("o01:please", .6)
    with grp(960, 760, z=1 + .03 * pulse("o01:subscribing", .6)): subscribe(960, 760, c, 84, k)
    reach(1560, 1060, 985, 775, c, 1.5)
LESSONS = ["What AI is", "Prompting", "Python basics", "Git", "AI at work", "Workflows", "SQL", "AI and jobs"]
def more():
    me(330, 430, 190, P("o02-0.3", .6)); head("More videos like this", 640, 215, 92, INK, cue="o02:more videos")
    for i, n in enumerate(LESSONS):
        x = 640 + 290 * (i % 4); y = 275 + 205 * (i // 4); a = P(f"o02:to make+{.13 * i:.2f}", .5); g = P("o02", .5); ghost(x, y, 262, 172, g * (1 - a), 16); card(x, y, 262, 172, "w", a, 16, hard=TONES["taiy"[i % 4]][0])
        if a > 0: G.c.drawCircle(x + 131, y + 66, 34, fill(TONES["taiy"[i % 4]][0], a)); p = skia.Path(); p.moveTo(x + 121, y + 48); p.lineTo(x + 121, y + 84); p.lineTo(x + 150, y + 66); p.close(); G.c.drawPath(p, fill(WHITE, a)); txt(n, x + 131, y + 144, 27, INK, "semi", "c", a)
    for i, w in enumerate(("asha", "sam", "maria", "leo", "sana", "jonas", "nina", "ravi", "divya")): a = P(f"o02:help everyone+{.07 * i - .1:.2f}", .5); person(w, 200 + 190 * i, 845 + 10 * math.sin(G.t * 2 + i), 150, a, mood="glad")
def lines_(x, y, w, n, a): [bar(x, y + 30 * i, w * (1, .86, .94, .6)[i % 4], 12, 1, "d", a, 6, edge=False) for i in range(n)]
def feature(i, name, tone, draw):
    x, y, w, h = 110 + 580 * (i % 3), 205 + 410 * (i // 3), 540, 372; a = P(f"o03+{.36 * i:.2f}", .6); ghost(x, y, w, h, P("o03-0.3", .4) * (1 - a), 24)
    if a <= 0: return
    card(x, y, w, h, "w", a, 24, hard=TONES[tone][0])
    with pop(x + w / 2, y + h / 2, a):
        with clip(x + 2, y + 2, w - 4, h - 4, 22), clip(x, y, w, h - 76): draw(x, y, w, h - 76, a)
        line(x, y + h - 76, x + w, y + h - 76, 1, INK, 3, fade=a); txt(name, x + 28, y + h - 25, 37, INK, "head", a=a, rise=0); ic("arrow-up-right", x + w - 42, y + h - 38, 36, a, TONES[tone][0], 2.2)
def d_road(x, y, w, h, a): pic(SHOT["roadmap"], x + 2, y + 2, w - 4, h - 2, 0, (190, 0, 1020), a)
def d_qa(x, y, w, h, a):
    bubble(x + 30, y + 34, 400, 84, "t", a, spring=False); txt("What is RAG?", x + 62, y + 88, 38, DEEP, "semi", a=a); b = P("o03+1.1", .5); card(x + 90, y + 150, 420, 176, "w", b, 18, soft=False, spring=False); txt("Model answer", x + 116, y + 192, 28, TEAL, "semi", a=b); lines_(x + 116, y + 214, 360, 3, b)
def d_proj(x, y, w, h, a):
    for i, (q, l) in enumerate((("file-text", "RAG app"), ("bot", "Multi-step agent"), ("workflow", "Personal AI workflow"))): b = P(f"o03+{1.0 + .2 * i:.2f}", .5); yy = y + 30 + 88 * i; card(x + 30, yy, w - 60, 72, "w", b, 14, soft=False, spring=False, edge=HAIR); disc(q, x + 72, yy + 36, 25, b, "a"); txt(l, x + 114, yy + 47, 31, INK, "semi", a=b); mark(x + w - 68, yy + 36, True, P(f"o03+{1.9 + .25 * i:.2f}", .4), 19)
def d_paper(x, y, w, h, a):
    for i in (2, 1, 0): b = P(f"o03+{1.2 + .15 * (2 - i):.2f}", .6); card(x + 120 + 44 * i, y + 30 + 14 * i, 250, 330, "w", b, 10, soft=False, spring=False, edge=SOFT)
    txt("Attention", x + 142, y + 88, 32, INK, "head", a=P("o03+1.5")); txt("Is All You Need", x + 142, y + 124, 27, INK, "head", a=P("o03+1.5")); lines_(x + 142, y + 150, 200, 5, P("o03+1.6")); disc("book-marked", x + 462, y + 90, 46, P("o03+1.7"), "i")
def d_call(x, y, w, h, a):
    G.c.drawRect(rect(x, y, w, h), fill(NIGHT, a)); u = .5 + .5 * math.sin(G.t * 3.1) * math.sin(G.t * 7.3); cx, cy = x + 130, y + h / 2; [G.c.drawCircle(cx, cy, 74 + k * (10 + 9 * u), fill(0xFF7FD1C7, a * .13)) for k in (2, 1)]
    g = skia.Paint(AntiAlias=True, Shader=skia.GradientShader.MakeRadial((cx - 24, cy - 28), 120, [0xFFBFEDE5, 0xFF3C9C94, 0xFF12484A, 0xFFD9B26A], [0, .45, .85, 1]), Alphaf=a); G.c.drawCircle(cx, cy, 72, g); txt("Zarina", x + 250, y + 92, 44, WHITE, "head", a=a); txt("AI interviewer", x + 250, y + 130, 27, NDIM, "sans", a=a); txt("How do you evaluate", x + 238, y + 200, 27, NTEXT, "semi", a=P("o03+2.1")); txt("a RAG system?", x + 238, y + 236, 27, NTEXT, "semi", a=P("o03+2.2"))
def d_rep(x, y, w, h, a): pic(SHOT["report"], x + 2, y + 2, w - 4, h - 2, 0, (20, 24, 1360), a)
def further():
    t = "o03:explained"; k = P(t, .6); marker(700, 88, 520, 76, k); head("Ready to go further?", 960, 150, 84, INK, "c", "o03", a=1 - P(t + "-0.15", .25)); head("xplaind.app", 960, 152, 100, DEEP, "c", t)
    for i, f in enumerate((("Roadmaps", "t", d_road), ("Interview Q&As", "i", d_qa), ("Projects", "a", d_proj), ("Papers", "i", d_paper), ("AI mock interview", "t", d_call), ("Your interview report", "a", d_rep))): feature(i, *f)
def bye():
    a = P("o04-0.35", .6); head("See you in the next one", 960, 190, 112, INK, "c", "o04"); x, y, w, h = 130, 300, 960, 540; card(x, y, w, h, "w", a, 26, hard=DEEP); txt("Watch next", x + 60, y + 90, 40, TEAL, "semi", a=a); N = I.NEXT
    def wrap(size):
        rows = [""]
        for s in N.split():
            if tw(rows[-1] + " " + s, size, "head") > w - 130: rows.append("")
            rows[-1] = (rows[-1] + " " + s).strip()
        return rows
    rows, size, y0, dy = wrap(92), 92, 215, 100
    if len(rows) > 2: rows, size, y0, dy = wrap(80), 80, 185, 86          # a long title: smaller, so its line stays clear of the logo
    if size == 80 and len(rows) == 2: y0 = 205
    for i, s in enumerate(rows): txt(s, x + 60, y + y0 + dy * i, size, INK, "head", a=a)
    under(x + 62, y + y0 + 35 + dy * (len(rows) - 1), 330, P("o04+0.5", .6), GOLD, 12); logo(x + 60, y + h - 86, 34, a); q = P("o04+0.6", .5); disc("play", x + w - 130, y + h - 130, 74, q, "g")
    me(1455, 500, 180, P("o04-0.1", .6)); txt("Subscribe to master AI", 1455, 775, 50, INK, "head", "c", P("o04+0.3")); txt("and move into an AI role", 1455, 832, 42, SOFT, "sans", "c", P("o04+0.45"))
    txt("xplaind.app", 960, 965, 76, DEEP, "head", "c", P("o04+0.8"))
SCENES = [("o01", ask, "r"), ("o02", more, "r"), ("o03", further, "d"), ("o04", bye, "r")]
