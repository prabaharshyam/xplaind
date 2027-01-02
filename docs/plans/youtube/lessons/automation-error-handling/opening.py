"""The opening of Automation that breaks well: success, and nothing happened."""
def green():
    card(260, 170, 1400, 440, "w", 1, 34, hard=TEAL)
    for i, (q, n) in enumerate((("calendar", "calendar"), ("list", "each patient"), ("send", "message"))):
        x = 500 + 460 * i; disc(q, x, 330, 84, 1, "i"); txt(n, x, 500, 54, INK, "head", "c"); p = P(f"a01:success+{.12 * i - .1:.2f}", .5, back); disc("check", x + 84, 258, 36, p, "t")
        if i: line(x - 350, 330, x - 110, 330, 1, HAIR, 7)
    p = P("a02:but", .4); txt("messages sent: 0", 960, 720, 72, INK, "mono", "c", p); hand("really?", 960, 920, 150, RED, "c", P("a02:anything", .5))
def three():
    head("An automation you can trust", 960, 190, 112, INK, "c", "a03-0.2"); g = P("a03-0.3", .4)
    for i, (q, n, t, h, cue) in enumerate((("rotate-cw", "try again", "t", TEAL, "a03:try"), ("ban", "stop", "r", RED, "a03:stop"), ("bell-ring", "call you", "a", AMBER, "a03:call"))):
        x = 190 + 540 * i; p = P(cue, .6, back); ghost(x, 320, 460, 420, g * (1 - p), 28); card(x, 320, 460, 420, "w", p, 28, hard=h); disc(q, x + 230, 480, 96, p, t); txt(n, x + 230, 670, 72, INK, "head", "c", p)
SCENES = [("a01", green, "r"), ("a03", three, "r")]
