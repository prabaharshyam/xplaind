"""The opening of Mapping a process: fifteen minutes against nine days."""
def two_clocks():
    txt("the work", 190, 270, 56, SOFT, "semi"); card(190, 310, 330, 170, "t", 1, 24, hard=TEAL); disc("timer", 285, 395, 52, 1, "t"); txt("15 min", 355, 416, 54, TEAL, "head")
    txt("the wait", 190, 600, 56, SOFT, "semi", a=1)
    for i in range(9): p = P(f"a01:take+{.1 * i:.1f}", .4, back); x = 190 + 172 * i; ghost(x, 640, 150, 150, 1 - p, 20); card(x, 640, 150, 150, "r", p, 20); txt(str(i + 1), x + 75, 746, 84, RED, "head", "c", p)
    hand("nine days?", 960, 930, 130, RED, "c", P("a01:nine", .7))
def draw():
    head("Draw how it really happens", 960, 190, 104, INK, "c", "a02-0.2"); N = [(330, 420), (740, 420), (1150, 420), (1150, 740), (740, 740), (1560, 740)]; L_ = [(0, 1), (1, 2), (2, 3), (3, 4), (3, 5)]; I6 = ("mail", "user-round", "file-check", "clock", "phone", "banknote")
    for k, (i, j) in enumerate(L_):
        (x0, y0), (x1, y1) = N[i], N[j]; d = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / d, (y1 - y0) / d; r0 = 140 if ux else 105; arrow(x0 + ux * r0, y0 + uy * r0, x1 - ux * r0, y1 - uy * r0, P(f"a02:draw+{.25 + .25 * k:.2f}", .4), INK, 6)
    for k, (x, y) in enumerate(N): p = P(f"a02:draw+{.22 * k:.2f}", .5); ghost(x - 125, y - 90, 250, 180, P("a02-0.3", .4) * (1 - p), 20); card(x - 125, y - 90, 250, 180, "a" if k == 3 and G.t > at("a02:part") else "w", p, 20, hard=AMBER if k == 3 and G.t > at("a02:part") else DEEP); ic(I6[k], x, y, 96, p, AMBER if k == 3 and G.t > at("a02:part") else DEEP, 1.8)
    loop(1150, 742, 210, 150, P("a02:the part", .8), RED, 9); hand("this one!", 1340, 560, 84, RED, "l", P("a02:matters", .5))
SCENES = [("a01", two_clocks, "r"), ("a02", draw, "r")]
