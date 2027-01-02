"""The opening of Vibe coding: an app without writing code, and a cent that is missing."""
def app():
    card(190, 200, 900, 360, "w", 1, 34, hard=TEAL); txt("Build me an app", 260, 340, 72, INK, "semi"); txt("that splits our bill.", 260, 440, 72, INK, "semi")
    p = P("a01:app", .6, back); ghost(1260, 130, 400, 620, 1 - p, 54); card(1260, 130, 400, 620, "w", p, 54, hard=DEEP); txt("$10.00", 1460, 290, 84, INK, "head", "c", p); [(line(1310, 370 + 110 * i, 1610, 370 + 110 * i, p, HAIR, 4), txt("$3.33", 1460, 450 + 110 * i, 60, TEAL, "mono", "c", p)) for i in range(3)]
    hand("without writing code?", 680, 880, 140, RED, "c", P("a01:without", .7))
def mistake():
    head("Find it without reading code", 960, 190, 104, INK, "c", "a02-0.2"); g = P("a02-0.3", .4)
    for i, (q, n, t, h, cue) in enumerate((("message-square", "say what you want", "t", TEAL, "a02:coding"), ("list-checks", "test it", "i", INDIGO, "a02:works"), ("search", "find the mistake", "a", AMBER, "a02:find"))):
        x = 190 + 540 * i; p = P(cue, .6, back); ghost(x, 310, 460, 340, g * (1 - p), 28); card(x, 310, 460, 340, "w", p, 28, hard=h); disc(q, x + 230, 440, 84, p, t); txt(n, x + 230, 595, 46, INK, "head", "c", p)
    s = P("a02:mistake", .5, back); ghost(460, 740, 1000, 180, g * (1 - s), 90); card(460, 740, 1000, 180, "r", s, 90); txt("3 × $3.33 = $9.99", 960, 858, 88, INK, "mono", "c", s)
SCENES = [("a01", app, "r"), ("a02", mistake, "r")]
