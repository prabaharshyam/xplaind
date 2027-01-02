"""Draws the lesson itself again at any size (YT_SCALE=2 is 4K), with the Subscribe card on top, so nothing is stretched or encoded twice. Needs the lesson's own recordings.
FILM_LESSON=<engine lesson folder> FILM_VOICE=<its recordings> python lesson.py piece <i> <n> <work folder> | grid <work folder> | frame <number> <out.png> <work folder>"""
import json, os, subprocess, sys
ENGINE = os.environ["YT_ENGINE"]; sys.path.insert(0, ENGINE); S = int(os.environ.get("YT_SCALE", 1))
import numpy as np, skia
import film
from film import FPS, G, H, W
_Z = _B = None
def paper(cx, cy):          # the notebook page, drawn once at the finished size and copied into the picture in whole pixels (drawing it as a picture took half the time of a frame)
    global _B
    if _B is None:
        s = skia.Surface((W + 96) * S, (H + 96) * S); c = s.getCanvas(); c.scale(S, S); c.clear(film.col(film.PAPER))
        for x in range(0, W + 96, 48): c.drawRect(film.rect(x, 0, 1, H + 96), film.fill(film.DEEP, .055))
        for y in range(12, H + 96, 48): c.drawRect(film.rect(0, y, W + 96, 1), film.fill(film.DEEP, .055))
        _B = s.toarray(colorType=skia.kRGBA_8888_ColorType)
    x, y = 48 * S - (-round(cx * S) % (48 * S)), 48 * S - (-round(cy * S) % (48 * S)); _Z[:] = _B[y:y + H * S, x:x + W * S]
film.paper = paper
def drawn(d):
    at = float(open(f"{d}/at.txt").read()); global _Z; z = _Z = np.zeros((H * S, W * S, 4), np.uint8); s = skia.Surface.MakeRasterDirect(skia.ImageInfo.Make(W * S, H * S, skia.kRGBA_8888_ColorType, skia.kPremul_AlphaType), z, W * S * 4); c = s.getCanvas()
    def one(f):
        c.resetMatrix(); c.scale(S, S); film.frame(c, f / FPS); k = round(f - at * FPS); p = f"{d}/sub-{k:03d}.png"
        if 0 <= k and os.path.exists(p): c.resetMatrix(); c.drawImage(skia.Image.open(p), 0, 0)
        return z
    return one
if __name__ == "__main__":
    cmd, A = sys.argv[1], sys.argv[2:]
    if cmd == "frame": skia.Image.fromarray(drawn(A[2])(int(A[0])), skia.kRGBA_8888_ColorType).save(A[1])
    elif cmd == "grid":                     # where the page's lines stand when the lesson ends, for the outro to go on from
        n = json.load(open(f"{A[0]}/plan.json")).get("film"); m = film.TL.TOTAL * FPS; assert n is None or abs(n - m) < 3, f"these recordings give a film of {m:.0f} frames, the 1080p film has {n}: they are not the ones it was made from"
        x, y = film.POS[-1]; open(f"{A[0]}/grid.txt", "w").write(f"{x * .55 % 48},{y * .55 % 48}")
    elif cmd == "piece":
        i, n, d = int(A[0]), int(A[1]), A[2]; end = json.load(open(f"{d}/plan.json"))["end"]; a, b = end * i // n, end * (i + 1) // n; one = drawn(d)
        p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W * S}x{H * S}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-x264-params", "me=dia:subme=1", "-crf", "19", "-tune", "animation", "-g", str(FPS * 4), "-pix_fmt", "yuv420p",
            "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-threads", "1", f"{d}/lesson-{i:02d}.part.mp4"], stdin=subprocess.PIPE)
        for f in range(a, b): p.stdin.write(one(f).data)
        p.stdin.close(); assert p.wait() == 0; os.replace(f"{d}/lesson-{i:02d}.part.mp4", f"{d}/lesson-{i:02d}.mp4")
