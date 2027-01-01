"""Call a web API and read JSON: the drawings. The 437 stations, the 401, the 429 and the error text come from numbers.py, a small copy of the archive."""
import math
import numpy as np, skia
import kit
from kit import *
from common import *
TITLE = ["Call a web API", "and read JSON"]; SUB = "the man behind the counter"; SIGNS = ["send", "key-round", "package", "layers"]; NEXT = "How AI products work"
CHAPTERS = dict(a="exactly 100", b="the counter", c="the slip", d="the number first", e="boxes in boxes", f="the next page", g="slow down", h="only once", i="the messenger", j="the same counter", k="your turn", l="in an interview", m="try it")
kit.PEOPLE.update(anita=(0xFFB57B54, 0xFF1E1719, 0xFF8A4B86, "bun"), clerk=(0xFFD9A179, 0xFF8E9496, 0xFF8C6A3F, "short"))
WOOD, WOODF = 0xFFA9793F, 0xFFE9D3AC
def box(x, y, s, a, label="", tone="a", size=None):
    """An archive box with a label on its front; x, y is the middle of its foot."""
    if a <= .004: return
    k, f = TONES[tone]; w, h = s * 1.25, s * .8
    with pop(x, y - h / 2, a): G.c.drawRoundRect(rect(x - w / 2, y - h, w, h), 8, 8, fill(f, a)); G.c.drawRoundRect(rect(x - w / 2, y - h, w, h), 8, 8, stroke(k, max(3, s * .035), a)); G.c.drawRoundRect(rect(x - w * .54, y - h * 1.12, w * 1.08, h * .24), 6, 6, fill(mix(f, k, .25), a)); G.c.drawRoundRect(rect(x - w * .54, y - h * 1.12, w * 1.08, h * .24), 6, 6, stroke(k, max(3, s * .035), a))
    if label: txt(label, x, y - h * .3, size or s * .2, INK, "semi", "c", a, 0)
    log("b", x - w / 2, y - h, w, h, a)
def counter(x, y, w, a):
    """The counter of the archive."""
    if a <= .004: return
    G.c.drawRoundRect(rect(x, y, w, 44), 10, 10, fill(WOOD, a)); G.c.drawRect(rect(x + 24, y + 44, w - 48, 150), fill(WOODF, a)); G.c.drawRect(rect(x + 24, y + 44, w - 48, 150), stroke(WOOD, 4, a)); [line(x + 24 + (w - 48) / 6 * i, y + 48, x + 24 + (w - 48) / 6 * i, y + 192, a, mix(WOOD, WOODF, .5), 4) for i in range(1, 6)]; log("b", x, y, w, 194, a)
def slip(x, y, w, a, rows_=(), title="slip", size=44, hi=None):
    """The slip. rows_: (label, text, arrival, tone)."""
    if a <= .004: return
    h = 96 + 104 * max(1, len(rows_)); card(x, y, w, h, "w", a, 12, hard=GOLDD); txt(title, x + 34, y + 62, size * .9, GOLDD, "semi", a=a)
    for i, (l, t, p, k) in enumerate(rows_):
        yy = y + 142 + 104 * i; line(x + 30, yy + 26, x + w - 30, yy + 26, a, HAIR, 3)
        if i == hi: marker(x + 24, yy - size * 1.05, w - 48, size * 1.6, 1, MARK, .8)
        txt(l, x + 34, yy, size * .8, SOFT, "semi", a=p); txt(t, x + 34 + w * .24, yy, size, TONES[k][0], "monob", a=p)
def status(n, x, y, a, size=150, w=380):
    """A number the man hands over: green for 2, amber for 4, red for 5."""
    if a <= .004: return
    k = {"2": "t", "4": "a", "5": "r"}[str(n)[0]]; card(x - w / 2, y - size * .75, w, size * 1.5, k, a, 26, hard=TONES[k][0]); txt(str(n), x, y + size * .35, size, TONES[k][0], "bold", "c", a, 0)
