"""VID-1: the free narrator, for when the OpenAI credit has run out (owner, 24 Dec 2026: "use 'the best' option in
any free version and note it"). Speech: Kokoro-82M (Apache-2.0, hexgrad/Kokoro-82M), voice af_heart. Word timings:
faster-whisper (MIT) with Whisper small.en (MIT). Runs on the session's own CPU; called by scripts/video-voice.ts
when VOICE_ENGINE=kokoro.
    python scripts/video-voice-free.py speak <out.wav> <text-file>
    python scripts/video-voice-free.py hear <in.wav>          (prints word timings as JSON)"""
import json, sys

VOICE = "af_heart"


def speak(out, text_file):
    import numpy as np, soundfile as sf
    from kokoro import KPipeline
    text = open(text_file, encoding="utf8").read()
    pipe = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
    parts = [audio for _, _, audio in pipe(text, voice=VOICE, speed=1.0, split_pattern=r"\n+")]
    gap = np.zeros(int(24000 * 0.25), dtype=np.float32)
    audio = np.concatenate([np.concatenate([p.numpy() if hasattr(p, "numpy") else p, gap]) for p in parts])
    sf.write(out, audio, 24000, subtype="PCM_16")


def hear(wav):
    from faster_whisper import WhisperModel
    model = WhisperModel("small.en", device="cpu", compute_type="int8")
    import subprocess, numpy as np
    # Decode with ffmpeg (16 kHz mono float), not faster-whisper's own decoder, which breaks on some PyAV versions.
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", wav, "-f", "f32le", "-ac", "1", "-ar", "16000", "-"], capture_output=True, check=True).stdout
    segments, _ = model.transcribe(np.frombuffer(raw, dtype=np.float32), word_timestamps=True, language="en", beam_size=5)
    words = [{"word": w.word.strip(), "start": round(w.start, 2), "end": round(w.end, 2)} for s in segments for w in s.words]
    print(json.dumps(words))


if __name__ == "__main__":
    {"speak": lambda: speak(sys.argv[2], sys.argv[3]), "hear": lambda: hear(sys.argv[2])}[sys.argv[1]]()
