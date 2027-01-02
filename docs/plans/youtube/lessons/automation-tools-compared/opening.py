"""The opening of Automation tools compared: the same job, three bills."""
def tools():
    for i, (n, t, h, cue, b) in enumerate((("Make", "i", INDIGO, "a01:make", 150), ("Zapier", "a", AMBER, "a01:zapier", 340), ("Power Automate", "t", TEAL, "a01:power", 230))):
        x = 190 + 540 * i; p = 1 if i == 0 else P(cue, .6, back); ghost(x, 190, 460, 220, 1 - p, 28); card(x, 190, 460, 220, "w", p, 28, hard=h); txt(n, x + 230, 320, 54, INK, "head", "c", p)
        q = P(f"a02:cost+{.15 * i:.2f}", .5, back); ghost(x + 90, 560, 280, 200, P("a02:same", .4) * (1 - q), 20); card(x + 90, 560, 280, 200, t, q, 20); ic("receipt", x + 160, 660, 76, q, h, 2); txt("$ ?", x + 280, 685, 84, INK, "head", "c", q); line(x + 230, 420, x + 230, 548, q, HAIR, 7)
    txt("one job, three bills", 960, 920, 84, RED, "head", "c", P("a02:different", .5))
def bill():
    head("Know the bill first", 960, 190, 112, INK, "c", "a03-0.2"); g = P("a03-0.3", .4)
    for i, (q, n, t, h, cue) in enumerate((("calculator", "work out the bill", "a", AMBER, "a03:bill"), ("hammer", "then build it", "t", TEAL, "a03:build"))):
        x = 190 + 800 * i; p = P(cue, .6, back); ghost(x, 320, 740, 400, g * (1 - p), 28); card(x, 320, 740, 400, "w", p, 28, hard=h); disc(q, x + 370, 475, 96, p, t); txt(n, x + 370, 660, 70, INK, "head", "c", p)
        if i: line(948, 520, 972, 520, p, INK, 8)
SCENES = [("a01", tools, "r"), ("a03", bill, "r")]
