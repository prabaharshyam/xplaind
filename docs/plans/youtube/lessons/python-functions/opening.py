"""The opening of Python functions: the same lines three times, then one small machine."""
def copies():
    for i, n in enumerate(("script_1.py", "script_2.py", "script_3.py")):
        x = 190 + 540 * i; p = 1 if i == 0 else P(f"a01:{('pasting', 'again')[i - 1]}", .5, back); ghost(x, 220, 460, 380, 1 - p, 24)
        if p > .01:
            window(x, 220, 460, 380, n, p)
            for k, w in enumerate((300, 360, 250, 320)): G.c.drawRoundRect(rect(x + 50, 345 + 58 * k, w, 24), 12, 12, fill(REDF if k in (1, 2) else HAIR, p))
    hand("again and again?", 960, 860, 150, RED, "c", P("a01:same", .8))
def machine():
    head("Write it once", 960, 190, 112, INK, "c", "a02-0.2"); g = P("a02-0.3", .4); p = P("a02:functions", .6, back); ghost(690, 320, 540, 420, g * (1 - p), 34); card(690, 320, 540, 420, "w", p, 34, hard=DEEP); disc("cog", 960, 450, 90, p, "i"); txt("clean_mobile()", 960, 640, 56, INK, "mono", "c", p)
    for i, s in enumerate(("+91 98…", "098…", "98-…")): q = P(f"a02:clean+{.15 * i:.2f}", .5, back); card(190, 330 + 145 * i, 420, 110, "r", q, 20); txt(s, 400, 403 + 145 * i, 50, INK, "mono", "c", q)
    line(620, 530, 680, 530, P("a02:clean", .5), INK, 7); line(1240, 530, 1300, 530, P("a02:three", .5), INK, 7); r = P("a02:three", .6, back); ghost(1310, 430, 420, 200, g * (1 - r), 24); card(1310, 430, 420, 200, "t", r, 24, hard=TEAL); txt("3,000", 1520, 530, 84, TEAL, "head", "c", r); txt("clean numbers", 1520, 595, 46, INK, "semi", "c", r)
SCENES = [("a01", copies, "r"), ("a02", machine, "r")]
