"""The opening of AI and jobs: a week of forty squares."""
def job():
    disc("briefcase", 480, 370, 170, 1, "t"); hand("?", 480, 760, 220, RED, "c", P("a01:job", .4)); txt("Will AI", 1120, 330, 130, INK, "head", "c", P("a01:A", .4)); txt("take my job?", 1120, 480, 130, INK, "head", "c", P("a01:take", .4))
    s = P("a02:this", .6, back); card(740, 700, 760, 170, "y", s, 85); txt("this one's for you", 1120, 810, 72, INK, "head", "c", s)
def week():
    head("Your week, hour by hour", 960, 190, 112, INK, "c", "a03-0.2"); g = P("a03-0.3", .4); a = P("a03:can", .5); b = P("a03:needs", .5)
    for i in range(40):
        x, y = 190 + 196 * (i // 8 * 1) * 1.0, 0; d, h = divmod(i, 8); x = 190 + 112 * h; y = 300 + 118 * d; p = P(f"a03:week+{.016 * i:.2f}", .3); c = h < 5 - (d % 2); ghost(x, y, 94, 98, g * (1 - p), 14); card(x, y, 94, 98, "w", p, 14)
        if c: card(x, y, 94, 98, "y", a * p, 14)
        else: card(x, y, 94, 98, "t", b * p, 14)
    txt("AI can do", 1230, 470, 76, AMBER, "head", "l", a); txt("needs you", 1230, 690, 76, TEAL, "head", "l", b); card(1130, 420, 66, 66, "y", a, 12); card(1130, 640, 66, 66, "t", b, 12)
SCENES = [("a01", job, "r"), ("a03", week, "r")]
