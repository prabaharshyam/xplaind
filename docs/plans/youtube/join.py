"""Joins the pieces around a lesson. plan: where the Subscribe card goes and where the lesson ends. join: one MP4, one sound track, one captions file."""
import json, os, re, subprocess, sys
import numpy as np
cmd, F, V, D = sys.argv[1:5]; FPS = 60; SR = 48000; W, H = 1920, 1080
run = lambda *a: subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *map(str, a)], check=True)
sec = lambda s: sum(float(x) * 60 ** i for i, x in enumerate(reversed(s.split(":"))))
def caps(p): return [(sec(a), sec(b), c.strip()) for a, b, c in re.findall(r"([\d:.]+) --> ([\d:.]+)[^\n]*\n((?:[^\n]+\n?)+)", open(p, encoding="utf8").read())]
probe = lambda p, e: subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", *e, "-of", "csv=p=0", p], capture_output=True, text=True).stdout.replace(",", "").split()
length = lambda p: int(probe(p, ["-count_packets", "-show_entries", "stream=nb_read_packets"])[0])
def grey(t): return np.frombuffer(subprocess.run(["ffmpeg", "-loglevel", "error", "-ss", f"{t:.3f}", "-i", F, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout, np.uint8).reshape(H, W)
C = caps(V)
if cmd == "plan":
    n = length(F); mid = n / FPS / 2
    # the card comes in with the new part of the lesson that starts nearest to the middle, and never in a pause left for thinking
    if len(sys.argv) > 5: at = float(sys.argv[5])
    else:
        L = [l.split(" | ", 1) for l in open(os.path.join(os.environ["YT_ENGINE"], "../lessons", os.environ["YT_LESSON"], "script.txt"), encoding="utf8") if " | " in l]; cl = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
        new = [cl(b[1])[:16] for a, b in zip(L, L[1:]) if a[0][0] != b[0][0]]; g = [a[1] for a, b, c in zip(C, C[1:], C[2:] + C[-1:]) if any(cl(b[2] + c[2]).startswith(s) for s in new) and not a[2].endswith(("?", "..."))]; at = min(g, key=lambda v: abs(v - mid)) + .1
    open(f"{D}/at.txt", "w").write(f"{at:.3f}"); end = None
    for f in range(int(C[-1][1] * FPS), n):          # the lesson's own end card starts after a moment of empty paper: cut there, the outro takes over
        z = grey(f / FPS)[130:1000]
        if (z < 215).sum() < 40: end = f + 2; break
    assert end and end < n, "no empty moment found before the end card"
    z = grey(end / FPS)[130:1000].astype(float); x = z.mean(0); y = z.mean(1); gx = min(range(48), key=lambda k: x[k::48].mean()); gy = min(range(48), key=lambda k: y[k::48].mean())
    gy = (gy + 130) % 48; json.dump({"end": end}, open(f"{D}/plan.json", "w")); open(f"{D}/grid.txt", "w").write(f"{-gx % 48},{(12 - gy) % 48}"); print("subscribe at", round(at, 2), "lesson ends at", round(end / FPS, 2), "of", round(n / FPS, 2), "grid", gx, gy)
else:
    out = sys.argv[5]; end = json.load(open(f"{D}/plan.json"))["end"]; m = json.load(open(f"{D}/middle.json")); a, b = round(m["from"] * FPS), round(m["to"] * FPS)
    keys = [round(float(v) * FPS) for v in probe(F, ["-skip_frame", "nokey", "-show_entries", "frame=pts_time"])]; k = max(v for v in keys if v <= end)
    cut = lambda s, e, p: run("-ss", f"{s / FPS + (.004 if s else 0):.4f}", "-i", F, "-frames:v", e - s, "-an", "-c:v", "copy", "-avoid_negative_ts", "make_zero", p)
    cut(0, a, f"{D}/l1.mp4"); cut(b, k, f"{D}/l2.mp4")
    enc = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-tune", "animation", "-g", 240, "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-threads", 1]
    parts = [f"{D}/l1.mp4", f"{D}/middle.mp4", f"{D}/l2.mp4"]
    if end > k: run("-ss", f"{k / FPS - .004:.4f}", "-i", F, "-frames:v", end - k, "-an", *enc, f"{D}/l3.mp4"); parts.append(f"{D}/l3.mp4")
    for p, n in zip(parts, (a, b - a, k - b, end - k)): assert length(p) == n, (p, length(p), n)
    fr = [f"{D}/front-{i}.mp4" for i in range(4)]; bk = [f"{D}/back-{i}.mp4" for i in range(4)]; nf = sum(map(length, fr)); nb = sum(map(length, bk)); open(f"{D}/list.txt", "w").write("".join(f"file '{p}'\n" for p in fr + parts + bk))
    import soundfile as sf
    run("-i", F, "-vn", "-ac", 1, "-ar", SR, f"{D}/lesson.wav"); les = sf.read(f"{D}/lesson.wav")[0]; s = lambda f: round(f * SR / FPS); fit = lambda x, n: np.pad(x[:n], (0, max(0, n - len(x))))
    les = fit(les, s(end)); q = int(.06 * SR); les[-q:] *= np.linspace(1, 0, q); t = float(open(f"{D}/at.txt").read()) + 2.3; c = __import__("clicksound").clicks(); i = int(t * SR); les[i:i + len(c)] += c * .8          # the press on the button
    x = np.concatenate([fit(sf.read(f"{D}/front.wav")[0], s(nf)), les, fit(sf.read(f"{D}/back.wav")[0], s(nb))]); sf.write(f"{D}/all.wav", np.clip(x, -1, 1), SR, subtype="PCM_16")
    run("-f", "concat", "-safe", 0, "-i", f"{D}/list.txt", "-i", f"{D}/all.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", f"{D}/done.mp4"); subprocess.run(["mv", f"{D}/done.mp4", out], check=True)
    f = lambda t: "%02d:%02d:%06.3f" % (t // 3600, t % 3600 // 60, t % 60); rows = []
    for v, o, lim in ((caps(f"{D}/front.vtt"), 0, nf / FPS), (C, nf / FPS, end / FPS), (caps(f"{D}/back.vtt"), (nf + end) / FPS, nb / FPS)): rows += [(p + o, min(e, lim) + o, w) for p, e, w in v if p < lim]
    open(out[:-4] + ".vtt", "w", encoding="utf8").write("WEBVTT\n\n" + "\n".join(f"{f(p)} --> {f(e)}\n{w}\n" for p, e, w in rows)); g = lambda t: "%02d:%02d:%06.3f" % (t // 3600, t % 3600 // 60, t % 60)
    open(out[:-4] + ".srt", "w", encoding="utf8").write("\n".join(f"{i}\n{f(p).replace('.', ',')} --> {f(e).replace('.', ',')}\n{w}\n" for i, (p, e, w) in enumerate(rows, 1)))
    print(out, length(out) / FPS, "s: front", nf / FPS, "lesson", end / FPS, "outro", nb / FPS)
