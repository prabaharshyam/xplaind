"""The opening of Choosing your path: a pile of bookmarks, one evening, one plan."""
def pile():
    N = ("Python", "Agents", "Prompting", "Statistics", "RAG", "Deep learning", "No-code", "Ethics", "SQL", "Vision", "n8n", "Security")
    for i, n in enumerate(N): x = 190 + 400 * (i % 4); y = 170 + 165 * (i // 4); p = 1 if i < 3 else P(f"a01:too+{.07 * (i - 3):.2f}", .3, back); card(x, y, 340, 120, "wtia"[i % 4] if i % 4 else "w", p, 20); txt(n, x + 170, y + 76, 44, INK, "semi", "c", p)
    hand("where do I start?", 960, 880, 160, RED, "c", P("a01:no", .7))
def evening():
    head("One evening, one path", 960, 190, 112, INK, "c", "a02-0.2"); g = P("a02-0.3", .4); p = P("a02:choose", .6, back); ghost(190, 310, 740, 420, g * (1 - p), 28); card(190, 310, 740, 420, "w", p, 28, hard=TEAL); disc("signpost", 560, 470, 100, p, "t"); txt("choose your path", 560, 660, 70, INK, "head", "c", p)
    q = P("a02:plan", .6, back); ghost(990, 310, 740, 420, g * (1 - q), 28); card(990, 310, 740, 420, "w", q, 28, hard=AMBER)
    for d in range(7): x = 1050 + 92 * d; txt("MTWTFSS"[d], x + 34, 410, 46, SOFT, "semi", "c", q); card(x, 440, 70, 110, "w", q, 12); card(x, 440, 70, 110, "y", P(f"a02:hours+{.2 * (d == 5):.2f}", .4, back) if d in (1, 5) else 0, 12)
    txt("the hours you have", 1360, 660, 62, INK, "head", "c", q)
SCENES = [("a01", pile, "r"), ("a02", evening, "r")]
