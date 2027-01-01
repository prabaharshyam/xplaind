"""The intro, the same in every video: who is talking, why, and into the lesson. The opening of the lesson (OPEN) comes first."""
def hello():
    me(520, 520, 290, P("b01-0.25", .6)); hand("Hi there!", 920, 300, 120, TEAL, a=P("b01", .6)); head("I'm Shyam", 915, 455, 168, INK, cue="b01:I'm")
    a = P("b02:working", .6); card(920, 540, 860, 130, "w", a, 24, hard=TEAL); disc("brain-circuit", 995, 605, 44, a, "t"); txt("working in AI", 1066, 622, 50, INK, "semi", a=a); k = P("b02:couple of years", .5); txt("a couple of years", 1750, 620, 36, TEAL, "semi", "r", k)
    b = P("b02:and I'm now", .6); card(920, 712, 860, 196, "w", b, 24, hard=AMBER); txt("now at one of the world's", 1066, 785, 42, SOFT, "sans", a=b); txt("top automobile companies", 1066, 842, 50, INK, "semi", a=P("b02:top automobile", .6))
    if b > 0: disc("building-2", 995, 790, 44, b, "a"); u = io((G.t - at("b02:one of")) / 2.6); line(950, 886, 1750, 886, b, HAIR, 4); x = lerp(960, 1700, u); ic("car", x, 866 + 1.2 * math.sin(G.t * 30) * (1 if 0 < u < 1 else 0), 46, b, AMBER, 2.2)
def _tangle(u, n=420):
    """One line that starts as a knot and ends as a calm curve: u from 0 to 1."""
    p = skia.Path()
    for i in range(n + 1):
        s = i / n; q = s * 2 * math.pi; w = math.sin(math.pi * s) ** .55; kx = 960 + w * (330 * math.sin(5 * q + .6) + 120 * math.sin(11 * q)) + (s - .5) * 1150 * (1 - w * .7); ky = 590 + w * (185 * math.sin(7 * q + 1.1) + 70 * math.cos(13 * q)); lx = 330 + 1260 * s; ly = 590 - 70 * math.sin(2 * math.pi * s) * (1 - .35 * u); (p.moveTo if i == 0 else p.lineTo)(lerp(kx, lx, u), lerp(ky, ly, u))
    return p
def mission():
    head("My mission", 960, 200, 118, INK, "c", "b03"); u = io((G.t - at("b03:simple") + .25) / 1.5); d = P("b03+0.1", 1.0, io)
    trim(_tangle(u), d, mix(RED, TEAL, u), lerp(7, 13, u)); a = P("b03:simple+0.9", .5, back)
    if d > .9: G.c.drawCircle(330 if u > .98 else lerp(385, 330, u), 590, 20, fill(mix(RED, TEAL, u)))
    chip("AI", 250, 590, 62, "r" if u < .5 else "t", P("b03+0.2", .5)); txt("simple, and less intimidating", 960, 900, 72, TEAL, "head", "c", P("b03:simple+0.1", .6)); disc("lightbulb", 1660, 590, 78, a, "y", GOLDD); spark(1660, 590, "b03:simple+1.0", 130)
def role():
    k = P("b03:and help-0.2", .6); card(150, 380, 560, 400, "d", k, 28, hard=SOFT); ic("briefcase", 430, 530, 130, k, SOFT, 1.6); txt("your role today", 430, 715, 54, INK, "head", "c", k)
    b = P("b03:move into", .7); ghost(1210, 380, 560, 400, k * (1 - b), 28); card(1210, 380, 560, 400, "g", b, 28, hard=GOLD); ic("brain-circuit", 1490, 530, 130, b, WHITE, 1.6); txt("an AI role", 1490, 715, 64, WHITE, "head", "c", b)
    path = curve(430, 372, 1490, 372, .0); path = skia.Path(); path.moveTo(430, 372); path.cubicTo(620, 120, 1300, 120, 1490, 372); trim(path, P("b03:move into-0.1", .8, io), HAIR, 7, dash=(18, 16)); m = io((G.t - at("b03:move into") - .15) / 1.35); x, y, _ = along(path, m); who = lerp(0, 1, m)
    r = P("b03:before", .5); bx = lerp(-180, 430, out5((G.t - at("b03:before") - .05) / .8))
    if r > 0: card(150, 380, 560, 400, "r", r * .999, 28, hard=RED); disc("bot", bx, 530, 92, r, "r"); txt("taken by AI", 430, 715, 54, RED, "head", "c", P("b03:replaces", .5))
    person("new", x, y - 92, 200, k, mood="glad" if m > .9 else "calm", look=.8 if m < .95 else 0)
    head("before AI replaces yours", 960, 930, 84, INK, "c", "b03:before")
def waste():
    head("Without wasting", 960, 215, 112, INK, "c", "b03:without")
    for i, (q, l, tone, cue, s) in enumerate((("calendar-days", "months", "a", "b03:months", 64), (None, "lakhs of rupees", "i", "b03:lakhs", 60), ("graduation-cap", "the wrong courses", "r", "b03:the wrong", 54))):
        x = 110 + 590 * i; a = P(cue, .55); ghost(x, 320, 520, 440, P("b03:without", .5) * (1 - a), 28); card(x, 320, 520, 440, "w", a, 28, hard=TONES[tone][0])
        if a > 0:
            if q: ic(q, x + 260, 490, 170, a, TONES[tone][0], 1.5)
            else: txt("₹", x + 260, 560, 210, INDIGO, "bold", "c", a)
            txt(l, x + 260, 700, s, INK, "head", "c", a); cross(x + 260, 500, 128, P(f"b03:courses+{.1 * i - .1:.1f}", .5), 17)
def dive():
    a = P("b04", .5); me(960, 360, 170, a); head("Let's dive in", 960, 760, 200, DEEP, "c", "b04"); under(560, 810, 800, P("b04:dive", .6), GOLD, 14)
SCENES = OPEN + [("b01", hello, "d"), ("b03", mission, "r"), ("b03:and help", role, "r"), ("b03:without", waste, "d"), ("b04", dive, "r")]
