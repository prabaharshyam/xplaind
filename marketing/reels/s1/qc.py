"""
Checks a rendered reel: duration matches the voice-over, loudness near -14 LUFS, size under 20 MiB,
and no stage flicker (frames where the stage drops out between two lit neighbours; seen with
--concurrency above 1 on a 4-core machine).

    python3 marketing/reels/s1/qc.py reel.mp4 props.json        # prints one line, exits 1 on failure
"""
import json
import re
import subprocess
import sys

import numpy as np


def dropouts(f):
    raw = subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", f, "-vf", "crop=840:500:120:690,scale=84:50,format=gray",
                          "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    m = np.frombuffer(raw, np.uint8).reshape(-1, 84 * 50).astype(int).mean(1)
    # A dropped frame dips between two near-equal neighbours; a beat cross-fade dips between unequal ones.
    return sum(1 for i in range(1, len(m) - 1) if m[i] < min(m[i - 1], m[i + 1]) - 4 and abs(m[i - 1] - m[i + 1]) < 4)


def lufs(f):
    err = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", err)[-1])


def duration(f):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True).stdout
    return float(out)


def main(video, props):
    want = json.load(open(props))["duration"]
    got, loud, size, drops = duration(video), lufs(video), subprocess.os.path.getsize(video) / 2**20, dropouts(video)
    ok = abs(got - want) < 0.2 and abs(loud + 14) < 1.0 and size < 20 and drops == 0
    print(f"{video}: {got:.1f}s (voice {want:.1f}s), {loud:.1f} LUFS, {size:.1f} MiB, {drops} flicker frames, {'OK' if ok else 'FAIL'}")
    return ok


if __name__ == "__main__":
    sys.exit(0 if main(sys.argv[1], sys.argv[2]) else 1)
