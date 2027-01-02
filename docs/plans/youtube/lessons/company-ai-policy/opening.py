"""The opening of Company AI policy: a customer list in a private account, and three words."""
def pasted():
    card(190, 190, 620, 460, "w", 1, 28, hard=AMBER); disc("sheet", 300, 290, 60, 1, "a"); txt("customers.xlsx", 385, 304, 44, INK, "mono"); [G.c.drawRoundRect(rect(250, 400 + 60 * k, 480 - 60 * (k % 2), 26), 13, 13, fill(HAIR, 1)) for k in range(4)]
    p = P("a01:private", .6, back); ghost(1110, 190, 620, 460, 1 - p, 28); card(1110, 190, 620, 460, "w", p, 28, hard=RED); disc("user", 1420, 360, 100, p, "r"); txt("private account", 1420, 570, 64, INK, "head", "c", p); q = P("a01:paste", .6); line(840, 420, 1080, 420, q, INK, 9)
    hand("ever done this?", 960, 890, 150, RED, "c", P("a01:account", .6))
def words():
    head("Any AI policy in two minutes", 960, 190, 108, INK, "c", "a02-0.2"); g = P("a02-0.3", .4)
    for i, (q, n, t, h) in enumerate((("wrench", "the tool", "t", TEAL), ("database", "the data", "i", INDIGO), ("eye", "your eyes", "a", AMBER))):
        x = 190 + 540 * i; p = P(f"a02:rules+{.28 * i:.2f}", .6, back); ghost(x, 310, 460, 320, g * (1 - p), 28); card(x, 310, 460, 320, "w", p, 28, hard=h); disc(q, x + 230, 430, 82, p, t); txt(n, x + 230, 580, 62, INK, "head", "c", p)
    s = P("a02:wrong", .6, back); ghost(360, 740, 1200, 180, g * (1 - s), 90); card(360, 740, 1200, 180, "r", s, 90); ic("phone-call", 490, 830, 84, s, RED, 2); txt("and if something goes wrong?", 1020, 852, 66, INK, "head", "c", s)
SCENES = [("a01", pasted, "r"), ("a02", words, "r")]
