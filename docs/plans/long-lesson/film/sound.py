"""The sound track: the recorded clips in their places, with a few quiet paper and coin sounds. python sound.py out.wav"""
import subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
import timeline as TL
from timeline import T, S, E, clips, order, TOTAL
SR = 48000; r = np.random.default_rng(1); mix = np.zeros(int((TOTAL + 1) * SR)); fx = np.zeros_like(mix)
def put(buf, x, t):
    i = int(t * SR); buf[i:i + len(x)] += x[: len(buf) - i]
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(t / a, 1) * np.exp(-t / d)
def noise(d, lo, hi, a, dec): n = int(d * SR); return sosfilt(butter(2, [lo, hi], "bandpass", fs=SR, output="sos"), r.standard_normal(n)) * env(n, a, dec)
def tone(fs, d, dec, a=0.002): n = int(d * SR); t = np.arange(n) / SR; return sum(k * np.sin(2 * np.pi * f * t) for f, k in fs) * env(n, a, dec)
page = noise(0.5, 900, 5200, 0.09, 0.12) * 0.10
coin = tone([(2350, 1), (3540, .5), (5210, .25)], 0.5, 0.09) * 0.030
bell = tone([(784, 1), (1568, .3)], 1.2, 0.30, 0.006) * 0.045
tap = noise(0.12, 250, 1600, 0.002, 0.02) * 0.09
for c in order:
    if c.real:
        x, sr = sf.read(c.audio, dtype="float64"); x = x if x.ndim == 1 else x[:, 0]; put(mix, resample_poly(x, SR, sr), c.t0)
    if c.gap >= 2: put(fx, bell, c.t1 - 0.05)
for i, c in enumerate(order[1:], 1):
    if c.id[0] != order[i - 1].id[0]: put(fx, page, c.t0 - 0.45)
for t in (T("e05", "two coins"), T("e05", "take has"), T("e05", "four coins"), T("e05", "and phone"), T("e05", "and phone") + .45, T("e05", "eight coins") - .1): put(fx, coin, t)
for cid, p in (("d03", "together"), ("d04", "that's zero"), ("d06", "take gets"), ("d06", "charge gets"), ("e10", "sixty four"), ("e10", "twenty four"), ("e10", "nine"), ("e10", "and won't"), ("f05", "eight point five"), ("f05", "two point one"), ("a05", "the phone"), ("a05", "the card")): put(fx, tap, T(cid, p))
sf.write("/tmp/work/voice.wav", mix, SR); peak = np.abs(mix).max() or 1
# the voice to a steady -16 LUFS first, then the quiet sounds on top
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "/tmp/work/voice.wav", "-af", "highpass=f=70,loudnorm=I=-16:TP=-1.5:LRA=9", "-ar", str(SR), "/tmp/work/voice-n.wav"], check=True)
v, _ = sf.read("/tmp/work/voice-n.wav"); n = min(len(v), len(fx)); sf.write(sys.argv[1], np.clip(v[:n] + fx[:n], -1, 1), SR, subtype="PCM_16")
