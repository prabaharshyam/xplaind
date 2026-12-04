"""
Xplaind season 1 build: voice-over (Kokoro, cached per line), mix over the pillar beds, and Remotion props.

    python3 marketing/reels/s1/plan.py          # writes s1/plan.json
    python3 marketing/reels/s1/make.py [n ...]   # voices + mixes + props (all reels by default)

Writes $BUILD/xs1/NN/{voice.wav,mix.wav,timing.json}, studio/public/audio/s1-NN.wav and
studio/public/props/s1-NN.json.
"""
import hashlib
import json
import os
import pathlib
import re
import subprocess
import sys

import numpy as np
import soundfile as sf

HERE = pathlib.Path(__file__).parent
REELS = HERE.parent
sys.path.insert(0, str(REELS / "audio"))
import voice as v1  # noqa: E402  (trim, word_times, spoken rules)

TTS_DIR = pathlib.Path(os.environ.get("TTS_DIR", "/home/user/tts"))
BUILD = pathlib.Path(os.environ.get("BUILD", "/home/user/reels-build")) / "xs1"
CACHE = BUILD / "tts-cache"
PUBLIC = REELS / "studio/public"

VOICE, SPEED, SR = "af_heart", 1.02, 24000
LEAD, GAP_AFTER_HOOK, GAP, GAP_CHAPTER, GAP_BEFORE_CTA, TAIL = 0.15, 0.45, 0.3, 0.42, 0.45, 2.0
BED = {"BASICS": "e", "PROMPTS": "f", "CAREER": "g", "BUILD": "h"}
PILLAR = {"BASICS": "AI basics", "PROMPTS": "Prompts & tools", "CAREER": "AI career", "BUILD": "Build with AI"}

SAY = [
    (r"\bAPIs\b", "A P Is"), (r"\bAPI\b", "A P I"), (r"\bLLMs\b", "L L Ms"), (r"\bLLM\b", "L L M"),
    (r"\bRAG\b", "rag"), (r"\bGPUs?\b", "G P U"), (r"\bUPI\b", "U P I"), (r"\bPDFs?\b", "P D F"),
    (r"\bML\b", "M L"), (r"\bCV\b", "C V"), (r"\bATS\b", "A T S"), (r"\bDMs?\b", "D M"),
    (r"\bGPT\b", "G P T"), (r"\bMCP\b", "M C P"), (r"\bn8n\b", "n eight n"), (r"\bSQL\b", "sequel"),
    (r"\bHR\b", "H R"), (r"\bPhD\b", "P H D"), (r"\b3Blue1Brown", "three blue one brown"), (r"\bfast\.ai\b", "fast dot A I"),
    (r"\bREADME\b", "read me"), (r"\bCSV\b", "C S V"), (r"\bIPL\b", "I P L"), (r"\bSMS\b", "S M S"), (r"\bfive PM\b", "five P M"),
    (r"\bGitHub\b", "Git Hub"), (r"\bGenAI\b", "gen A I"), (r"\bAI's\b", "A I's"),
    (r"\bIIT\b", "I I T"), (r"\bB\.?Tech\b", "B tech"), (r"\bLPA\b", "lakhs per year"), (r"\bFAQs\b", "F A Qs"),
]


def spoken(text):
    text = v1.spoken(text)
    for pat, rep in SAY:
        text = re.sub(pat, rep, text)
    return text


def tts(k, line):
    key = hashlib.sha1(f"{VOICE}|{SPEED}|{spoken(line)}".encode()).hexdigest()[:16]
    f = CACHE / f"{key}.wav"
    if f.exists():
        return sf.read(f)[0].astype(np.float32)
    audio, sr = k.create(spoken(line), voice=VOICE, speed=SPEED, lang="en-us")
    assert sr == SR
    audio = v1.trim(np.asarray(audio, dtype=np.float32))
    sf.write(f, audio, SR)
    return audio


def ff(*args):
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *args], check=True)


