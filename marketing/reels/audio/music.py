"""
Original music beds for Xplaind reels, synthesised in code (no samples, no licensing).
Minimal, modern electronic: warm pad chords, sub bass, soft kick, closed hats, a pluck motif.

    python3 marketing/reels/audio/music.py out_dir
Writes bed-a.wav … bed-d.wav (stereo, 48 kHz, ~64 s each).
"""
import sys
import pathlib
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
import soundfile as sf

SR = 48000
rng = np.random.default_rng(7)


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def adsr(n, a=0.01, d=0.1, s=0.7, r=0.2):
    a, d, r = int(a * SR), int(d * SR), int(r * SR)
    s_len = max(n - a - d - r, 0)
    env = np.concatenate([np.linspace(0, 1, a, False), np.linspace(1, s, d, False), np.full(s_len, s), np.linspace(s, 0, r)])
    return env[:n] if len(env) >= n else np.pad(env, (0, n - len(env)))


def lp(x, f, order=2):
    return sosfilt(butter(order, f, "low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x)


def saw(f, n, detune=0.0):
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(1, 18):  # band-limited-ish saw
        if f * k > 9000:
            break
        out += np.sin(2 * np.pi * f * (1 + detune) * k * t + rng.uniform(0, 6.28)) / k
    return out


def pad_chord(notes, n):
    x = np.zeros(n)
    for m in notes:
        for det in (-0.004, 0.0, 0.004):
            x += saw(midi(m), n, det)
    x = lp(x, 1400, 4) * adsr(n, 0.6, 0.4, 0.8, 0.8)
    return x / max(1e-9, np.max(np.abs(x)))


def kick(n):
    t = np.arange(n) / SR
    f = 50 + 90 * np.exp(-t * 35)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 9)


def hat(n):
    x = hp(rng.standard_normal(n), 7000, 4)
    return x * np.exp(-np.arange(n) / SR * 60)


def pluck(f, n):
    t = np.arange(n) / SR
    x = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 7)
    return lp(x, 3500)


def reverb(x, secs=2.2, mix=0.25):
    n = int(secs * SR)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 3.2)
    ir = lp(ir, 5000)
    wet = fftconvolve(x, ir)[: len(x)]
    wet /= max(1e-9, np.max(np.abs(wet)))
    return x * (1 - mix) + wet * mix * np.max(np.abs(x))


def place(buf, sig, start):
    # Short fades on every event so nothing starts or stops on a discontinuity (audible clicks).
    sig = sig.copy()
    fi, fo = min(len(sig) // 4, int(0.003 * SR)), min(len(sig) // 4, int(0.03 * SR))
    sig[:fi] *= np.linspace(0, 1, fi)
    sig[len(sig) - fo:] *= np.linspace(1, 0, fo)
    end = min(len(buf), start + len(sig))
    if end > start:
        buf[start:end] += sig[: end - start]


def bed(bpm, root, prog, motif, seconds=64, swing=0.0):
    beat = 60 / bpm
    bar = 4 * beat
    n = int(seconds * SR)
    pads, bass, drums, lead = (np.zeros(n) for _ in range(4))
    bars = int(seconds / bar) + 1
    for b in range(bars):
        chord = prog[b % len(prog)]
        s = int(b * bar * SR)
        place(pads, pad_chord([root + c for c in chord], int(bar * SR) + int(0.8 * SR)), s)
        # sub bass: root on 1 and the "and" of 2
        for off, dur in ((0, 1.5), (1.5, 0.5), (2, 1.5), (3.5, 0.5)):
            nn = int(dur * beat * SR)
            note = root - 24 + chord[0]
            sig = np.sin(2 * np.pi * midi(note) * np.arange(nn) / SR) * adsr(nn, 0.005, 0.05, 0.8, 0.05)
            place(bass, sig, s + int(off * beat * SR))
        if b >= 1:  # drums enter after the first bar
            for q in range(4):
                if q in (0, 2):
                    place(drums, kick(int(0.4 * SR)) * 0.9, s + int(q * beat * SR))
            for e in range(8):
                if e % 2 == 1:
                    t = (e * 0.5 + (swing if e % 2 else 0)) * beat
                    place(drums, lp(hat(int(0.08 * SR)), 12000) * 0.11, s + int(t * SR))
        if b >= 2:  # pluck motif from bar 3
            for i, (step, deg) in enumerate(motif):
                f = midi(root + 12 + chord[deg % len(chord)])
                place(lead, pluck(f, int(0.5 * SR)) * 0.35, s + int(step * beat * SR))
    mix = 0.30 * reverb(pads, 3.0, 0.35) + 0.42 * lp(bass, 180) + 0.55 * drums + 0.30 * reverb(lead, 1.6, 0.3)
    # gentle glue: soft clip + normalise to -1 dBFS
    mix = np.tanh(mix * 1.4) / np.tanh(1.4)
    fade = int(1.5 * SR)
    mix[:fade] *= np.linspace(0, 1, fade)
    mix /= np.max(np.abs(mix)) / 0.89
    # stereo: pads and lead slightly wider via short delay on the right channel
    right = np.concatenate([np.zeros(int(0.012 * SR)), mix])[: len(mix)]
    return np.stack([mix, 0.85 * right + 0.15 * mix], axis=1)


BEDS = {
    # name: (bpm, root midi, progression as chord tones above root, motif [(beat, chord degree)])
    "a": (104, 57, [[0, 3, 7, 10], [-4, 0, 3, 7], [-9, -5, 0, 3], [-2, 2, 5, 9]], [(0, 2), (0.75, 3), (1.5, 1), (2.5, 2), (3, 0)]),
    "b": (96, 50, [[0, 3, 7, 10], [5, 8, 12, 15], [3, 7, 10, 14], [-2, 2, 5, 9]], [(0, 0), (1, 2), (1.5, 3), (3, 1)]),
    "c": (110, 52, [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [2, 5, 9, 12]], [(0, 3), (0.5, 2), (1, 1), (2, 2), (2.5, 3), (3.5, 0)]),
    "d": (100, 55, [[0, 3, 7, 10], [-2, 2, 5, 9], [-4, 0, 3, 7], [-5, -2, 2, 5]], [(0, 1), (1.5, 2), (2, 3), (3, 2)]),
}

if __name__ == "__main__":
    out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".")
    out.mkdir(parents=True, exist_ok=True)
    for name, (bpm, root, prog, motif) in BEDS.items():
        sf.write(out / f"bed-{name}.wav", bed(bpm, root, prog, motif), SR)
        print("bed", name, bpm, "bpm")
