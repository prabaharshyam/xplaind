"""The opening of Files and errors: one bad row, and a tempting way to hide it."""
def crash():
    window(190, 170, 760, 520, "payments.csv", 1); R = (("55", "40.00"), ("56", "35.00"), ("57", "N/A"), ("58", "40.00"))
    for i, (a, b) in enumerate(R):
        y = 320 + 100 * i; line(240, y + 34, 900, y + 34, 1, HAIR, 3)
        if i == 2: marker(250, y - 52, 640, 76, P("a01:bad", .5), REDF)
        txt(a, 280, y, 56, SOFT, "mono"); txt(b, 860, y, 56, RED if i == 2 else INK, "mono", "r")
    p = P("a01:crashes", .6, back); ghost(1030, 170, 700, 520, 1 - p, 28); card(1030, 170, 700, 520, "r", p, 28, hard=RED); disc("circle-x", 1380, 350, 96, p, "r"); txt("ValueError", 1380, 570, 84, RED, "mono", "c", p)
    hand("just ignore it?", 960, 890, 150, RED, "c", P("a02:ignore", .7))
def right():
    head("The right way", 960, 190, 112, INK, "c", "a03-0.2"); g = P("a03-0.3", .4)
    for i, (q, n, t, h, cue) in enumerate((("file-text", "read the file", "t", TEAL, "a03:read"), ("list-checks", "note the problems", "a", AMBER, "a03:errors"))):
        x = 190 + 800 * i; p = P(cue, .6, back); ghost(x, 320, 740, 400, g * (1 - p), 28); card(x, 320, 740, 400, "w", p, 28, hard=h); disc(q, x + 370, 475, 96, p, t); txt(n, x + 370, 660, 70, INK, "head", "c", p)
    hand("and a total you can trust", 960, 910, 130, TEAL, "c", P("a03:right", .7))
SCENES = [("a01", crash, "r"), ("a03", right, "r")]