def trolley(x, y, s, a, n, full=True, label=True):
    """A trolley with its boxes; n of a hundred."""
    if a <= .004: return
    w = s * 1.3; line(x - w / 2, y, x + w / 2, y, a, DEEP, s * .05); line(x + w / 2, y, x + w * .62, y - s * .9, a, DEEP, s * .04); [G.c.drawCircle(x + d * w * .34, y + s * .1, s * .08, fill(DEEP, a)) for d in (-1, 1)]; k = int(round(n / 100 * 12))
    for i in range(k): box(x - w * .36 + w * .24 * (i % 4), y - s * .05 - s * .24 * (i // 4), s * .2, clamp(a * 14 - i), "", "a" if full else "t")
    if label: txt(str(n), x, y + s * .5, s * .32, INK if full else TEAL, "bold", "c", a, 0)
    log("b", x - w / 2, y - s * .9, w, s, a)
def s_open():
    for _ in on("a01", "a03"): who("anita", "Anita", 360, 380, 260, "a01", "calm" if G.t < at("a02") else "glad", .5); txt("stations that measure the air?", 1180, 270, 58, INK, "semi", "c", V("a01:how many", "a02")); term(700, 330, 1080, 340, [("a01:so she writes", "python3 stations.py", "$"), ("a02:one hundred", "100", "g")], "terminal", P("a01:so she writes"), 62); [chip(s, 940 + 440 * i, 760, 54, "t", P(c)) for i, (s, c) in enumerate((("no error", "a02:no error"), ("no red text", "a02:no red")))]; hand("into the report", 1160, 900, 88, TEAL, "c", P("a02:so she writes", .8))
    for _ in on("a03", "a05"): head("100", 960, 560, 400, INK if G.t < at("a04:and it's wrong") else RED, "c", "a03"); txt("in the whole of India", 960, 680, 62, SOFT, "semi", "c", P("a03:in the whole")); guess("a03", 960, 820, "does anything feel strange?"); txt("too round", 560, 830, 84, RED, "bold", "c", P("a04:it's too")); txt("and wrong", 1360, 830, 84, RED, "bold", "c", P("a04:and it's wrong")); hand("it had even told her", 960, 950, 84, INDIGO, "c", P("a04:the service had", .9))
    for _ in on("a05", "a06"): txt("10 years in the job,", 960, 400, 96, SOFT, "semi", "c", P("a05:ten years")); txt("and still caught by it", 960, 530, 96, RED, "semi", "c", P("a05:ten years+0.5")); hand("you'll spot it from across the room", 960, 760, 100, TEAL, "c", P("a05:and you'll", 1.0))
    for _ in on("a06"): [thing(n, t, 330 + 420 * i, 420, c, k, 120, 58) for i, (n, t, k, c) in enumerate((("cloud-sun", "weather", "a", "a06:the weather"), ("map-pin", "maps", "r", "a06:maps"), ("credit-card", "payments", "i", "a06:payments"), ("bot", "every AI", "t", "a06:and also")))]; hand("all asked in the same way", 960, 860, 110, TEAL, "c", P("a06:because they're", .9))
def s_counter():
    for _ in on("b01", "b04"):
        cx = 980; 
        for r_ in range(3): [box(1130 + 130 * i, 330 + 110 * r_, 84, V(at("b01:thousands of boxes") + .04 * (i + 5 * r_), "b02")) for i in range(5)]
        counter(560, 600, 800, P("b01:there's a counter")); back_ = K(0, ("b02:he goes downstairs", 1, .9), ("b02:and then he comes", 0, .9)); person("clerk", 960, 440 + 180 * back_, 270, P("b01:and behind it") * (1 - clamp(back_ * 1.3 - .2)), "calm", -.3); u = io((G.t - at("b02:and push it")) / .9); card(lerp(300, 760, u), lerp(470, 560, u) if u < 1 else 560, 150, 100, "w", P("b02:you fill in"), 8, hard=GOLDD); [line(lerp(320, 780, u), lerp(500, 590, u) + 24 * i, lerp(420, 880, u), lerp(500, 590, u) + 24 * i, P("b02:you fill in"), SOFT, 4) for i in range(3)]
        who("anita", "Anita", 260, 440, 240, "b02", "calm", .5); txt("what you want", 260, 760, 46, INK, "semi", "c", P("b02:what you want")); txt("who you are", 260, 830, 46, INK, "semi", "c", P("b02:and who")); status(200, 1180, 540, P("b02:a number"), 70, 200); box(1560, 790, 260, P("b02:and a box"), "", "a")
        head("API", 1560, 360, 190, TEAL, "c", "b03:that's an"); txt("you only need the slip", 960, 930, 66, TEAL, "semi", "c", P("b03:you only need"))
    for _ in on("b04"): disc("cloud", 500, 430, 150, P("b04"), "t"); txt("OpenAQ", 500, 700, 96, TEAL, "bold", "c", P("b04")); [(mark(900, 340 + 170 * i, True, P(c), 46), txt(s, 980, 362 + 170 * i, 62, INK, "semi", a=P(c))) for i, (s, c) in enumerate((("air from stations everywhere", "b04:it collects"), ("free", "b04:it's free")))]; disc("credit-card", 905, 690, 56, P("b04:but you need"), "y"); txt("but you need a card", 980, 712, 62, INK, "semi", a=P("b04:but you need"))
URL = "https://api.openaq.org/v3/locations"
def s_slip():
    for _ in on("c01", "c05"):
        hi = 0 if G.t < at("c02") else 1 if G.t < at("c03") else 2 if G.t < at("c04") else None; slip(150, 190, 1620, P("c01"), [("address", "api.openaq.org/v3/locations", P("c01:first the address"), "i"), ("what", "iso = IN", P("c02:only from"), "t"), ("who", "X-API-Key: ••••••••", P("c03:it's called a key"), "a")], "the slip", 56, hi if G.t > at("c01:first the address") else None)
        txt("parameters", 1560, 436, 48, TEAL, "semi", "c", P("c02:those are")); txt("header", 1560, 540, 48, AMBER, "semi", "c", P("c03:and it goes")); q = P("c04"); card(150, 650, 1620, 270, "n", q, 18, soft=False); [codeline(s, 200, 744 + 64 * i, 46, P(at("c04:get") + .5 * i)) for i, s in enumerate(('r = requests.get(address, params={"iso": "IN"},', '        headers={"X-API-Key": key}, timeout=20)'))]; hand("that\'s it", 1600, 890, 76, 0xFFFFE566, "c", P("c04:that's it", .6))
    for _ in on("c05"):
        guess("c05", 960, 560, "what should never be in there?"); editor(160, 250, 860, 340, "stations.py", P("c06")); L = 'key = "3f9a-…-c21"' if G.t < at("c06:and the program asks") else 'key = os.environ["OPENAQ_KEY"]'; codeline(L, 220, 420, 42, P("c06")); cross(900, 410, 50, V("c06:if you put", "c06:so it's kept"), 13); txt("everybody can use your card", 590, 700, 56, RED, "semi", "c", V("c06:everybody can", "c06:so it's kept")); card(1260, 250, 460, 340, "y", P("c06:in a little note"), 10, hard=GOLDD); txt(".env", 1490, 340, 56, INK, "monob", "c", P("c06:in a little note")); ic("key-round", 1490, 460, 130, P("c06:in a little note"), GOLDD); txt("only on your computer", 1490, 670, 48, INK, "semi", "c", P("c06:that only your")); arrow(1240, 430, 1050, 430, P("c06:and the program asks"), TEAL, 10)
def s_status():
    for _ in on("d01", "d04"):
        for _ in on("d01", "d02"): person("clerk", 420, 430, 280, P("d01"), "calm", .4); card(820, 280, 420, 260, "w", P("d01:you look at the number"), 26, hard=DEEP); txt("???", 1030, 460, 150, SOFT, "bold", "c", P("d01:you look at the number")); box(1540, 570, 260, P("d01:before you look"), "", "a"); txt("first", 1030, 660, 72, TEAL, "bold", "c", P("d01:always")); txt("then", 1540, 690, 60, SOFT, "semi", "c", P("d01:always"))
        for _ in on("d02"): [(status([200, 400, 500][i], 400 + 560 * i, 380, P(c), 150, 440), txt(t, 400 + 560 * i, 600, 80, TONES["tar"[i]][0], "bold", "c", P(c2)), txt(d, 400 + 560 * i, 690, 50, INK, "semi", "c", P(c3))) for i, (c, t, c2, d, c3) in enumerate((("d02", "It worked.", "d02:it worked", "here's your box", "d02:here's your"), ("d03", "It's you.", "d03:it's you", "fix your slip", "d03:there's something"), ("d03:and five", "It's us.", "d03:it's us", "something broke here", "d03:something's broken")))]
    for _ in on("d04", "d06"): [(status([401, 403][i], 560 + 800 * i, 340, P(c), 150, 440), speak(ls, 260 + 800 * i, 500, c2, "a", "l", 58)) for i, (c, ls, c2) in enumerate((("d04:four oh one", ["Who are you?"], "d04:who are you"), ("d04:and four oh three", ["I know who you are.", "And the answer's no."], "d04:i know who")))]; guess("d05", 560, 760, "what does she check?")
    for _ in on("d06", "d07"): status(401, 400, 340, P("d06"), 130, 380); [(card(760, 230 + 230 * i, 980, 170, k, P(c), 20, hard=TONES[k][0]), txt(s, 820, 336 + 230 * i, 56, TONES[k][0], "monob", a=P(c)), mark(1680, 315 + 230 * i, ok, P(c + "+0.4"), 42)) for i, (s, k, ok, c) in enumerate((("Authorization: ••••", "r", False, "d06:she'd put"), ("X-API-Key: ••••", "t", True, "d06:every service")))]; txt("the same key, in the wrong place", 960, 800, 66, INK, "semi", "c", P("d06:she'd copied"))
    for _ in on("d07"): box(480, 640, 420, P("d07:then you open"), "", "r"); speak('{"detail": "Unauthorized"}', 800, 300, "d07:with a complaint", "r", "l", 54, f="mono"); txt("you think it's the weather", 1220, 560, 58, SOFT, "semi", "c", P("d07:you think")); hand("3 lines later: crash", 1220, 760, 110, RED, "c", P("d07:and three lines", .9))
JL = ['{', '  "meta": { "page": 1, "limit": 100 },', '  "results": [', '    { "value": 182.0, "sensorsId": 1001 },', '    { "value": 301.0, "sensorsId": 1002 }', '  ]', '}']
def s_json():
    for _ in on("e01", "e02"): status(200, 480, 400, P("e01"), 150, 440); box(1280, 690, 520, P("e01:and we can open"), "", "a"); [box(1130 + 150 * i, 660 - 0 * i, 120, P(at("e01:more boxes") + .15 * i), "", "tir"[i]) for i in range(3)]
    for _ in on("e02", "e05"):
        sz = 44; cw = font("mono", sz).measureText("m"); hl = [("e03:we take results", 2, "e04:we take number"), ("e04:we take number", 3, None)]; window(130, 180, 1220, 620, "the box", P("e02"), dark=True)
        with clip(132, 250, 1216, 546): [G.c.drawRoundRect(rect(150, 322 + 72 * l - 52, 1180, 68), 8, 8, fill(0xFF2C5A5E, V(c, nx))) for c, l, nx in hl if G.t > at(c) - .05]; q = P("e04:and there's value"); G.c.drawRoundRect(rect(180 + cw * 6 - 8, 322 + 72 * 3 - 46, cw * 14 + 16, 58), 8, 8, stroke(0xFFFFE566, 5, q)); [codeline(s, 180, 322 + 72 * i, sz, P(at("e02") + .1 * i)) for i, s in enumerate(JL)]
        for i, (b, t, d, k, c) in enumerate((("{ }", "a box with labels", "ask by name", "t", "e02:curly"), ("[ ]", "a row", "ask by number, from 0", "i", "e02:and square"))): p = V(c, "e03"); txt(b, 1570, 290 + 270 * i, 90, TONES[k][0], "monob", "c", p); txt(t, 1570, 360 + 270 * i, 44, INK, "semi", "c", p); txt(d, 1575, 420 + 270 * i, 37, TONES[k][0], "semi", "c", p)
        for i, (s, k, c) in enumerate((('["results"]', "t", "e03:we take results"), ("[0]", "i", "e04:we take number"), ('["value"]', "t", "e04:and there's value"))): p = P(c); chip(s, 1570, 270 + 150 * i, 50, k, p, w=380, f="monob"); arrow(1570, 270 + 150 * i - 92, 1570, 270 + 150 * i - 54, p, SOFT, 6) if i else None
        head("182.0", 1570, 790, 130, TEAL, "c", "e04:a hundred and eighty"); txt("data[\"results\"][0][\"value\"]", 740, 900, 60, TEAL, "monob", "c", P("e04:a hundred and eighty"))
    for _ in on("e05"):
        txt('data["results"]["value"]', 960, 330, 84, RED, "monob", "c", P("e05")); guess("e05", 960, 560, "what happens?"); q = P("e06"); card(170, 440, 1580, 130, "n", q, 18, soft=False); txt("TypeError: list indices must be integers or slices, not str", 960, 522, 43, 0xFFFF9C8C, "mono", "c", q); speak("This is a row. Which one do you want?", 330, 640, "e06:this is a row", "t", "l", 64); hand("be glad!", 960, 930, 110, TEAL, "c", P("e07:be glad", .7))
def s_pages():
    for _ in on("f01", "f02"): box(460, 740, 480, P("f01"), "", "a"); card(900, 260, 780, 420, "y", P("f01:another little"), 12, hard=GOLDD); txt("meta", 960, 350, 64, GOLDD, "monob", a=P("f01:meta")); txt("page: 1", 960, 480, 84, INK, "monob", a=P("f01:page one")); txt("limit: 100", 960, 600, 84, INK, "monob", a=P("f01:a hundred per"))
    for _ in on("f02", "f05"): u = io((G.t - at("f02:he brings you")) / 1.2); person("clerk", lerp(300, 620, u), 420, 260, P("f02"), "calm", .5); trolley(lerp(600, 1120, u), 640, 340, P("f02:he brings you"), 100); speak("Next page, please.", 1740, 200, "f02:next page", "g", "r", 60); hand("she counted the first trolley", 960, 940, 100, RED, "c", V("f03:she counted", "f04", .9)); guess("f04", 960, 940, "how do you know you have everything?")
    for _ in on("f05", "f07"):
        C = ("f05:page one a hundred", "f05:page two", "f05:three", "f05:and four", "f05:and page five"); [(trolley(290 + 335 * i, 560, 230, P(c), 100 if i < 4 else 37, i < 4), txt(f"page {i + 1}", 290 + 335 * i, 300, 46, SOFT, "semi", "c", P(c))) for i, c in enumerate(C)]; txt("a small copy that I built", 960, 230, 44, SOFT, "semi", "c", V("f05:i built", "f06")); hand("not full: the last one", 1500, 800, 72, TEAL, "c", V("f05:so that was", "f06", .8)); head("437", 700, 920, 200, TEAL, "c", "f06:four hundred"); txt("not 100", 1240, 900, 100, RED, "bold", "c", P("f06:one hundred"))
    for _ in on("f07"): head("100", 960, 470, 300, RED, "c", "f07:and it comes"); txt("exactly round? ask again", 960, 680, 92, INK, "bold", "c", P("f07:exactly round"))
def s_slow():
    for _ in on("g01", "g03"):
        n = clamp((G.t - at("g01:page after")) / 1.6); [card(200 + 130 * i, 250, 110, 140, "w", clamp(n * 9 - i), 8, soft=False, hard=GOLDD) or txt(str(i + 1), 255 + 130 * i, 345, 56, INK, "bold", "c", clamp(n * 9 - i)) for i in range(8)]; status(429, 1540, 330, P("g01:four twenty"), 130, 380); speak(["Slow down, please.", "Others are waiting."], 300, 500, "g02:slow down", "a", "l", 70); card(1240, 600, 540, 200, "y", P("g02:there's even a note"), 10, hard=GOLDD); txt("Retry-After: 2", 1510, 724, 58, INK, "monob", "c", P("g02:come back"))
    for _ in on("g03", "g06"):
        T = (("1 s", 1, "g03:one second"), ("2 s", 2, "g03:two four"), ("4 s", 4, "g03:four and")); x = 220; 
        for i, (t, w, c) in enumerate(T): p = P(c); bar(x, 340, 190 * w, 120, p, "a", 1, 14) if p > 0 else None; txt(t, x + 95 * w, 422, 64, AMBER, "bold", "c", p); G.c.drawCircle(x + 190 * w + 22, 400, 18, fill(DEEP, p)); x += 190 * w + 44
        txt("try again, a bit later each time", 960, 250, 54, SOFT, "semi", "c", P("g03:it waits twice")); chip("give up, and say so", 1560 - 60, 560, 54, "r", P("g03:and after that")); guess("g04", 700, 640, "and for a 401?")
        q = P("g05"); [(card(170 + 830 * i, 680, 770, 250, k, P(c), 24, hard=TONES[k][0]), txt(a_, 555 + 830 * i, 790, 76, TONES[k][0], "bold", "c", P(c)), txt(b_, 555 + 830 * i, 870, 50, INK, "semi", "c", P(c))) for i, (a_, b_, k, c) in enumerate((("429, 5xx", "wait, and try again", "t", "g05:you only try"), ("other 4xx", "fix your slip", "r", "g05:otherwise you")))]; txt("still wrong in four seconds", 700, 600, 52, RED, "semi", "c", V("g05:it'll still", "g05:you only try"))
    for _ in on("g06"): counter(960, 560, 800, P("g06")); who("anita", None, 480, 440, 260, "g06:and your program stands", "sad", .6); ic("moon", 1560, 320, 150, P("g06:all night"), INDIGO); txt("nobody comes back", 1260, 470, 54, SOFT, "semi", "c", P("g06:nobody")); txt("timeout=20", 960, 920, 110, TEAL, "monob", "c", P("g06:time out"))
def s_post():
    for _ in on("h01", "h04"):
        [(card(170 + 830 * i, 210, 770, 300, "w", P(c), 24, hard=TONES[k][0]), txt(a_, 555 + 830 * i, 350, 110, TONES[k][0], "monob", "c", P(c)), txt(b_, 555 + 830 * i, 445, 50, INK, "semi", "c", P(c2))) for i, (a_, b_, k, c, c2) in enumerate((("GET", "ask, as often as you like", "t", "h01:that's called get", "h01:you can do"), ("POST", "order something", "r", "h02:that's called post", "h02:pay this")))]
        q = P("h03"); who("anita", None, 300, 740, 190, "h03", "calm" if G.t < at("h03:no number") else "oh", .5); card(470, 660, 330, 150, "w", q, 12, hard=GOLDD); txt("$100", 635, 760, 80, INK, "bold", "c", q); line(830, 735, 1180, 735, q, SOFT, 9, (20, 18)); cross(1010, 735, 50, P("h03:the line goes"), 14); disc("house", 1340, 735, 90, q, "i"); txt("the landlord", 1340, 890, 44, SOFT, "semi", "c", q); hand("nothing", 1640, 760, 92, RED, "c", P("h03:nothing", .6))
    for _ in on("h04", "h06"):
        for _ in on("h04", "h05"): ic("circle-help", 960, 420, 340, P("h04"), RED); guess("h04", 960, 770, "send it again?")
        for _ in on("h05"):
            for i, (c, xx) in enumerate((("h05:perhaps your slip", 760), ("h05:or perhaps", 1000))): y = 330 + 260 * i; p = P(c); disc("user-round", 340, y, 72, p, "i"); disc("landmark", 1400, y, 72, p, "t" if i else "d"); arrow(440, y - 24, 700 if i == 0 else 1320, y - 24, p, TEAL, 9); cross(760, y - 24, 34, p, 11) if i == 0 else None; arrow(1320, y + 30, 920, y + 30, P("h05:and only the answer"), SOFT, 9) if i else None; cross(860, y + 30, 34, P("h05:and only the answer"), 11) if i else None; txt("never arrived" if i == 0 else "paid!", 1512, y + 18, 46, [SOFT, TEAL][i], "semi", "l", p)
            txt("send it again: $200", 960, 880, 92, RED, "bold", "c", P("h05:you've paid twice"))
    for _ in on("h06", "h07"):
        [(card(200, 230 + 260 * i, 720, 200, "w", P(c), 14, hard=GOLDD), txt("$100, rent", 250, 310 + 260 * i, 56, INK, "semi", a=P(c)), marker(244, 340 + 260 * i, 560, 60, P(at(c) + .5)), txt("number: 7c1f-88", 250, 388 + 260 * i, 52, INDIGO, "monob", a=P(at(c) + .4))) for i, c in enumerate(("h06:you write a number", "h06:and if you have"))]; person("clerk", 1400, 360, 240, P("h06:then he looks"), "calm", -.5); speak(["I've already", "done that one."], 1180, 560, "h06:i've already", "t", "l", 66); txt("paid once", 1390, 920, 84, TEAL, "bold", "c", P("h06:and doesn't"))
    for _ in on("h07"): txt("ask: as often as you like", 960, 420, 92, TEAL, "semi", "c", P("h07")); txt("order again: only with that number", 960, 600, 88, RED, "semi", "c", P("h07:but order"))
def s_messenger():
    for _ in on("i01", "i03"):
        disc("bot", 380, 420, 170, P("i01:a little messenger"), "t"); txt("get_json", 380, 690, 76, TEAL, "monob", "c", P("i01:he's called")); T = (("takes the card", "key-round", "i02:he takes"), ("20 seconds at most", "timer", "i02:he waits for"), ("the number first", "eye", "i02:he looks"), ("too fast? wait, go again", "refresh-cw", "i02:if it's too"), ("slip wrong? tell her", "triangle-alert", "i02:if the slip"), ("all fine: the box", "package", "i02:and only when")); rows(790, 250, [(c, n, "tiaary"[i] if 0 else ["y", "i", "t", "a", "r", "t"][i], s) for i, (s, n, c) in enumerate(T)], 128, 58, 48)
    for _ in on("i03"):
        pg = int(clamp((G.t - at("i03:page one")) / 3.2) * 4.99) + 1; disc("bot", 960, 370, 105, P("i03"), "t"); G.c.drawArc(rect(960 - 185, 370 - 185, 370, 370), -60 + G.t * 60, 290, False, stroke(TEAL, 14, P("i03:there's a loop"))); txt(f"page {pg}", 960, 720, 84, INK, "bold", "c", P("i03:page one"), 0) if G.t < at("i04") else None; head("437", 960, 790, 190, TEAL, "c", "i04:and there it is"); hand("and it isn't round", 960, 950, 84, INDIGO, "c", P("i04:and it isn't", .8))
def s_ai():
    for _ in on("j01", "j02"): who("anita", None, 400, 420, 260, "j01:something nice", "glad", .6); tick(560, 300, 44, P("j01:you know how")); txt("you know how this works", 1180, 330, 78, INK, "semi", "c", P("j01:you know how")); arrow(560, 560, 1330, 560, P("j01:so you also"), TEAL, 12); disc("bot", 1520, 560, 150, P("j01:talk to an"), "t"); txt("from a program", 960, 860, 84, TEAL, "semi", "c", P("j01:from a program"))
    for _ in on("j02", "j03"):
        S_ = (("globe", "an address", "i", "j02"), ("key-round", "a key", "a", "j02:a key"), ("send", "your question", "t", "j02:then you send"), ("package", "a number, a box", "y", "j02:and back")); [(thing(n, t, 330 + 420 * i, 400, c, k, 110, 54), arrow(460 + 420 * (i - 1), 400, 620 + 420 * (i - 1), 400, P(c), SOFT, 8) if i else None) for i, (n, t, k, c) in enumerate(S_)]; speak("In there, somewhere: the answer", 430, 720, "j02:and in the box", "t", "l", 66)
    for _ in on("j03"): counter(560, 640, 800, P("j03")); disc("bot", 960, 460, 150, P("j03:it's just"), "t"); [speak(s, x, y, at("j03:a very talkative") + .25 * i, "w", side, 46) for i, (s, x, y, side) in enumerate((("Sure! Well,", 1180, 230, "l"), ("first of all,", 1260, 370, "l"), ("and did you know", 740, 250, "r"), ("that, in fact,", 690, 400, "r")))]; txt("the same counter", 960, 930, 72, TEAL, "semi", "c", P("j03"))
def s_quiz(): quiz([("k02", 1, ["You get a 503.", "Is it your fault? What do you do?"], "k03", "It's theirs", ["Wait a little, and ask again."], True), ("k04", 2, ["“The shop has exactly 1,000 products.”", "What do you check first?"], "k05", "Is there a next page?", ["Round numbers are suspicious."], True)], "Two questions")
def s_inter(): interview("How do you call an API safely?", [("l02", [("The key stays out of the code. ", TEAL, "semi"), ("And there's a time limit.", INK, "sans")]), ("l02:and i check", [("The status first, ", TEAL, "semi"), ("and then the JSON.", INK, "sans")]), ("l03", [("429, or a 5: ", TEAL, "semi"), ("wait longer each time, then give up clearly.", INK, "sans")]), ("l03:any other", [("Any other 4: ", TEAL, "semi"), ("I fix my request.", INK, "sans")]), ("l03:and i read", [("All the pages, ", TEAL, "semi"), ("not only the first.", INK, "sans")])], tail=("l04:exactly one hundred", "+ exactly 100"))
def s_try():
    for _ in on("m01", "m02"): disc("key-round", 560, 420, 150, P("m01:get yourself"), "y"); txt("a free key", 560, 680, 74, INK, "semi", "c", P("m01:get yourself")); disc("map-pin", 1360, 420, 150, P("m01:and ask for"), "r"); txt("your own country", 1360, 680, 74, INK, "semi", "c", P("m01:and ask for"))
    for _ in on("m02", "m03"): status(200, 400, 340, P("m02"), 130, 380); box(960, 470, 330, P("m02:then print the box"), "", "a"); head("182.0", 1480, 380, 130, TEAL, "c", "m02:and find one"); [chip(s, 420 + 540 * i, 760, 64, "tit"[i], P(c), f="monob") for i, (s, c) in enumerate((("name", "m02:name"), ("number", "m02:name+0.5"), ("name", "m02:name+1.0")))]
    for _ in on("m03", "m04"): head("100?", 960, 480, 260, RED, "c", "m03:and if it's"); hand("you know what to do", 960, 740, 120, TEAL, "c", P("m03:you know", .9))
    for _ in on("m04"): person("clerk", 480, 440, 320, P("m04"), "calm" if G.t < at("m04:but he had") else "glad", .5); card(980, 260, 640, 420, "y", P("m04:but he had"), 12, hard=GOLDD); txt("page: 1", 1300, 510, 120, INK, "monob", "c", P("m04:page one"))
SCENES = [("a01", s_open, "r"), ("b01", s_counter, "r"), ("c01", s_slip, "d"), ("d01", s_status, "r"), ("e01", s_json, "r"), ("f01", s_pages, "d"), ("g01", s_slow, "r"), ("h01", s_post, "r"), ("i01", s_messenger, "d"), ("j01", s_ai, "r"), ("k01", s_quiz, "r"), ("l01", s_inter, "d"), ("m01", s_try, "r")]
