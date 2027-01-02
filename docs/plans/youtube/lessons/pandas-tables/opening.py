"""The opening of Tables with pandas: a messy table, and the wrong shop."""
def messy():
    R = [("Park", "52"), ("Harbour", "1,250"), ("Harbour ", "ERR"), ("Station", ""), ("Old Town", "80"), ("Old Town", "80")]; window(380, 130, 1160, 700, "sales.csv", 1)
    for i, (a, b) in enumerate(R):
        y = 265 + 92 * i; q = P(f"a01:messy+{.1 * i:.2f}", .4); line(430, y + 30, 1490, y + 30, 1, HAIR, 3)
        if i in (1, 2, 5): marker(455, y - 48, 300, 62, q, REDF)
        txt(a, 470, y, 52, INK, "mono"); txt(b, 1390, y, 52, RED if b == "ERR" else INK, "mono", "r")
        if i == 3: ghost(1230, y - 48, 170, 62, q, 12)
    hand("where do you start?", 960, 950, 110, RED, "c", P("a01:table", .7))
def total():
    head("One simple total", 960, 190, 112, INK, "c", "a02-0.2"); g = P("a02-0.3", .4); V_ = (("Harbour", 420), ("Station", 380), ("Old Town", 350), ("University", 330), ("Park", 230))
    for i, (n, h) in enumerate(V_):
        x = 340 + 260 * i; p = P(f"a02:real sales+{.12 * i:.2f}", .6); ghost(x, 800 - h, 180, h, g * (1 - p), 14); vbar(x, 800, 180, h, p, "r" if i == 4 else "t"); txt(n, x + 90, 865, 42, INK, "semi", "c", p)
    loop(1470, 690, 170, 200, P("a02:close", .6), RED, 9); hand("close this one?", 1470, 985, 96, RED, "c", P("a02:wrong shop", .6)); line(300, 804, 1620, 804, g, INK, 4)
SCENES = [("a01", messy, "r"), ("a02", total, "r")]
