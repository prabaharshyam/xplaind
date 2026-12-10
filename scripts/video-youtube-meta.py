#!/usr/bin/env python3
"""VID-1: the upload sheet for the YouTube cuts. For each id with video/public/youtube/<id>.json (written per lesson),
builds the full description (intro, what you'll learn, chapters from the real part timings, links, hashtags) and writes
video/out/youtube/upload.csv plus one <id>.txt per video, ready to paste into YouTube Studio.
Usage: python3 scripts/video-youtube-meta.py"""
import csv, glob, json, math, os

ROOT = os.path.join(os.path.dirname(__file__), "..")
FPS, INTRO, GAP = 30, 90, float(open(os.path.join(ROOT, "video/src/data.ts")).read().split("GAP = ")[1].split(";")[0])
OUT = os.path.join(ROOT, "video/out/youtube")

def stamp(frames):
    s = int(frames // FPS)
    return f"{s // 60}:{s % 60:02d}"

rows = []
for meta_path in sorted(glob.glob(os.path.join(ROOT, "video/public/youtube/*.json"))):
    vid = os.path.basename(meta_path)[:-5]
    m = json.load(open(meta_path))
    if "title" not in m:
        continue
    d = json.load(open(os.path.join(ROOT, "video/public/explainers", f"{vid}.json")))
    f, chapters = INTRO, []
    for i, s in enumerate(d["scenes"]):
        chapters.append(f"{stamp(0 if i == 0 else f)} {s.get('chapter') or 'Part ' + str(i + 1)}")
        f += math.ceil((s["seconds"] + GAP) * FPS)
    chapters.append(f"{stamp(f)} Start learning free")
    desc = "\n".join([
        m["intro"], "",
        "What you'll learn:", *[f"• {x}" for x in m["learn"]], "",
        "Chapters:", *chapters, "",
        f"Full lesson, quiz and hands-on practice (free): https://xplaind.in/stop/{vid}",
        "Your step-by-step way into AI, from any job: https://xplaind.in", "",
        " ".join(m["hashtags"]),
    ])
    open(os.path.join(OUT, f"{vid}.txt"), "w").write(f"TITLE\n{m['title']}\n\nDESCRIPTION\n{desc}\n\nTAGS\n{', '.join(m['tags'])}\n")
    rows.append({"id": vid, "file": f"{vid}.mp4", "thumbnail": f"{vid}.jpg", "title": m["title"], "description": desc, "tags": ", ".join(m["tags"])})
with open(os.path.join(OUT, "upload.csv"), "w", newline="") as fh:
    w = csv.DictWriter(fh, fieldnames=["id", "file", "thumbnail", "title", "description", "tags"])
    w.writeheader(); w.writerows(rows)
print(f"{len(rows)} videos")
