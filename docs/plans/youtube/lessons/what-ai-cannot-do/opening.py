"""The opening of What AI cannot do: the same voice, right or wrong."""
def sure():
    disc("bot", 400, 430, 170, 1, "t"); bubble(680, 250, 920, 200, "w", 1); txt("I'm completely sure.", 745, 378, 84, INK, "head"); k = P("a01:wrong", .5, back)
    card(900, 530, 560, 160, "r", k, 26, hard=RED); txt("and wrong", 1180, 640, 92, RED, "head", "c", k); hand("when can you trust it?", 960, 890, 124, DEEP, "c", P("a02", .9))
def six():
    head("Six things AI can't do", 960, 190, 108, INK, "c", "a03-0.2"); g = P("a03-0.3", .4)
    for i in range(6): x, y = 130 + 330 * (i % 3), 280 + 300 * (i // 3); p = P(f"a03:six+{.13 * i:.2f}", .5, back); ghost(x, y, 290, 260, g * (1 - p), 24); card(x, y, 290, 260, "w", p, 24, hard=(TEAL, AMBER, INDIGO)[i % 3]); txt(str(i + 1), x + 145, y + 180, 150, (TEAL, AMBER, INDIGO)[i % 3], "head", "c", p)
    p = P("a03:one picture", .6); ghost(1210, 280, 560, 560, g * (1 - p), 28); card(1210, 280, 560, 560, "y", p, 28, hard=GOLDD); ic("image", 1490, 500, 230, p, INK, 1.4); txt("one picture", 1490, 760, 72, INK, "head", "c", P("a03:picture", .5))
SCENES = [("a01", sure, "r"), ("a03", six, "r")]
