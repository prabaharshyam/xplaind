"""
Xplaind season 1 music beds: 72 s, one per pillar, built to carry 50-60 s reels.
Synth engine in audio/music.py (adapted from the Zaiphr Labs season 2 beds), plus 16th-note hats after bar 8 and a soft noise riser every
8 bars to lift the energy at chapter changes. Original, synthesised, no licensing.

    python3 marketing/reels/s1/music.py /home/user/reels-build/xs1/music
"""
import pathlib
import sys

import numpy as np
import soundfile as sf

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "audio"))
import music as m  # noqa: E402

SR = m.SR


def riser(n):
    noise = np.random.default_rng(7).standard_normal(n)
    env = np.linspace(0, 1, n) ** 2.5
    return m.hp(m.lp(noise, 6000), 800) * env * 0.08


def bed2(bpm, root, prog, motif, seconds=72):
    base = m.bed(bpm, root, prog, motif, seconds=seconds)
    beat = 60 / bpm
    bar = 4 * beat
    n = base.shape[0]
    extra = np.zeros(n)
    bars = int(seconds / bar) + 1
    for b in range(8, bars):
        s = int(b * bar * SR)
        for e in range(16):
            if e % 4 != 0:
                m.place(extra, m.lp(m.hat(int(0.05 * SR)), 11000) * (0.05 if e % 2 else 0.035), s + int(e * 0.25 * beat * SR))
        if b % 8 == 7:
            m.place(extra, riser(int(bar * SR)), s)
    extra = np.tanh(extra * 1.2)
    out = base + np.stack([extra, extra], axis=1) * 0.6
    out /= np.max(np.abs(out)) / 0.89
    return out


BEDS = {
    # one bed per pillar: e BASICS, f PROMPTS, g CAREER, h BUILD
    "e": (116, 57, [[0, 3, 7, 10], [-4, 0, 3, 7], [-9, -5, 0, 3], [-2, 2, 5, 9]], [(0, 2), (0.5, 3), (1, 1), (1.75, 2), (2.5, 0), (3, 3)]),
    "f": (120, 52, [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [2, 5, 9, 12]], [(0, 3), (0.5, 2), (1, 1), (2, 2), (2.5, 3), (3.5, 0)]),
    "g": (112, 55, [[0, 3, 7, 10], [-2, 2, 5, 9], [-4, 0, 3, 7], [-5, -2, 2, 5]], [(0, 1), (0.75, 2), (1.5, 3), (2, 2), (3, 0)]),
    "h": (108, 50, [[0, 3, 7, 10], [5, 8, 12, 15], [3, 7, 10, 14], [-2, 2, 5, 9]], [(0, 0), (0.5, 2), (1.5, 3), (2.5, 1), (3, 2)]),
}

if __name__ == "__main__":
    out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".")
    out.mkdir(parents=True, exist_ok=True)
    for name, (bpm, root, prog, motif) in BEDS.items():
        sf.write(out / f"bed-{name}.wav", bed2(bpm, root, prog, motif), SR)
        print("bed", name, bpm, "bpm")
