"""The opening of Human in the loop: somebody always checks it. Seven seconds each."""
def always():
    card(190, 190, 900, 440, "w", 1, 34, hard=AMBER); disc("bot", 340, 410, 90, 1, "i"); txt("The AI suggests:", 480, 370, 50, SOFT, "semi"); txt("don't pay", 480, 470, 84, INK, "head")
    p = P("a01:human", .6, back); ghost(1180, 190, 550, 440, 1 - p, 34); card(1180, 190, 550, 440, "w", p, 34, hard=TEAL); disc("user-check", 1455, 340, 90, p, "t"); txt("a human checks", 1455, 530, 60, INK, "head", "c", p)
    hand("really?", 960, 880, 180, RED, "c", P("a02:really", .5))
def look():
    head("Human in the loop", 960, 190, 112, INK, "c", "a03-0.2"); g = P("a03-0.3", .4)
    for i, (q, n, t, h, cue) in enumerate((("mouse-pointer-click", "only clicks", "a", AMBER, "a03:human"), ("eye", "really looks", "t", TEAL, "a03:really"))):
        x = 190 + 800 * i; p = P(cue, .6, back); ghost(x, 300, 740, 380, g * (1 - p), 28); card(x, 300, 740, 380, "w", p, 28, hard=h); disc(q, x + 370, 445, 92, p, t); txt(n, x + 370, 620, 72, INK, "head", "c", p)
    hand("before they press yes", 1160, 880, 130, TEAL, "c", P("a03:press", .7))
SCENES = [("a01", always, "r"), ("a03", look, "r")]
