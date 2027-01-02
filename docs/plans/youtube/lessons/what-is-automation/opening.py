"""The opening of What automation is: an email goes in, a reply comes out, and the chair is empty."""
def empty_chair():
    u = P("a01+0.1", .9, io); v = P("a01:answered-0.1", .8, io); n = P("a01:nobody", .5, back)
    card(190, 330, 420, 300, "w", 1, 28, hard=TEAL); ic("mail", 400, 455, 150, 1, TEAL, 1.6); txt("an email", 400, 592, 46, INK, "semi", "c")
    ghost(750, 300, 420, 360, 1, 28); ic("armchair", 960, 440, 170, 1, mix(SOFT, HAIR, .3), 1.5); txt("nobody", 960, 610, 54, RED, "head", "c", n)
    arrow(640, 480, 735, 480, u, SOFT, 7); arrow(1185, 480, 1290, 480, v, SOFT, 7); ghost(1310, 330, 420, 300, 1 - v, 28); card(1310, 330, 420, 300, "w", v, 28, hard=AMBER); ic("send", 1520, 455, 140, v, AMBER, 1.6); txt("the answer", 1520, 592, 46, INK, "semi", "c", v)
    hand("so who wrote back?", 960, 860, 112, RED, "c", P("a01:opens", .9))
def steps():
    head("Step by step", 960, 190, 112, INK, "c", "a02-0.2"); g = P("a02-0.3", .4); I4 = (("zap", "a"), ("scan-text", "t"), ("table", "i"), ("send", "t"))
    for i, (q, t) in enumerate(I4):
        x = 300 + 440 * i; p = P(f"a02:automation+{.32 * i:.2f}", .5); ghost(x - 120, 270, 240, 220, g * (1 - p), 26); card(x - 120, 270, 240, 220, "w", p, 26, hard=TONES[t][0]); ic(q, x, 380, 120, p, TONES[t][0], 1.7)
        if i: q_ = skia.Path(); q_.moveTo(x - 312, 380); q_.lineTo(x - 130, 380); flow(q_, P(f"a02:automation+{.32 * i - .1:.2f}", .4), TEAL, 6, 2, 9, .7)
    for i, (l, q) in enumerate((("copying emails", "copy"), ("the weekly report", "file-spreadsheet"), ("hiring someone", "users"))):
        x = 110 + 590 * i; p = P(f"a02:choose+{.16 * i:.2f}", .5); ghost(x, 640, 520, 190, g * (1 - p), 24); card(x, 640, 520, 190, "w", p, 24, hard=SOFT); disc(q, x + 100, 735, 54, p, "d"); fit(l, x + 172, 751, 325, 44, INK, "semi", "l", p)
    k = P("a02:first job", .5, back); num("1st?", 960, 905, "y", k, 220, 96, 60, "head", 20);
SCENES = [("a01", empty_chair, "r"), ("a02", steps, "r")]
