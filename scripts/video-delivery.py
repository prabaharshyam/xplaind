"""VID-1: build the owner's video delivery page from finished renders.

For every video/out/<id>-platform.mp4: a smaller copy for the page (under the 32 MB per-file limit of the page host)
in video/out/delivery/videos/<id>.mp4, and video/out/delivery/videos.json listing them in course order: the order a
learner meets the lessons walking the role paths (content/goals, by rank, stage by stage), first appearance wins.
    python3 scripts/video-delivery.py
Then publish video/out/delivery (index.html, videos.json, videos/*.mp4) as the delivery page."""
import glob, json, os, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "video/out/delivery")


def course_order():
    import yaml
    goals = [yaml.safe_load(open(f)) for f in glob.glob(os.path.join(ROOT, "content/goals/*.yaml"))]
    order = []
    for g in sorted(goals, key=lambda g: g.get("rank", 99)):
        for st in g.get("stages", []):
            for lesson in st.get("lessons", []):
                if lesson not in order:
                    order.append(lesson)
    return order


def main():
    os.makedirs(os.path.join(OUT, "videos"), exist_ok=True)
    order = course_order()
    items = []
    for src in glob.glob(os.path.join(ROOT, "video/out/*-platform.mp4")):
        vid = os.path.basename(src)[: -len("-platform.mp4")]
        dst = os.path.join(OUT, "videos", f"{vid}.mp4")
        if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", src, "-c:v", "libx264", "-crf", "26", "-preset", "medium",
                            "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", dst], check=True)
        meta = json.load(open(os.path.join(ROOT, "video/public/explainers", f"{vid}.json")))
        secs = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dst],
                                    capture_output=True, text=True).stdout or 0)
        items.append({"id": vid, "title": meta.get("lesson", vid), "level": meta.get("level", ""), "seconds": round(secs),
                      "mb": round(os.path.getsize(dst) / 1e6, 1), "file": f"videos/{vid}.mp4",
                      "rank": order.index(vid) if vid in order else 10_000})
    items.sort(key=lambda x: (x["rank"], x["title"]))
    for n, it in enumerate(items, 1):
        it["n"] = n
        del it["rank"]
    json.dump({"updated": subprocess.run(["date", "+%-d %b %Y, %H:%M"], capture_output=True, text=True, env={**os.environ, "TZ": "Asia/Kolkata"}).stdout.strip(),
               "videos": items}, open(os.path.join(OUT, "videos.json"), "w"), indent=1)
    import shutil
    shutil.copyfile(os.path.join(ROOT, "video/delivery-page.html"), os.path.join(OUT, "index.html"))
    for it in items:
        print(f'{it["n"]:>3}. {it["title"]} ({it["mb"]} MB)')


main()
