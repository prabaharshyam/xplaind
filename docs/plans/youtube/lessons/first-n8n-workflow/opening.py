"""The opening of Your first n8n workflow: four blocks on a line, and one rule."""
def empty():
    ghost(260, 200, 1400, 420, 1, 40); p = P("a01:build", .6, back); card(700, 290, 520, 240, "w", 1, 34, hard=TEAL); disc("plus", 840, 410, 70, 1, "t"); txt("n8n", 1030, 448, 120, INK, "head", "c", p)
    hand("your first automation", 960, 860, 150, TEAL, "c", P("a01:first", .8))
def build():
    head("Step by step", 960, 190, 112, INK, "c", "a02-0.2"); g = P("a02-0.3", .4)
    for i, (q, n, t, h) in enumerate((("play", "start", "t", TEAL), ("sparkles", "tidy up", "i", INDIGO), ("split", "decide", "a", AMBER), ("send", "send", "t", TEAL))):
        x = 190 + 400 * i; p = P(f"a02:build+{.28 * i:.2f}", .6, back); ghost(x, 320, 340, 300, g * (1 - p), 28); card(x, 320, 340, 300, "w", p, 28, hard=h); disc(q, x + 170, 435, 72, p, t); txt(n, x + 170, 575, 54, INK, "head", "c", p)
        if i: line(x - 54, 470, x - 8, 470, p, INK, 6)
    r = P("a03:rule", .6, back); ghost(460, 740, 1000, 170, g * (1 - r), 85); card(460, 740, 1000, 170, "y", r, 85); txt("the one rule: ? ? ?", 960, 850, 76, INK, "head", "c", r)
SCENES = [("a01", empty, "r"), ("a02", build, "r")]
