"""The opening of AI for research: four pages, fourteen sources, and one question."""
def pages():
    for i in range(4):
        x = 190 + 215 * i; p = 1 if i == 0 else P(f"a01:four+{.15 * i:.2f}", .4, back); card(x, 200, 190, 270, "w", p, 14); [G.c.drawRoundRect(rect(x + 26, 240 + 40 * k, 138 - 30 * (k % 2), 16), 8, 8, fill(HAIR, p)) for k in range(5)]
    txt("4 pages", 608, 570, 76, INK, "head", "c", P("a01:pages", .4))
    for i in range(14): p = P(f"a01:fourteen+{.04 * i:.2f}", .3, back); disc("link", 1160 + 92 * (i % 7), 270 + 120 * (i // 7), 38, p, "i")
    txt("14 sources", 1436, 570, 76, INK, "head", "c", P("a01:sources", .4)); hand("can you trust them?", 960, 850, 160, RED, "c", P("a02:trust-0.2", .7))
def check():
    head("Check it in minutes", 960, 190, 112, INK, "c", "a03-0.2"); g = P("a03-0.3", .4)
    for i, (q, n, t, h, cue) in enumerate((("scan-search", "check first", "t", TEAL, "a03:check"), ("signpost", "then decide", "i", INDIGO, "a03:decision"))):
        x = 190 + 800 * i; p = P(cue, .6, back); ghost(x, 320, 740, 380, g * (1 - p), 28); card(x, 320, 740, 380, "w", p, 28, hard=h); disc(q, x + 370, 470, 92, p, t); txt(n, x + 370, 645, 70, INK, "head", "c", p)
    hand("before it costs you money", 960, 890, 130, RED, "c", P("a03:costs", .8))
SCENES = [("a01", pages, "r"), ("a03", check, "r")]
