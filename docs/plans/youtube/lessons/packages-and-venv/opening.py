"""The opening of Packages and virtual environments: the package is there, and Python says it isn't."""
def missing():
    window(260, 150, 1400, 560, "terminal", 1, dark=True); txt("$ python chart.py", 330, 300, 56, NTEXT, "mono")
    txt("ModuleNotFoundError:", 330, 400, 56, REDF, "mono", "l", P("a01:no", .3)); txt("No module named 'requests'", 330, 480, 56, REDF, "mono", "l", P("a01:module", .3))
    p = P("a02:installed", .4); txt("$ pip install requests", 330, 590, 56, NTEXT, "mono", "l", P("a02:but", .3)); disc("check", 1560, 572, 44, p, "t")
    hand("but it's right there!", 960, 880, 140, RED, "c", P("a02:just", .8))
def kitchens():
    head("Why does Python do this?", 960, 190, 112, INK, "c", "a03-0.2"); g = P("a03-0.3", .4); V_ = (("the computer's Python", "nothing here", "x", "a", "a03:why"), ("your project's Python", "requests", "check", "t", "a03:virtual"))
    for i, (n, s, q, t, cue) in enumerate(V_):
        x = 190 + 800 * i; p = P(cue, .6, back); ghost(x, 300, 740, 400, g * (1 - p), 28); card(x, 300, 740, 400, "w", p, 28, hard={"t": TEAL, "a": AMBER}[t]); txt(n, x + 370, 390, 56, INK, "head", "c", p); disc(q, x + 370, 510, 70, p, t); txt(s, x + 370, 650, 50, SOFT if i == 0 else TEAL, "mono" if i else "semi", "c", p)
    hand("fixed for good", 1360, 880, 140, TEAL, "c", P("a03:fix", .8))
SCENES = [("a01", missing, "r"), ("a03", kitchens, "r")]
