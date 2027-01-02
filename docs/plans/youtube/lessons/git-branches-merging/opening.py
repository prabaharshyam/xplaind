"""The opening of Git branches: three words that make people nervous, and one picture."""
seg = lambda p, a, b: max(0, min(1, (p - a) / (b - a)))
def words():
    for i, (n, t, cue) in enumerate((("merge", "t", "a01:merge"), ("rebase", "i", "a01:rebase"), ("conflict", "r", "a01:conflict"))):
        p = 1 if i == 0 else P(cue, .5, back); x = 190 + 540 * i; ghost(x, 260, 460, 240, 1 - p, 120); card(x, 260, 460, 240, t, p, 120); txt(n, x + 230, 405, 84, INK, "mono", "c", p)
    hand("nervous?", 960, 820, 170, RED, "c", P("a02:nervous", .6))
def picture():
    head("One simple picture", 960, 190, 112, INK, "c", "a03-0.2"); a = P("a03:draw", .8); b = P("a03:picture-0.2", .8)
    line(300, 440, 1620, 440, a, TEAL, 12); line(740, 440, 960, 680, seg(b, 0, .4), INDIGO, 12); line(960, 680, 1280, 680, seg(b, .4, .75), INDIGO, 12); line(1280, 680, 1500, 440, seg(b, .75, 1), INDIGO, 12)
    for x, y, k, p in ((420, 440, TEAL, a), (740, 440, TEAL, a), (1120, 440, TEAL, a), (960, 680, INDIGO, b), (1280, 680, INDIGO, b), (1500, 440, TEAL, b)): G.c.drawCircle(x, y, 40 * p, fill(WHITE, 1)); G.c.drawCircle(x, y, 40 * p, stroke(k, 10, p))
    txt("main", 300, 370, 58, TEAL, "mono", "l", a); txt("your branch", 1120, 800, 58, INDIGO, "mono", "c", b); hand("nothing lost", 960, 960, 120, TEAL, "c", P("a03:lose", .6))
SCENES = [("a01", words, "r"), ("a03", picture, "r")]
