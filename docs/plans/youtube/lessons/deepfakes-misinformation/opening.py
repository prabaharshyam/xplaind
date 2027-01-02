"""The opening of Deepfakes and misinformation: a voice you know, and a question."""
def ring():
    w = wob(2, 6); card(190, 190, 420, 680, "w", 1, 54, hard=DEEP); disc("phone-call", 400 + w[0] * (1 - P("a01:voice")), 400, 110, 1, "t"); txt("Leo", 400, 620, 92, INK, "head", "c"); txt("calling…", 400, 700, 50, SOFT, "sans", "c")
    for i in range(23): x = 760 + 44 * i; p = P(f"a01:voice+{.03 * i:.2f}", .3); h = (60 + 150 * abs(math.sin(i * 1.7 + G.t * 3.2)) * (.5 + .5 * math.sin(i * .6 + 1))) * p; G.c.drawRoundRect(rect(x, 400 - h / 2, 24, h), 12, 12, fill(TEAL, p))
    txt("a voice you know", 1245, 620, 78, TEAL, "head", "c", P("a01:someone", .5)); hand("is it really Leo?", 1245, 830, 140, RED, "c", P("a02:is it", .8))
def one():
    head("How deepfakes fool us", 960, 190, 112, INK, "c", "a03-0.2"); g = P("a03-0.3", .4)
    for i, (q, l, t) in enumerate((("audio-lines", "a voice", "t"), ("scan-face", "a face", "i"), ("video", "a video", "a"))):
        x = 190 + 540 * i; p = P(f"a03:deepfakes+{.25 * i:.2f}", .6, back); ghost(x, 300, 460, 330, g * (1 - p), 28); card(x, 300, 460, 330, "w", p, 28, hard={"t": TEAL, "a": AMBER, "i": INDIGO}[t]); disc(q, x + 230, 425, 78, p, t); txt(l, x + 230, 580, 60, INK, "head", "c", p)
    s = P("a03:one question", .6, back); ghost(460, 730, 1000, 210, g * (1 - s), 100); card(460, 730, 1000, 210, "y", s, 100); txt("? ? ?", 625, 868, 100, INK, "head", "c", s); txt("one question stops them", 765, 853, 54, INK, "semi", "l", P("a03:stops", .5))
SCENES = [("a01", ring, "r"), ("a03", one, "r")]
