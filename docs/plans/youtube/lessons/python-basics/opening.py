"""The opening of Python basics: an empty window, a first program, and a quiet mistake."""
def never():
    window(300, 170, 1320, 480, "first.py", 1, dark=True); typed("# your first line", 380, 340, 70, NTEXT, "mono", "a01:written", 26, a=1)
    hand("that's fine", 960, 880, 170, TEAL, "c", P("a02:fine-0.2", .6))
def program():
    head("From nothing", 960, 190, 112, INK, "c", "a03-0.2"); window(190, 290, 900, 440, "lunch.py", P("a03-0.2", .4), dark=True)
    for i, s in enumerate(("total = 0", "for order in orders:", "    total += bill(order)", "print(total)")): typed(s, 250, 410 + 84 * i, 52, NTEXT, "mono", f"a03:build+{.4 * i:.2f}", 40, a=P("a03-0.2", .4))
    g = P("a03-0.3", .4)
    for y, s, t, h, cue in ((290, "$6.40", "t", TEAL, "a03:program"), (520, "$3.00", "r", RED, "a03:mistake")):
        p = P(cue, .6, back); ghost(1200, y, 530, 210, g * (1 - p), 28); card(1200, y, 530, 210, t, p, 28); txt(s, 1465, y + 145, 120, h, "head", "c", p)
    hand("and no error at all", 960, 900, 140, RED, "c", P("a03:won't", .8))
SCENES = [("a01", never, "r"), ("a03", program, "r")]
