"""The opening of AI for writing: fast, but is it still you?"""
def fast():
    window(330, 160, 1260, 580, "New message", 1)
    for i, w_ in enumerate((360, 1060, 980, 1100, 900, 420)): bar(410, 275 + 66 * i, w_, 26, clamp((G.t - .1 - .26 * i) / .3), "d", 1, 13, edge=False)
    chip("done in seconds", 1300, 680, 50, "y", P("a01:seconds", .5), icon="timer"); k = P("a02", .5); person("maria", 560, 870, 170, k, mood="oh", look=.6); disc("bot", 1360, 870, 84, k, "d"); hand("still you?", 960, 905, 130, RED, "c", P("a02:sound", .7))
def faster():
    head("Faster, and still you", 960, 200, 112, INK, "c", "a03-0.2"); g = P("a03-0.3", .4)
    for i, (q, l, t, c) in enumerate((("zap", "faster", "t", "a03:faster"), ("bot", "robot voice", "r", "a03:robot"), ("triangle-alert", "costly mistakes", "r", "a03:costly"))):
        x = 110 + 590 * i; p = P(c, .55); ghost(x, 320, 520, 440, g * (1 - p), 28); card(x, 320, 520, 440, "w", p, 28, hard=TONES[t][0]); ic(q, x + 260, 495, 170, p, TONES[t][0], 1.5); txt(l, x + 260, 695, 58, INK, "head", "c", p)
        if i: cross(x + 260, 495, 104, P(c + "+0.35", .5), 18)
        else: mark(x + 480, 350, True, P(c + "+0.35", .4), 54)
SCENES = [("a01", fast, "r"), ("a03", faster, "r")]
