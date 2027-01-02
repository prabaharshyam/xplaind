"""The opening of The terminal and Git: an empty black window."""
def window_():
    window(420, 150, 1380, 620, "terminal", 1, dark=True); G.c.drawString("$", 480, 310, font("monob", 70), fill(0xFF7FD6C6)); caret_ = int(G.t * 1.9) % 2 == 0
    if caret_: G.c.drawRect(rect(550, 250, 36, 72), fill(NTEXT))
    b = G.t > at("a02"); person("lucas", 260, 640, 330, 1, mood="glad" if b else "oh", look=.8); hand("scared?", 1110, 520, 190, 0xFFFF9C8C, "c", P("a01", .7), 1 - P("a02-0.1", .25)); hand("no need to be", 1110, 520, 170, 0xFF8FE0B5, "c", P("a02+0.05", .8))
def zero():
    head("From zero", 960, 185, 116, INK, "c", "a03-0.2"); term(130, 260, 800, 560, [("a03+0.1", "pwd", "$"), ("a03+0.5", "/home/you/project", "o"), ("a03+0.8", "ls", "$"), ("a03+1.1", "weather.py  notes.txt", "o"), ("a03+1.5", "git status", "$"), ("a03+2.1", "nothing to commit", "g")], a=P("a03-0.3", .5), size=42, cps=30)
    p = P("a03:why", .6); g = P("a03-0.2", .5); ghost(1010, 260, 780, 560, g * (1 - p), 24); card(1010, 260, 780, 560, "w", p, 24, hard=RED); d = io((G.t - at("a03:deleting") - .1) / .8); ic("trash-2", 1610, 560, 190, p, SOFT, 1.5)
    if p > 0: x, y = lerp(1200, 1600, d), 500 - 150 * math.sin(math.pi * d); f = 1 - clamp((d - .7) / .3); ic("file-text", x, y, 190, p, INK, 1.5, fade=f) if f > 0 else None
    r = P("a03:always", .5, back); ic("file-text", 1200, 500, 190, r, RED, 1.5); txt("still here?", 1200, 700, 60, RED, "head", "c", r); spark(1200, 500, "a03:always", 150, RED)
SCENES = [("a01", window_, "r"), ("a03", zero, "r")]
