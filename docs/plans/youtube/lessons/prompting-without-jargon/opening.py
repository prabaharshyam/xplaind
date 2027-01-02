"""The opening of Prompting without jargon: no magic words."""
def magic():
    disc("wand-sparkles", 960, 330, 130, 1, "i"); W3 = ("\u201cAct as a genius\u201d", "\u201cUltra mode\u201d", "\u201c10x prompt\u201d")
    for i, s in enumerate(W3): x, y = ((430, 560), (960, 640), (1490, 560))[i]; w = wob(i, 6); p = 1.0 if i == 0 else P(f"a01+{.2 * i:.1f}", .5); chip(s, x + w[0], y + w[1], 54, "i", p); v = tw(s, 54, "semi") / 2 + 20; line(x + w[0] - v, y + w[1] + 6, x + w[0] + v, y + w[1] - 6, P(f"a01:magic+{.12 * i:.2f}", .4), RED, 12)
    hand("no magic words", 960, 860, 130, RED, "c", P("a01:magic", .9))
def four():
    head("Four simple things", 960, 200, 112, INK, "c", "a02-0.2")
    for i, t in enumerate("taiy"): x = 375 + 390 * i; p = P(f"a02:four+{.15 * i:.2f}", .5, back); ghost(x - 95, 275, 190, 190, P("a02-0.3", .4) * (1 - p), 24); num(str(i + 1), x, 370, t, p, 190, 190, 120, "head", 24)
    a = P("a02:useless", .6); b = P("a02:into one", .6); g = P("a02-0.3", .4); ghost(330, 560, 460, 330, g * (1 - a), 14); doc(330, 560, 460, 330, a, seed=2, top=70); cross(560, 725, 84, P("a02:useless+0.35", .5), 17); arrow(850, 725, 1070, 725, P("a02:turn+0.9", .6), SOFT, 9)
    ghost(1130, 560, 460, 330, g * (1 - b), 14); doc(1130, 560, 460, 330, b, seed=5, tone=TEAL, top=70); mark(1560, 590, True, P("a02:really use", .45), 62); spark(1560, 590, "a02:really use+0.1", 120)
SCENES = [("a01", magic, "r"), ("a02", four, "r")]
