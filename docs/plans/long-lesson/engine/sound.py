"""The sound track: the recorded clips in their places, the voice evened out to -16 LUFS, with a few very quiet paper, tap and bell sounds. FILM_LESSON=<folder> python sound.py out.wav"""
import math, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
import film, kit, timeline as TL
SR = 48000; r = np.random.default_rng(1); mix = np.zeros(int((TL.TOTAL + 1) * SR)); fx = np.zeros_like(mix)
def put(buf, x, t, g=1.0):
    i = int(max(t, 0) * SR); x = x[: max(0, len(buf) - i)]; buf[i:i + len(x)] += x * g
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(t / a, 1) * np.exp(-t / d)
def noise(d, lo, hi, a, dec): n = int(d * SR); return sosfilt(butter(2, [lo, hi], "bandpass", fs=SR, output="sos"), r.standard_normal(n)) * env(n, a, dec)
def tone(fs, d, dec, a=.002): n = int(d * SR); t = np.arange(n) / SR; return sum(k * np.sin(2 * np.pi * f * t) for f, k in fs) * env(n, a, dec)
def whoosh(d=.9):          # the camera moving across the page: soft air that rises and falls
    n = int(d * SR); w = r.standard_normal(n); u = np.arange(n) / n; e = np.sin(np.pi * u) ** 2.2; return (sosfilt(butter(2, [250, 1400], "bandpass", fs=SR, output="sos"), w) * (1 - u) + sosfilt(butter(2, [500, 2600], "bandpass", fs=SR, output="sos"), w) * u) * e * .055
bell = tone([(784, 1), (1568, .3)], 1.2, .30, .006) * .045; bell2 = tone([(988, 1), (1976, .25)], 1.4, .34, .006) * .045
for c in TL.order:
    if not c.real: continue
    x, sr = sf.read(c.audio, dtype="float64"); x = x if x.ndim == 1 else x[:, 0]; put(mix, resample_poly(x, SR, sr), c.t0)
    if c.gap >= 2: put(fx, bell, c.end + .15); put(fx, bell2, c.t1 - .05)          # the pause to think opens and closes with a bell
for i, s in enumerate(film.SC[1:], 1): put(fx, whoosh(), film.START[i] + .05)
put(fx, tone([(392, 1), (587, .6), (784, .5)], 2.2, .6, .02) * .05, TL.TITLE_AT + .2); put(fx, tone([(392, 1), (587, .6), (784, .5), (988, .3)], 2.8, .8, .02) * .05, TL.END + .1)
d = tempfile.mkdtemp(); sf.write(f"{d}/v.wav", mix, SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{d}/v.wav", "-af", "highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=9", "-ar", str(SR), f"{d}/n.wav"], check=True)
v, _ = sf.read(f"{d}/n.wav"); n = min(len(v), len(fx)); sf.write(sys.argv[1], np.clip(v[:n] + fx[:n], -1, 1), SR, subtype="PCM_16")
