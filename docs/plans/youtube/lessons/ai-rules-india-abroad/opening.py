"""The opening of AI rules in India and abroad: a machine says no, and what you may ask."""
def no():
    card(660, 120, 600, 560, "w", 1, 54, hard=DEEP); txt("Your application", 960, 250, 56, SOFT, "semi", "c"); disc("x", 960, 410, 90, 1, "r"); txt("No.", 960, 610, 110, INK, "head", "c")
    for x, s, cue in ((330, "why?", "a01:what"), (1560, "who decided?", "a01:ask")): hand(s, x, 420, 100, RED, "c", P(cue, .6))
    hand("what may you ask?", 960, 880, 140, RED, "c", P("a01:no", .6))
def places():
    head("The rules, in plain words", 960, 190, 108, INK, "c", "a02-0.2"); g = P("a02-0.3", .4)
    for i, (n, t, h, cue) in enumerate((("India", "a", AMBER, "a02:india"), ("Europe", "i", INDIGO, "a02:europe"), ("and beyond", "t", TEAL, "a02:beyond"))):
        x = 190 + 540 * i; p = P(cue, .6, back); ghost(x, 320, 460, 360, g * (1 - p), 28); card(x, 320, 460, 360, "w", p, 28, hard=h); disc(("scale", "scale", "globe")[i], x + 230, 460, 88, p, t); txt(n, x + 230, 620, 68, INK, "head", "c", p)
    hand("no legal language", 960, 890, 140, TEAL, "c", P("a02:without", .8))
SCENES = [("a01", no, "r"), ("a02", places, "r")]
