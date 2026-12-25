"""VID-1: check an explainer script's stage before anything is voiced or rendered (free, no network, no browser).

Replays every beat the way video/src/data.ts does and reports, part by part: things drawn on top of each other, things
off the screen or under the captions, arrows that run through a third thing, and stretches of narration where nothing
on the stage changes. Sizes follow sizeOf in video/src/stage.tsx; text widths are estimates, so treat a report as "look
here" and still check stills before a render.
    python3 scripts/video-layout.py eval-statistics [judge-calibration ...]          report only
    python3 scripts/video-layout.py eval-statistics --sheet /tmp/sheets              also draw each part's last frame
"""
import math, os, re, sys
import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WPM = 150
norm = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
words = lambda s: [w for w in s.split() if norm(w)]


def size(t):
    """(width, height) in stage units, by centre."""
    k, n = t["type"], len(str(t.get("text", "")))
    if k == "title": return n * t.get("size", 84) * 0.50 / 120, t.get("size", 84) * 1.15 / 120
    if k == "label": return n * 0.16, 0.42
    if k == "card":
        w = t.get("w") or min(10, n * 0.17 + 1 + (0.7 if t.get("icon") else 0))
        room = w - 0.47 - (0.68 if t.get("icon") else 0)
        h = 0.33 + max(1, math.ceil(n * 0.165 / room)) * 0.39
        if t.get("sub"): h += 0.07 + max(1, math.ceil(len(t["sub"]) * 0.131 / room)) * 0.25
        return w, h
    if k == "node": return max(2.6, n * 0.17 + 1.3 + (0.55 if t.get("icon") else 0)), 1.1
    if k == "icon": s = t.get("size", 1.6); return max(s * 1.25, len(t.get("label", "")) * 0.14), s * 1.25 + (0.45 if t.get("label") else 0)
    if k == "lottie": return t.get("size", 3), t.get("size", 3)
    if k == "ui": return t.get("w", 9), 0.45 + 0.35 + (0.7 if t.get("query") else 0) + len(t.get("rows", [])) * 0.72
    if k == "chip": return n * 0.16 + 0.44, 0.58 + (0.25 if t.get("sub") else 0)
    if k == "numbers": return len(t["values"]) * 1.2 + 1.3, 0.62
    if k == "code":
        L = t["code"].rstrip("\n").split("\n"); out = t.get("output", "").rstrip("\n").split("\n") if t.get("output") else []
        return max(640 / 120, max(map(len, L)) * 0.15 + 0.5, max(map(len, out), default=0) * 0.14 + 0.5), 0.34 + 0.38 + len(L) * 0.375 + (0.6 + len(out) * 0.3 if out else 0)
    if k == "bar": return t.get("w", 10), 0.6
    if k == "point": return min(t.get("w", 12), 0.85 + n * 0.178), 0.6
    if k in ("axes", "space"): return t["w"], t["h"]
    if k == "scale": return t["w"], 0.95
    if k == "dots":
        total = sum(g["n"] for g in t["groups"]); return t["w"], math.ceil(total / t["cols"]) * t["w"] / t["cols"]
    if k == "plot": return t["w"], t["h"]
    return 0, 0


def box(t):
    w, h = size(t)
    x0, y0, x1, y1 = t["x"] - w / 2, t["y"] - h / 2, t["x"] + w / 2, t["y"] + h / 2
    if t["type"] == "point": x0 = t["x"] - t.get("w", 12) / 2; x1 = x0 + w  # a row is left-aligned in its width
    if t["type"] == "plot":
        if t.get("ticks"): y1 += 0.45
        side = [s["label"] for s in t["series"] if s.get("label") and t["kind"] == "line"] + ([t["rule"]["text"]] if t.get("rule") else [])
        x1 += max((len(s) * 0.13 + 0.3 for s in side), default=0)  # labels sit to the right of the chart
    return x0, y0, x1, y1


def edge(a, b, wb):
    dx, dy = b[0] - a[0], b[1] - a[1]
    d = math.hypot(dx, dy) or 1
    k = min(wb[0] / 2 / abs(dx) if dx else 9e9, wb[1] / 2 / abs(dy) if dy else 9e9) + 0.18 / d
    return a[0] + dx * k, a[1] + dy * k


