"""The opening of AI careers: three ads with the same title, and the verbs under it."""
def ads():
    for i, (v, t, h) in enumerate((("build, debug", "t", TEAL), ("connect, train", "i", INDIGO), ("decide, talk", "a", AMBER))):
        x = 190 + 540 * i; p = 1 if i == 0 else P(f"a01:three+{.2 * i:.2f}", .5, back); ghost(x, 190, 460, 480, 1 - p, 28); card(x, 190, 460, 480, "w", p, 28, hard=h); txt("AI Engineer", x + 230, 300, 66, INK, "head", "c", p); [G.c.drawRoundRect(rect(x + 60, 360 + 50 * k, 340 - 70 * (k % 2), 20), 10, 10, fill(HAIR, p)) for k in range(3)]
        q = P(f"a01:completely+{.25 * i:.2f}", .5, back); card(x + 40, 540, 380, 90, t, q, 45); txt(v, x + 230, 602, 48, INK, "semi", "c", q)
    hand("three different Mondays", 960, 890, 140, RED, "c", P("a01:different", .8))
def read():
    head("Read the ad properly", 960, 190, 112, INK, "c", "a02-0.2"); g = P("a02-0.3", .4); p = P("a02:read", .5, back); ghost(190, 300, 740, 560, g * (1 - p), 28); card(190, 300, 740, 560, "w", p, 28, hard=DEEP); txt("? ? ?", 560, 400, 72, SOFT, "head", "c", p)
    for i, t in enumerate(("y", "t", "t", "r", "t")):
        y = 455 + 76 * i; G.c.drawRoundRect(rect(250, y, 560 - 60 * (i % 3), 30), 15, 15, fill(HAIR, p)); q = P(f"a02:properly+{.16 * i:.2f}", .4, back); card(840, y - 12, 54, 54, t, q, 10)
    r = P("a02:role", .6, back); ghost(1010, 300, 720, 560, g * (1 - r), 28); card(1010, 300, 720, 560, "w", r, 28, hard=TEAL); disc("map-pin", 1370, 480, 110, r, "t"); txt("closer than", 1370, 690, 76, INK, "head", "c", P("a02:closer", .5)); txt("you think", 1370, 780, 76, INK, "head", "c", P("a02:think", .5))
SCENES = [("a01", ads, "r"), ("a02", read, "r")]
