"""The opening of Setting up Python: where people give up, and a first program that runs."""
def stuck():
    window(300, 170, 1320, 460, "terminal", 1, dark=True); txt("> python --version", 380, 340, 62, NTEXT, "mono"); txt("python is not recognized", 380, 450, 62, REDF, "mono", "l", P("a01:python", .4))
    hand("so let's do it together", 960, 870, 150, TEAL, "c", P("a02:let's", .7))
def running():
    head("Your first program", 960, 190, 112, INK, "c", "a03-0.2"); g = P("a03-0.3", .4); window(190, 290, 940, 400, "hello.py", P("a03-0.2", .4), dark=True)
    for i, s in enumerate(('name = "Tom"', 'print("Good morning,")', 'print("I am", name)')): typed(s, 250, 420 + 92 * i, 56, NTEXT, "mono", f"a03:first+{.35 * i - .3:.2f}", 44, a=P("a03-0.2", .4))
    p = P("a03:running", .6, back); ghost(1190, 290, 540, 400, g * (1 - p), 28); card(1190, 290, 540, 400, "w", p, 28, hard=TEAL); disc("check", 1460, 420, 70, p, "t"); txt("Good morning,", 1460, 570, 54, INK, "mono", "c", p); txt("I am Tom", 1460, 640, 54, INK, "mono", "c", p)
    hand("and when it doesn't run?", 960, 890, 140, RED, "c", P("a03:when", .8))
SCENES = [("a01", stuck, "r"), ("a03", running, "r")]