def mix(out, bed, total):
    """Three separate passes: loudnorm inside a sidechain graph drops its last ~3 s (season 1 bug)."""
    vo, pre, norm = out / "voice-norm.wav", out / "premix.wav", out / "mix-norm.wav"
    ff("-i", str(out / "voice.wav"), "-af", "aresample=48000,highpass=f=70,equalizer=f=3500:t=q:w=1:g=2,loudnorm=I=-16:TP=-2:LRA=7", "-ar", "48000", str(vo))
    fc = (
        "[0:a]asplit=2[v][sc];"
        f"[1:a]atrim=0:{total:.3f},asetpts=PTS-STARTPTS,volume=-16dB,afade=t=in:d=0.3,afade=t=out:st={total - 1.8:.3f}:d=1.8[mu];"
        "[mu][sc]sidechaincompress=threshold=0.04:ratio=5:attack=15:release=350[duck];"
        "[v][duck]amix=inputs=2:duration=longest:normalize=0[out]"
    )
    ff("-i", str(vo), "-i", str(bed), "-filter_complex", fc, "-map", "[out]", "-ar", "48000", "-ac", "2", str(pre))
    ff("-i", str(pre), "-af", "loudnorm=I=-14:TP=-1:LRA=9", "-ar", "48000", "-ac", "2", str(norm))
    ff("-i", str(norm), "-af", f"apad=whole_dur={total:.3f},atrim=end={total:.3f}", "-ar", "48000", "-ac", "2", str(out / "mix.wav"))
    got = sf.info(str(out / "mix.wav")).duration
    assert abs(got - total) < 0.05, f"mix is {got:.2f}s, expected {total:.2f}s"


def build(k, r):
    n = r["n"]
    out = BUILD / f"{n:02d}"
    out.mkdir(parents=True, exist_ok=True)
    lines = [r["hook"]["spoken"]] + [b["vo"] for b in r["beats"]]
    pieces, segs, t = [np.zeros(int(LEAD * SR), np.float32)], [], LEAD
    for i, line in enumerate(lines):
        audio = tts(k, line)
        dur = len(audio) / SR
        segs.append({"i": i, "text": line, "start": round(t, 3), "end": round(t + dur, 3), "words": v1.word_times(line, t, dur)})
        pieces.append(audio)
        t += dur
        if i < len(lines) - 1:
            nxt = r["beats"][i] if i < len(r["beats"]) else {}
            gap = GAP_AFTER_HOOK if i == 0 else GAP_BEFORE_CTA if i == len(lines) - 2 else GAP_CHAPTER if nxt.get("ch") else GAP
            pieces.append(np.zeros(int(gap * SR), np.float32))
            t += gap
    pieces.append(np.zeros(int(TAIL * SR), np.float32))
    total = round(t + TAIL, 3)
    sf.write(out / "voice.wav", np.concatenate(pieces), SR)
    mix(out, BUILD / "music" / f"bed-{BED[r['pillar']]}.wav", total)
    subprocess.run(["cp", str(out / "mix.wav"), str(PUBLIC / "audio" / f"s1-{n:02d}.wav")], check=True)

    scenes = []
    for i, s in enumerate(segs):
        start = 0.0 if i == 0 else round(s["start"] - 0.12, 3)
        end = total if i == len(segs) - 1 else round(segs[i + 1]["start"] - 0.12, 3)
        if i == 0:
            scenes.append({"kind": "hook", "start": start, "end": end, "text": r["hook"]["onscreen"], "words": s["words"]})
        else:
            b = r["beats"][i - 1]
            scenes.append({"kind": "beat", "start": start, "end": end, "text": b["on"], "viz": b["viz"], "ch": b.get("ch"), "words": s["words"]})
    props = {
        "season": 1, "day": n, "date": r["date"], "title": r["title"], "pillar": PILLAR[r["pillar"]], "pillarKey": r["pillar"],
        "hook": r["hook"]["onscreen"], "promise": r["hook"]["promise"], "chapters": r["chapters"],
        "duration": total, "audio": f"audio/s1-{n:02d}.wav", "scenes": scenes, "sources": r["sources"],
    }
    (PUBLIC / "props" / f"s1-{n:02d}.json").write_text(json.dumps(props, ensure_ascii=False, indent=1))
    (out / "timing.json").write_text(json.dumps({"n": n, "duration": total, "segments": segs}, indent=1))
    return total


def main(ns):
    from kokoro_onnx import Kokoro

    CACHE.mkdir(parents=True, exist_ok=True)
    (PUBLIC / "audio").mkdir(parents=True, exist_ok=True)
    plan = json.loads((HERE / "plan.json").read_text())
    k = Kokoro(str(TTS_DIR / "kokoro-v1.0.onnx"), str(TTS_DIR / "voices-v1.0.bin"))
    for r in plan["reels"]:
        if ns and r["n"] not in ns:
            continue
        total = build(k, r)
        flag = "" if 50 <= total <= 61 else "  <-- outside 50-61s"
        print(f"s1 {r['n']:>2}: {total:5.1f}s  {r['title']}{flag}", flush=True)


if __name__ == "__main__":
    main([int(a) for a in sys.argv[1:]])