def play(e):
    """Yield (part number, beat, seconds since the last beat, live things on this screen, everything) after each beat."""
    things, screen = {}, (0, 0)
    for i, part in enumerate(e["scenes"], 1):
        ws, at, last = [norm(w) for w in words(part["say"])], 0, 0
        for b in part["beats"]:
            want = [norm(w) for w in words(b["at"])]
            hit = next((j for j in range(at, len(ws) - len(want) + 1) if ws[j:j + len(want)] == want), None)
            if hit is None: print(f"  part {i}: cue not found in order: {b['at']!r}"); hit = at
            at = hit
            for op in b["do"]:
                if "pan" in op: screen = (screen[0] + {"right": 1, "left": -1}.get(op["pan"], 0), screen[1] + {"down": 1, "up": -1}.get(op["pan"], 0))
                elif "show" in op or "become" in op:
                    if "become" in op: things.pop(op["become"]["id"], None)
                    t = dict(op["show"] if "show" in op else op["become"]["into"]); t["_s"] = screen; things[t["id"]] = t
                elif "hide" in op:
                    for x in ([op["hide"]] if isinstance(op["hide"], str) else op["hide"]): things.pop(x, None)
                elif "move" in op: things[op["move"]["id"]].update({k: v for k, v in op["move"].items() if k != "id"})
                elif "tone" in op: things[op["tone"]["id"]]["tone"] = op["tone"]["tone"]
                elif "strike" in op: things[op["strike"]]["_x"] = True
            live = {k: t for k, t in things.items() if t["_s"] == screen}
            yield i, b, (hit - last) * 60 / WPM, live, things
            last = hit
        yield i, None, (len(ws) - last) * 60 / WPM, live, things


def check(e):
    seen, out = set(), []
    def say(key, msg):
        if key not in seen: seen.add(key); out.append(msg)
    busy = 0
    for i, b, gap, live, _ in play(e):
        # Code types itself (48 characters a second), and a chart or a dot grid takes a moment to fill: that is motion too.
        gap -= busy
        busy = max([len(o["show"]["code"]) / 48 + 1 if o["show"]["type"] == "code" else 2 if o["show"]["type"] in ("plot", "dots") else 0 for o in b["do"] if "show" in o] or [0]) if b else 0
        where = f"part {i}, at {b['at']!r}" if b else f"part {i}, end"
        if not b:
            tail = re.split(r"(?<=[.?!])\s+", e["scenes"][i - 1]["say"].strip())[-1]
            if len(tail.split()) < 6: say((i, "tail"), f"part {i}: ends on a very short sentence, which the narrator may skip: {tail!r}")
        if gap > 7: say((i, where, "gap"), f"{where}: about {gap:.0f} s with no change on the stage")
        cover = any(t["type"] == "statement" for t in live.values())
        flat = {k: t for k, t in live.items() if t["type"] not in ("arrow", "vector", "angle", "mark", "statement", "space", "axes")}
        for k, t in flat.items():
            x0, y0, x1, y1 = box(t)
            if x0 < 0.25 or x1 > 15.75 or y0 < 0.72 or y1 > 7.5: say((k, "off", t["x"], t["y"]), f"{where}: {k} reaches ({x0:.1f}, {y0:.1f}) to ({x1:.1f}, {y1:.1f})")
        ids = list(flat)
        for a in range(len(ids)):
            for c in ids[a + 1:]:
                A, B = box(flat[ids[a]]), box(flat[c])
                ox, oy = min(A[2], B[2]) - max(A[0], B[0]), min(A[3], B[3]) - max(A[1], B[1])
                if ox > 0.03 and oy > 0.03 and not cover: say((ids[a], c), f"{where}: {ids[a]} and {c} overlap by {ox:.2f} x {oy:.2f}")
        for k, t in live.items():
            if t["type"] == "arrow" and t["from"] in live and t["to"] in live:
                a, c = live[t["from"]], live[t["to"]]
                pa, pc = (a["x"], a["y"]), (c["x"], c["y"])
                p, q = edge(pa, pc, size(a)), edge(pc, pa, size(c))
                if math.dist(p, q) < 0.35 or (q[0] - p[0]) * (pc[0] - pa[0]) + (q[1] - p[1]) * (pc[1] - pa[1]) <= 0: say((k, "short"), f"{where}: arrow {k} has almost no room")
                L = None
                if t.get("label"):
                    m, w = ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.28), len(t["label"]) * 0.13 + 0.16
                    L = (m[0] - w / 2, m[1] - 0.17, m[0] + w / 2, m[1] + 0.17)
                for o, u in flat.items():
                    X = box(u)
                    if L and min(L[2], X[2]) - max(L[0], X[0]) > 0.03 and min(L[3], X[3]) - max(L[1], X[1]) > 0.03: say((k, o, "lab"), f"{where}: arrow {k}'s label is on {o}")
                    if o in (t["from"], t["to"]): continue
                    if any(X[0] < p[0] + (q[0] - p[0]) * s / 40 < X[2] and X[1] < p[1] + (q[1] - p[1]) * s / 40 < X[3] for s in range(1, 40)): say((k, o), f"{where}: arrow {k} runs through {o}")
    return out


