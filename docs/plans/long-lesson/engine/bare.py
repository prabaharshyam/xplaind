"""Moments with almost nothing drawn, straight from the drawings, so an empty line start is found before a film is made.
FILM_LESSON=<lesson folder> python bare.py <part 0..2>   (three parts run side by side take about 20 seconds)"""
import sys, runpy
part = int(sys.argv.pop(1)); sys.argv = ["film.py", "none"]
m = runpy.run_path(__file__.replace("bare.py", "film.py"), run_name="film"); step = .34; n = int(m["TL"].order[-1].t1 / step)
for i in range(n * part // 3, n * (part + 1) // 3):
    y = m["image"](i * step).makeImageSnapshot().toarray()[156:984:6, ::6, :3].mean(2)
    if (y < 225).mean() < .004: print(round(i * step, 2), flush=True)
