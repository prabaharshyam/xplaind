"""The opening of Use AI safely at work: a file on its way into a chat window."""
def paste():
    window(1000, 210, 760, 560, "ChatGPT", 1); ghost(1060, 330, 640, 300, 1, 24); txt("drop a file here", 1380, 495, 46, SOFT, "sans", "c"); u = io((G.t - at("a01:paste") + .1) / 1.1); w = wob(1, 5); x, y = lerp(170, 560, u) + w[0], 300 + w[1] - 40 * math.sin(math.pi * u)
    card(x, y, 400, 330, "w", 1, 26, hard=AMBER); ic("file-spreadsheet", x + 200, y + 130, 140, 1, AMBER, 1.6); txt("salaries.xlsx", x + 200, y + 272, 46, INK, "semi", "c")
    b = P("a01:chat", .5, back); num("?", 1000, 470, "y", b, 150, 150, 110, "head", 75); hand("at work?", 960, 900, 130, RED, "c", P("a01:at work", .6))
def safe():
    head("A few simple questions", 960, 200, 108, INK, "c", "a02-0.2")
    for i, t in enumerate("taiy"): x = 375 + 390 * i; p = P(f"a02:few+{.15 * i:.2f}", .5, back); ghost(x - 90, 280, 180, 180, P("a02-0.3", .4) * (1 - p), 90); disc("circle-help", x, 370, 90, p, t)
    s = P("a02:keep you", .6)
    for i, (q, l, c) in enumerate((("user-round", "you", "a02:keep you"), ("building-2", "your company's data", "a02:your company's"))): x = 200 + 790 * i; p = P(c, .6); ghost(x, 540, 730, 210, P("a02-0.3", .4) * (1 - p), 28); card(x, 540, 730, 210, "w", p, 28, hard=TEAL); disc(q, x + 125, 645, 66, p, "t"); fit(l, x + 220, 664, 470, 62, INK, "head", "l", p)
    k = P("a02:safe", .5, back); disc("shield-check", 790, 885, 74, k, "g", WHITE); txt("safe", 895, 912, 100, TEAL, "head", a=k); spark(790, 885, "a02:safe+0.1", 130)
SCENES = [("a01", paste, "r"), ("a02", safe, "r")]
