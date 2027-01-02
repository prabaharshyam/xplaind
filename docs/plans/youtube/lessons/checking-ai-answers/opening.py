"""The opening of Checking an AI answer: every line looks fine."""
def fine():
    window(380, 150, 1160, 620, "AI answer", 1); u = io((G.t - at("a01:check")) / 2.0)
    for i, w_ in enumerate((780, 860, 700, 820, 560)): y = 290 + 90 * i; bar(560, y - 14, w_, 28, 1, "d", 1, 14, edge=False); mark(480, y, True, P(f"a01:check+{.3 + .34 * i:.2f}", .35), 32)
    disc("search", lerp(1380, 1500, .5 + .5 * math.sin(G.t * 2)), lerp(280, 640, u), 84, P("a01:check", .5), "y"); hand("nothing wrong… or is there?", 960, 900, 108, RED, "c", P("a01:can't see", 1.1))
def routine():
    head("A small routine", 960, 190, 112, INK, "c", "a02-0.2"); g = P("a02-0.3", .4)
    for i in range(5): x = 300 + 330 * i; p = P(f"a02:small+{.15 * i:.2f}", .5, back); ghost(x - 85, 290, 170, 170, g * (1 - p), 85); num(str(i + 1), x, 375, "taiyt"[i], p, 170, 170, 96, "head", 85); line(x + 95, 375, x + 235, 375, P(f"a02:small+{.15 * i + .1:.2f}", .3) if i < 4 else 0, HAIR, 7)
    s = P("a02:takes", .5); ghost(510, 590, 300, 300, g * (1 - s), 150); t = io((G.t - at("a02:takes")) / 1.6); cx, cy = 660, 740
    if s > 0:
        with pop(cx, cy, s): G.c.drawCircle(cx, cy, 150, fill(WHITE)); G.c.drawCircle(cx, cy, 150, stroke(HAIR, 20)); A = skia.Path(); A.addArc(rect(cx - 150, cy - 150, 300, 300), -90, 359.9 * t); G.c.drawPath(A, stroke(TEAL, 20)); txt(str(int(round(10 * t))), cx, cy + 50, 140, INK, "head", "c")
    txt("seconds", 870, 745, 110, TEAL, "head", a=P("a02:ten", .5)); txt("for most answers", 875, 830, 58, SOFT, "semi", a=P("a02:most", .5))
SCENES = [("a01", fine, "r"), ("a02", routine, "r")]
