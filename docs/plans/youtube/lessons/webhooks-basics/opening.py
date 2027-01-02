"""The opening of Webhooks: a doorbell between two apps, and one payment with two invoices."""
def bell():
    w = wob(1, 5); disc("bell-ring", 960 + w[0], 370, 190, 1, "a"); hand("a webhook?", 960, 800, 170, RED, "c", P("a01:webhook", .5))
def doors():
    head("One app rings another", 960, 190, 112, INK, "c", "a02-0.2"); g = P("a02-0.3", .4)
    for x, q, n, t, h, cue in ((190, "credit-card", "payment", "t", TEAL, "a02:two"), (1290, "store", "your shop", "i", INDIGO, "a02:apps")):
        p = P(cue, .6, back); ghost(x, 300, 440, 320, g * (1 - p), 28); card(x, 300, 440, 320, "w", p, 28, hard=h); disc(q, x + 220, 420, 78, p, t); txt(n, x + 220, 570, 58, INK, "head", "c", p)
    line(660, 440, 1260, 440, P("a02:ring", .6), INK, 7); disc("bell-ring", 960, 440, 70, P("a02:doorbell", .5, back), "a")
    a = P("a02:payment", .5); txt("1 payment", 560, 830, 84, TEAL, "head", "c", a)
    for i in range(2): p = P(f"a02:invoices+{.25 * i - .2:.2f}", .5, back); ghost(1000 + 330 * i, 720, 290, 190, a * (1 - p), 20); card(1000 + 330 * i, 720, 290, 190, "r", p, 20); ic("receipt", 1060 + 330 * i, 815, 64, p, RED, 2); txt("$48", 1190 + 330 * i, 838, 66, INK, "head", "c", p)
SCENES = [("a01", bell, "r"), ("a02", doors, "r")]
