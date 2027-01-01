"""The opening of What AI is: three words that people mix up, and what this video does about it. No answer is given away."""
NAMES = [("AI", "brain", "t", "a01:AI"), ("machine learning", "chart-scatter", "a", "a01:machine learning"), ("ChatGPT", "message-square-text", "i", "a01:chat")]
def words():
    up = K(70, ("a02-0.1", 0, .6))
    with grp(dy=up): _words()
def _words():
    for i, (n, q, tone, cue) in enumerate(NAMES):
        x = 110 + 590 * i; a = 1.0 if i == 0 else P(cue, .6); w = wob(i, 5)
        if a < .02: ghost(x, 300, 520, 400, 1); continue
        with grp(x + 260, 500, *w, r=(-1.6, 1.2, -1)[i]): card(x, 300, 520, 400, "w", a, 28, hard=TONES[tone][0]); disc(q, x + 260, 440, 82, a, tone); txt(n, x + 260, 625, 64 if i != 1 else 56, INK, "head", "c", a)
    for i in (0, 1):
        x = 665 + 590 * i; a = P(f"a02+{.1 * i:.1f}", .5, back)
        if a > 0:
            with grp(x, 500, z=a, r=6 * math.sin(G.t * 3 + i)): G.c.drawCircle(x, 500, 62, fill(MARK)); G.c.drawCircle(x, 500, 62, stroke(INK, 4)); txt("?", x, 530, 88, INK, "head", "c")
    hand("what's really the difference?", 960, 860, 104, RED, "c", P("a02", .9))
def build():
    head("We'll build three tiny versions", 960, 215, 104, INK, "c", "a03-0.2", stag=.16)
    for i, (q, tone, l) in enumerate((("inbox", "t", "one that sorts mail"), ("scan-face", "a", "one that sees a face"), ("message-square-text", "i", "one that writes"))):
        x = 110 + 590 * i; a = P(f"a03:we'll+{.3 + .28 * i:.2f}", .6); g = P("a03-0.4", .4); ghost(x, 300, 520, 360, g * (1 - a), 28); card(x, 300, 520, 360, "w", a, 28, hard=TONES[tone][0]); u = P(f"a03:three+{.35 * i:.2f}", 1.3, io); ic(q, x + 260, 445, 190, u, TONES[tone][0], 1.5); txt(l, x + 260, 615, 40, INK, "semi", "c", P(f"a03:three+{.5 + .35 * i:.2f}"))
    b = P("a03:three", .4) * (1 - P("a04-0.1", .35)); px = lerp(300, 1560, io((G.t - at("a03:three") + .1) / 2.1)); ic("pencil", px + 70, 405 + 46 * math.sin(G.t * 9), 120, 1, INK, 1.7, fade=b); hand("by hand, on paper", 960, 800, 96, DEEP, "c", P("a03:by hand", .8), 1 - P("a04-0.1", .3))
    s = P("a04", .9, out5); 
    if G.t > at("a04") - .1:
        for i, (n, _, tone, _) in enumerate(NAMES):
            x = lerp(960 + (i - 1) * 90, 110 + 590 * i + 260, io((G.t - at("a04:mix") + .25) / .7)); r = (-14, 9, -5)[i] * (1 - io((G.t - at("a04:mix") + .25) / .7)); y = 840 + (i - 1) * 24 * (1 if r else 0)
            with grp(x, y, r=r): chip(n, x, y, 54, tone, clamp(s * 1.2)); mark(x + tw(n, 54, "semi") / 2 + 40, y - 48, True, P(f"a04:mix+{.5 + .13 * i:.2f}", .4), 34)
SCENES = [("a01", words, "r"), ("a03", build, "r")]
