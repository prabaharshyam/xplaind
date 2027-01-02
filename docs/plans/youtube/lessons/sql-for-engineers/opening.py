"""The opening of SQL for engineers: every AI job has a database behind it."""
def need():
    for i, (q, l, t) in enumerate((("bot", "AI engineer", "t"), ("chart-line", "data analyst", "i"), ("cog", "ML engineer", "a"))):
        x = 190 + 540 * i; card(x, 190, 460, 320, "w", 1, 28, hard={"t": TEAL, "a": AMBER, "i": INDIGO}[t]); disc(q, x + 230, 315, 78, 1, t); txt(l, x + 230, 465, 56, INK, "head", "c"); line(x + 230, 530, 960 + 150 * (i - 1), 680, P("a01:sooner", .6), HAIR, 7)
    s = P("a01:S Q L", .5, back); ghost(660, 690, 600, 220, 1 - s, 30); card(660, 690, 600, 220, "y", s, 30, hard=DEEP); ic("database", 790, 800, 120, s, INK, 2); txt("SQL", 1040, 850, 150, INK, "head", "c", s)
def ask_db():
    head("Ask real questions", 960, 190, 112, INK, "c", "a02-0.2"); window(190, 290, 900, 380, "query.sql", P("a02-0.2", .4), dark=True)
    for i, s in enumerate(("SELECT avg(days)", "FROM refunds", "WHERE month = 'August'")): typed(s, 250, 420 + 90 * i, 54, NTEXT, "mono", f"a02:ask+{.45 * i:.2f}", 40, a=P("a02-0.2", .4))
    g = P("a02-0.3", .4); p = P("a02:real questions", .6, back); ghost(1200, 290, 540, 380, g * (1 - p), 28); card(1200, 290, 540, 380, "w", p, 28, hard=TEAL); txt("the average", 1470, 390, 52, SOFT, "semi", "c", p); txt("2 days", 1470, 560, 150, TEAL, "head", "c", p)
    hand("what does it hide?", 960, 870, 140, RED, "c", P("a02:hides", .8))
SCENES = [("a01", need, "r"), ("a02", ask_db, "r")]