def sheet(e, folder):
    from PIL import Image, ImageDraw, ImageFont
    S = 60
    TONE = {"sea": "#0E7C74", "brass": "#C27C0E", "red": "#D0453A", "dim": "#B0B5B6", "mist": "#0F1A1C"}
    find = lambda *ps: next((p for p in ps if os.path.exists(p)), None)
    F = {"title": os.path.join(ROOT, "src/fonts/cabinet-grotesk-800.woff2"),
         "mono": find("/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"),
         "sans": find("/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")}
    font = lambda kind, px: ImageFont.truetype(F[kind], max(8, int(px / 120 * S))) if F[kind] else ImageFont.load_default()
    shots = {}
    for i, b, _, live, _ in play(e):
        # The fullest moment of a part, not the last: later beats may hide things.
        if live and (i not in shots or len(live) >= len(shots[i])) and not any(t["type"] == "statement" for t in live.values()): shots[i] = {k: dict(t) for k, t in live.items()}
    os.makedirs(folder, exist_ok=True)
    W, H = 16 * S, 9 * S
    img = Image.new("RGB", (W * 3 + 20, (H + 10) * math.ceil(len(shots) / 3)), "#ccd")
    for j, (i, live) in enumerate(sorted(shots.items())):
        im = Image.new("RGB", (W, H), "white"); d = ImageDraw.Draw(im)
        d.text((8, 6), f"part {i}", fill="#999", font=font("mono", 26))
        def txt(x, y, s, f, c, anchor="mm"): d.text((x * S, y * S), s, fill=c, font=f, anchor=anchor)
        def wrap(s, f, room):
            lines, cur = [], ""
            for w in s.split():
                if cur and f.getlength(cur + " " + w) > room * S: lines.append(cur); cur = w
                else: cur = (cur + " " + w).strip()
            return lines + [cur]
        for t in live.values():
            k, c = t["type"], TONE[t.get("tone", "mist")]
            if k == "arrow" and t["from"] in live and t["to"] in live:
                a, z = live[t["from"]], live[t["to"]]; pa, pz = (a["x"], a["y"]), (z["x"], z["y"])
                p, q = edge(pa, pz, size(a)), edge(pz, pa, size(z))
                d.line([p[0] * S, p[1] * S, q[0] * S, q[1] * S], fill=c, width=2); d.ellipse([q[0] * S - 4, q[1] * S - 4, q[0] * S + 4, q[1] * S + 4], fill=c)
                if t.get("label"): txt((p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - 0.28, t["label"], font("mono", 26), c)
                continue
            if "x" not in t: continue
            x0, y0, x1, y1 = (v * S for v in (t["x"] - size(t)[0] / 2, t["y"] - size(t)[1] / 2, t["x"] + size(t)[0] / 2, t["y"] + size(t)[1] / 2))
            if k == "title": txt(t["x"], t["y"], t["text"], font("title", t.get("size", 84)), c)
            elif k == "label": txt(t["x"], t["y"], t["text"], font("mono", 32), c if t.get("tone") else "#5B6B6E")
            elif k in ("card", "node", "chip"):
                d.rounded_rectangle([x0, y0, x1, y1], radius=(y1 - y0) / 2 if k == "chip" else 6, outline=c, width=2)
                left = x0 / S + 0.23 + (0.68 if t.get("icon") else 0)
                if k == "card":
                    y = y0 / S + 0.36
                    for ln in wrap(t["text"], font("sans", 38), x1 / S - left - 0.23): txt(left, y, ln, font("sans", 38), "#0F1A1C", "lm"); y += 0.39
                    if t.get("sub"): txt(left, y - 0.02, t["sub"].upper(), font("mono", 23), c, "lm")
                else: txt(t["x"], t["y"], t["text"], font("mono", 32), c)
                if t.get("_x"): d.line([x0, (y0 + y1) / 2, x1, (y0 + y1) / 2], fill="#D0453A", width=3)
            elif k == "point": x0 = box(t)[0] * S; d.ellipse([x0, y0, x0 + 34, y0 + 34], fill="#0E7C74"); txt(x0 / S + 0.8, t["y"], t["text"], font("sans", 40), "#0F1A1C", "lm")
            elif k == "bar":
                d.rounded_rectangle([x0, y1 - 11, x1, y1], radius=5, fill="#eee"); d.rounded_rectangle([x0, y1 - 11, x0 + (x1 - x0) * max(0.01, t["value"]), y1], radius=5, fill=c if t.get("tone") else "#0E7C74")
                v = t["value"]; s = f"{round(v * 100)}%" if t.get("format") == "percent" else f"{round(v * t.get('max', 1)):,} {t.get('unit', '')}" if t.get("format") == "count" else f"{v * t.get('max', 1):.2f}"
                txt(x0 / S, y0 / S + 0.12, t["label"], font("sans", 32), "#0F1A1C", "lm"); txt(x1 / S, y0 / S + 0.12, s, font("mono", 32), c, "rm")
            elif k == "dots":
                cell = (x1 - x0) / t["cols"]; n = 0
                for g in t["groups"]:
                    for _ in range(g["n"]):
                        cx, cy = x0 + (n % t["cols"] + 0.5) * cell, y0 + (n // t["cols"] + 0.5) * cell; r = cell * 0.36; n += 1
                        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill="#DBDDDD" if g["tone"] == "mist" else TONE[g["tone"]])
            elif k == "plot":
                lo = t.get("min", 0); hi = t.get("max") or max(v for s in t["series"] for v in s["values"]) * 1.06
                n = max(len(s["values"]) for s in t["series"]); bars = t["kind"] == "bars"; st = (x1 - x0) / (n if bars else n - 1)
                X = lambda i: x0 + ((i + 0.5) if bars else i) * st
                Y = lambda v: y1 - (v - lo) / (hi - lo) * (y1 - y0)
                d.line([x0, y1, x1, y1], fill="#777", width=2)
                for s in t["series"]:
                    sc = TONE[s.get("tone", "sea")]
                    if bars:
                        for q, v in enumerate(s["values"]):
                            lit = any(a <= q <= z for a, z in t.get("hot", []))
                            d.rectangle([X(q) - st * 0.39, Y(v), X(q) + st * 0.39, y1], fill=TONE[t.get("tone", "brass")] if lit else "#9CCBC7")
                    else:
                        d.line([(X(q), Y(v)) for q, v in enumerate(s["values"])], fill=sc, width=3)
                        if s.get("label"): txt(x1 / S + 0.2, Y(s["values"][-1]) / S, s["label"], font("mono", 26), sc, "lm")
                if t.get("rule"): d.line([x0, Y(t["rule"]["at"]), x1, Y(t["rule"]["at"])], fill="#D0453A", width=1); txt(x1 / S + 0.2, Y(t["rule"]["at"]) / S, t["rule"]["text"], font("mono", 26), TONE[t["rule"].get("tone", "red")], "lm")
                for tk in t.get("ticks", []): txt(X(tk["at"]) / S, y1 / S + 0.27, tk["text"], font("mono", 26), "#5B6B6E")
            elif k == "code":
                d.rounded_rectangle([x0, y0, x1, y1], radius=6, fill="#F3F6F6"); d.multiline_text((x0 + 14, y0 + 30), t["code"], fill="#0F1A1C", font=font("mono", 30), spacing=6)
                if t.get("output"): d.multiline_text((x0 + 14, y1 - 16 * len(t["output"].split("\n")) - 8), t["output"], fill="#0E7C74", font=font("mono", 28))
            elif k == "ui":
                d.rounded_rectangle([x0, y0, x1, y1], radius=8, outline="#889", width=2); y = y0 / S + 0.75
                for r in t["rows"]: txt(x0 / S + 0.3, y, r["text"] + ("   " + r["meta"] if r.get("meta") else ""), font("sans", 30), TONE[r.get("tone", "mist")], "lm"); y += 0.72
            else: d.rounded_rectangle([x0, y0, x1, y1], radius=6, outline="#aab", width=1); txt(t["x"], t["y"], f"{k} {t.get('name', '')} {t.get('label', '')}", font("mono", 26), "#88a")
        d.line([0, 7.5 * S, W, 7.5 * S], fill="#eef")
        img.paste(im, ((W + 10) * (j % 3), (H + 10) * (j // 3)))
    path = os.path.join(folder, f"{e['id']}.png"); img.save(path); return path


def main():
    args = sys.argv[1:]
    folder = args[args.index("--sheet") + 1] if "--sheet" in args else None
    ids = [a for a in args if a != "--sheet" and a != folder]
    for vid in ids:
        e = yaml.safe_load(open(os.path.join(ROOT, "content/explainers", f"{vid}.yaml")))
        n = sum(len(p["say"].split()) for p in e["scenes"])
        found = check(e)
        print(f"{vid}: {len(e['scenes'])} parts, {n} words, about {n * 60 // WPM} s; {len(found)} to look at")
        for f in found: print("  " + f)
        if folder: print("  sheet: " + sheet(e, folder))


main()
