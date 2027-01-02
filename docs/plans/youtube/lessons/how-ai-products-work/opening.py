"""The opening of How AI products work: a question goes into a box, and the box opens."""
def ask_app():
    card(190, 260, 560, 300, "w", 1, 40, hard=TEAL); txt("Is my card free", 470, 390, 62, INK, "semi", "c"); txt("this year?", 470, 475, 62, INK, "semi", "c")
    line(780, 410, 1090, 410, P("a01:happens", .5), INK, 6); s = P("a01:app", .6, back); ghost(1120, 220, 610, 380, 1 - s, 40); card(1120, 220, 610, 380, "y", s, 40, hard=DEEP); txt("?", 1425, 500, 260, INK, "head", "c", s)
    hand("what really happens?", 960, 860, 140, RED, "c", P("a01:question", .6))
def inside():
    head("Inside a real AI product", 960, 190, 112, INK, "c", "a02-0.2"); g = P("a02-0.3", .4); V_ = (("shield-check", "check", "a"), ("file-text", "documents", "i"), ("bot", "the model", "t"), ("eye", "last look", "a"))
    for i, (q, n, t) in enumerate(V_):
        x = 190 + 400 * i; p = P(f"a02:inside+{.2 * i:.2f}", .6, back); ghost(x, 300, 340, 300, g * (1 - p), 28); card(x, 300, 340, 300, "w", p, 28, hard={"t": TEAL, "a": AMBER, "i": INDIGO}[t]); disc(q, x + 170, 415, 70, p, t); txt(n, x + 170, 555, 50, INK, "head", "c", p)
        if i: line(x - 54, 450, x - 8, 450, p, INK, 6)
    for x, q, s, t, cue in ((190, "search", "find what went wrong", "r", "a02:wrong"), (990, "coins", "say what it costs", "t", "a02:costs")):
        p = P(cue, .6, back); ghost(x, 710, 740, 180, g * (1 - p), 90); card(x, 710, 740, 180, t, p, 90); ic(q, x + 100, 800, 80, p, RED if t == "r" else TEAL, 2); txt(s, x + 170, 816, 48, INK, "semi", "l", p)
SCENES = [("a01", ask_app, "r"), ("a02", inside, "r")]
