"""The opening of Lists and dictionaries: two boxes, and a copy that changes the original."""
def boxes():
    for x, s, n, t, h, cue in ((190, "[ ]", "list", "t", TEAL, "a01:lists"), (990, "{ }", "dictionary", "i", INDIGO, "a01:dictionaries")):
        p = 1 if x == 190 else P(cue, .6, back); ghost(x, 220, 740, 440, 1 - p, 34); card(x, 220, 740, 440, "w", p, 34, hard=h); txt(s, x + 370, 460, 190, h, "mono", "c", p); txt(n, x + 370, 590, 76, INK, "head", "c", p)
    hand("in nearly every program", 960, 880, 140, TEAL, "c", P("a01:every", .7))
def umbrella():
    head("Change the copy...", 960, 190, 112, INK, "c", "a02-0.2"); g = P("a02-0.3", .4); k = P("a02:original", .5)
    for x, n, c, cue in ((190, "the original", (INDIGO, TEAL)[k > .5], "a02:when"), (990, "the copy", TEAL if P("a02:changing", .4) > .5 else INDIGO, "a02:one")):
        p = P(cue, .6, back); ghost(x, 320, 740, 400, g * (1 - p), 28); card(x, 320, 740, 400, "w", p, 28, hard=c); ic("umbrella", x + 370, 480, 200, p, c, 2); txt(n, x + 370, 665, 68, INK, "head", "c", p)
    hand("and this one changes, too?", 760, 900, 130, RED, "c", P("a02:change+0.2", .8))
SCENES = [("a01", boxes, "r"), ("a02", umbrella, "r")]
