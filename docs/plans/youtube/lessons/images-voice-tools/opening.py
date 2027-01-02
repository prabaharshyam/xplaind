"""The opening of AI for images, voice and documents: three tools, and where each one slips."""
T3 = (("image", "your poster", "t", TEAL, "a01:poster"), ("mic", "your voice", "i", INDIGO, "a01:voice"), ("receipt", "your bills", "a", AMBER, "a01:bills"))
def tools():
    for i, (q, n, t, h, cue) in enumerate(T3):
        x = 190 + 540 * i; p = P(cue, .6, back) if i else 1; ghost(x, 220, 460, 380, 1 - p, 28); card(x, 220, 460, 380, "w", p, 28, hard=h); disc(q, x + 230, 370, 96, p, t); txt(n, x + 230, 540, 64, INK, "head", "c", p)
    hand("where does it slip?", 960, 870, 160, RED, "c", P("a02:where", .7))
def places():
    head("One place to look", 960, 190, 112, INK, "c", "a03-0.2"); g = P("a03-0.3", .4)
    for i, ((q, n, t, h, _), s) in enumerate(zip(T3, ("the words", "15 or 50?", "1 or 7?"))):
        x = 190 + 540 * i; p = P(f"a03:one+{.16 * i:.2f}", .6, back); ghost(x, 310, 460, 460, g * (1 - p), 28); card(x, 310, 460, 460, "w", p, 28, hard=h); disc(q, x + 230, 440, 80, p, t); txt(s, x + 230, 660, 74, INK, "head", "c", p); loop(x + 230, 636, 190, 74, P(f"a03:look+{.25 * i:.2f}", .5), RED, 8)
SCENES = [("a01", tools, "r"), ("a03", places, "r")]
