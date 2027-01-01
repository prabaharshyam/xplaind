"""The thumbnail: YT_LESSON=<id> YT_CUT=<cut-out photo.png> python thumb.py out.png. 1280 x 720, in the notebook look on a dark page, the owner on the left, a few very large words on the right.
The photo is only cut out and scaled: face, body and expression stay as they are. lessons/<id>/thumb.json holds the words."""
import json, os, sys
os.environ.setdefault("YT_SIDE", "back"); sys.argv, out = ["thumb"], sys.argv[1]
import yt
from yt import *
import kit
J = json.load(open(os.path.join(YTD, "lessons", LESSON, "thumb.json"))); CUT = load_(os.environ["YT_CUT"]); X, Y, Z = J.get("photo", [-150, 30, .8])
s = skia.Surface(1280, 720); c = s.getCanvas(); G.c = c; G.t = 1e6
c.drawRect(rect(0, 0, 1280, 720), skia.Paint(Shader=skia.GradientShader.MakeRadial((330, 330), 980, [0xFF1B7B77, 0xFF0F4B50, 0xFF08272B], [0, .45, 1])))
for x in range(8, 1280, 40): c.drawRect(rect(x, 0, 1.2, 720), fill(WHITE, .06))
for y in range(8, 720, 40): c.drawRect(rect(0, y, 1280, 1.2), fill(WHITE, .06))
# a white line round the person, then the person
w, h = CUT.width() * Z, CUT.height() * Z; dst = rect(X, Y, w, h); RIM = load_(os.environ["YT_CUT"].replace(".png", "-rim.png")); sh = skia.Paint(ImageFilter=skia.ImageFilters.Blur(26, 26), ColorFilter=skia.ColorFilters.Blend(0xB0000000, skia.BlendMode.kSrcIn))
c.drawImageRect(CUT, rect(X + 14, Y + 16, w, h), CUB, sh); c.drawImageRect(RIM, dst, CUB); c.drawImageRect(CUT, dst, CUB)
def word(t, x, y, size, color=WHITE, f="head"):
    F = font(f, size); c.drawString(nice(t, f), x + 6, y + 7, F, fill(0xFF04181B, .75)); c.drawString(nice(t, f), x, y, F, fill(color)); return F.measureText(nice(t, f))
for r in J.get("rows", []):
    x, y, size = r["at"]
    for p in r["parts"]:
        t, k = p
        if k == "mark": m = font("head", size).measureText(nice(t, "head")); c.save(); c.rotate(-2.2, x, y); c.drawRoundRect(rect(x - 18, y - size * .86, m + 40, size * 1.16), 10, 10, fill(MARK)); c.drawString(nice(t, "head"), x, y, font("head", size), fill(INK)); c.restore(); x += m + 40
        elif k == "no":          # an equals sign, crossed out
            for d in (-.16, .1): c.drawRoundRect(rect(x + 10, y - size * .36 + size * d, size * .62, size * .13), 6, 6, fill(WHITE))
            line(x + size * .08, y + size * .06, x + size * .68, y - size * .78, 1, 0xFFFF4A36, size * .12); x += size * .86
        else: x += word(t, x, y, size, {"w": WHITE, "y": MARK, "t": 0xFF8FE3D6, "a": 0xFFFFC76B, "i": 0xFFC5C0FF}[k]) + size * .16
for t, x, y, w_, h_, size, rot, tone in J.get("cards", []):          # words on notebook cards, like the cards of the opening
    with grp(x + w_ / 2, y + h_ / 2, r=rot): c.drawRoundRect(rect(x + 13, y + 15, w_, h_), 26, 26, fill(TONES[tone][0])); c.drawRoundRect(rect(x, y, w_, h_), 26, 26, fill(WHITE)); c.drawRoundRect(rect(x, y, w_, h_), 26, 26, stroke(INK, 6)); txt(t, x + w_ / 2, y + h_ / 2 + size * .35, size, TONES[tone][0], "head", "c")
for r in J.get("top", []):
    x, y, size = r["at"]; t = r["mark"]; m = font("head", size).measureText(nice(t, "head"))
    with grp(x, y, r=r.get("turn", -2.2)): c.drawRoundRect(rect(x - 20 + 7, y - size * .9 + 9, m + 42, size * 1.22), 12, 12, fill(0xFF04181B, .7)); c.drawRoundRect(rect(x - 20, y - size * .9, m + 42, size * 1.22), 12, 12, fill(MARK)); c.drawString(nice(t, "head"), x, y, font("head", size), fill(INK))
for q, x, y, r, tone in J.get("signs", []): disc(q, x, y, r, 1, tone)
lg = load_(f"{BRAND}/brand/xplaind-wordmark-dark.png"); lw = lg.width() / lg.height() * 30; c.drawImageRect(lg, rect(40, 36, lw, 30), CUB)
s.makeImageSnapshot().save(out)
