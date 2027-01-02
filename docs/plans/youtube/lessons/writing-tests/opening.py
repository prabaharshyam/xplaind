"""The opening of Writing tests: everything is green, and it is still wrong."""
def green():
    window(260, 170, 1400, 430, "terminal", 1, dark=True); G.c.drawString("$", 320, 330, font("monob", 54), fill(0xFF7FD6C6)); txt("pytest", 380, 330, 54, NTEXT, "mono")
    for i in range(5): p = P(f"a01+{.1 * i:.1f}", .3, back); G.c.drawCircle(345 + 74 * i, 415, 22 * p, fill(0xFF8FE0B5))
    txt("5 passed", 320, 530, 58, 0xFF8FE0B5, "monob", a=P("a01:green", .4))
    b = P("a01:program", .5); card(610, 680, 700, 170, "r", b, 26, hard=RED); disc("bug", 720, 765, 56, b, "r"); txt("still wrong", 805, 790, 84, RED, "head", a=P("a01:still", .4)); hand("how?", 1570, 830, 170, RED, "c", P("a02", .5))
def hide():
    head("Your first tests", 960, 190, 112, INK, "c", "a03-0.2"); window(160, 280, 900, 560, "test_fee.py", P("a03-0.3", .5), dark=True); R = ("import pytest", "", "def test_light_bag_is_free():", "    assert fee([8, 7]) == 0")
    for i, s in enumerate(R): codeline(s, 205, 430 + 84 * i, 40, 1.0, n=int(clamp((G.t - at("a03") - .15 - .38 * i) * 46, 0, len(s))))
    p = P("a03:learn where", .6); ghost(1180, 330, 560, 460, P("a03-0.3", .5) * (1 - p), 28); card(1180, 330, 560, 460, "w", p, 28, hard=RED); u = io((G.t - at("a03:mistakes") + .1) / .7); ic("bug", 1460 + 6 * math.sin(G.t * 7), 530, 190, P("a03:mistakes", .5), RED, 1.6); txt("found you", 1460, 735, 56, RED, "head", "c", P("a03:hide", .4))
    if p > .9: x, y = lerp(1260, 1460, u), lerp(420, 530, u); G.c.drawCircle(x, y, 148, stroke(INK, 12)); G.c.drawLine(x + 106, y + 106, x + 205, y + 205, stroke(INK, 22))
SCENES = [("a01", green, "r"), ("a03", hide, "r")]
