"""The opening of Call a web API: two programs, and the thing between them."""
def between():
    for x, q, l, t in ((190, "laptop", "your program", "t"), (1290, "server", "their service", "i")): card(x, 300, 440, 380, "w", 1, 28, hard=TONES[t][0]); ic(q, x + 220, 450, 170, 1, TONES[t][0], 1.5); txt(l, x + 220, 625, 52, INK, "semi", "c")
    line(650, 490, 790, 490, 1, HAIR, 8); line(1130, 490, 1270, 490, 1, HAIR, 8); k = P("a01:an", .6, back)
    ghost(800, 380, 320, 220, 1 - k, 28); num("API", 960, 490, "y", k, 320, 220, 130, "head", 28); hand("what is it, really?", 960, 880, 124, RED, "c", P("a01:really-0.2", .8))
def call():
    head("Call one yourself", 960, 180, 108, INK, "c", "a02-0.2"); window(130, 260, 800, 430, "my_program.py", P("a02-0.3", .5), dark=True); R = ("import requests", "", "r = requests.get(url, timeout=20)", "data = r.json()")
    for i, s in enumerate(R): codeline(s, 170, 405 + 72 * i, 36, 1.0, n=int(clamp((G.t - at("a02") - .2 - .4 * i) * 40, 0, len(s))))
    a = P("a02:read the", .6); g = P("a02-0.3", .4); ghost(1080, 260, 710, 430, g * (1 - a), 24); ghost(330, 760, 1260, 170, g * (1 - P("a02:catch", .5)), 26); arrow(950, 470, 1060, 470, a, SOFT, 8); card(1080, 260, 710, 430, "w", a, 24, hard=INDIGO); J = ("{", '  "city": "Lisbon",', '  "results": [ 21, 18, 24 ]', "}")
    for i, s in enumerate(J): txt(s, 1120, 360 + 84 * i, 36, INDIGO, "monob", a=P(f"a02:read the+{.2 + .14 * i:.2f}", .4))
    m = P("a02:catch", .5); card(330, 760, 1260, 170, "r", m, 26, hard=RED); disc("search", 430, 845, 56, m, "r"); fit("one mistake that even experts make", 520, 865, 1020, 60, RED, "head", "l", P("a02:mistake", .5))
SCENES = [("a01", between, "r"), ("a02", call, "r")]
