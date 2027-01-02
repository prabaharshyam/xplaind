"""The opening of Use a chat assistant: an answer that looks great, and the doubt."""
def answer():
    window(360, 170, 1200, 560, "ChatGPT", 1, icon=None); disc("bot", 470, 330, 54, 1, "t")
    for i, w_ in enumerate((820, 900, 760, 860, 520)): bar(570, 292 + 62 * i, w_, 24, P(f"a01+{.12 * i:.2f}", .5, io), "d", 1, 12, edge=False)
    a = P("a01:great", .5, back); chip("great answer!", 1230, 660, 52, "y", a, icon="thumbs-up")
    b = P("a02", .5, back)
    if b > 0: hand("but is it right?", 960, 890, 130, RED, "c", P("a02", .8)); loop(1000, 428, 500, 46, P("a02:right", .7), RED, 7); num("?", 1610, 300, "y", b, 150, 150, 110, "head", 75)
def task():
    head("A real work task", 960, 200, 112, INK, "c", "a03-0.2"); a = P("a03+0.3", .6)
    for i, (q, t, l, c) in enumerate((("clipboard-list", "a", "your task", "a03+0.3"), ("bot", "t", "the assistant", "a03:chat"), ("file-text", "i", "its answer", "a03:work task"))):
        x = 130 + 610 * i; p = P(c, .6); ghost(x, 300, 440, 340, P("a03-0.3", .4) * (1 - p), 28); card(x, 300, 440, 340, "w", p, 28, hard=TONES[t][0]); disc(q, x + 220, 430, 80, p, t); txt(l, x + 220, 590, 50, INK, "semi", "c", p)
    arrow(588, 470, 722, 470, P("a03:chat", .5), SOFT, 7); arrow(1198, 470, 1332, 470, P("a03:work task", .5), SOFT, 7)
    u = P("a03:catch", .9, io); ghost(480, 726, 960, 152, P("a03-0.3", .4) * (1 - P("a03:mistakes", .3)), 76)
    if u > 0: txt("looks perfectly fine", 960, 830, 84, INK, "head", "c", P("a03:mistakes", .5)); loop(960, 802, 480, 76, P("a03:look perfectly", .8), RED, 7); disc("search", lerp(1900, 1560, P("a03:catch", .8, io)), 800, 78, u, "y")
SCENES = [("a01", answer, "r"), ("a03", task, "r")]
