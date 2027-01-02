"""The opening of A short history of AI: it didn't come suddenly, and there is a letter."""
def sudden():
    disc("sparkles", 960, 360, 190, 1, "i"); hand("where from, suddenly?", 960, 800, 150, INK, "c", P("a01:where+0.1", .9)); hand("it didn't.", 960, 980, 130, RED, "c", P("a02:didn't", .4))
def letter():
    head("Seventy years, one letter", 960, 190, 112, INK, "c", "a03-0.2"); a = P("a03:seventy", 1.4); line(250, 420, 250 + 1420 * a, 420, 1, HAIR, 10)
    for i, (y, x) in enumerate((("1954", 250), ("1970s", 620), ("1990s", 990), ("2012", 1330), ("2022", 1670))): p = max(0, min(1, a * 6 - i - .2)); G.c.drawCircle(x, 420, 26 * p, fill(TEAL if i < 3 else AMBER, p)); txt(y, x, 350, 54, INK, "head", "c", p)
    q = P("a03:letter", .6, back); ghost(560, 540, 800, 340, P("a03-0.3", .4) * (1 - q), 24); card(560, 540, 800, 340, "y", q, 24, hard=AMBER); disc("mail", 720, 710, 78, q, "a"); txt("a letter, 1954", 840, 690, 62, INK, "semi", "l", q); txt("? ? ?", 840, 790, 70, RED, "head", "l", P("a03:nobody", .5)); loop(1500, 420, 250, 70, P("a03:fast", .6), RED, 9); txt("so fast at the end", 1480, 960, 60, RED, "head", "c", P("a03:fast", .5))
SCENES = [("a01", sudden, "r"), ("a03", letter, "r")]
