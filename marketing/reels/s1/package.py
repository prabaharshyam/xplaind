"""
Packages Xplaind season 1 into one folder per reel plus posts.json for the delivery page.

    python3 marketing/reels/s1/package.py
"""
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))
import post  # noqa: E402

BUILD = pathlib.Path(os.environ.get("BUILD", "/home/user/reels-build")) / "xs1"
PKG = BUILD / "package"


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:40]


def probe(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)], capture_output=True, text=True)
    return round(float(r.stdout.strip()), 1)


def main():
    plan = json.loads((HERE / "plan.json").read_text())
    amap = BUILD / "assets.json"
    hosted = json.loads(amap.read_text()) if amap.exists() else {}
    if PKG.exists():
        shutil.rmtree(PKG)
    PKG.mkdir(parents=True)
    posts = []
    for r in plan["reels"]:
        n = r["n"]
        src = BUILD / f"{n:02d}"
        if not (src / "reel.mp4").exists():
            continue
        out = PKG / f"{n:02d}-{slug(r['title'])}"
        out.mkdir()
        vid, cov = f"xplaind-s1-{n:02d}-reel.mp4", f"xplaind-s1-{n:02d}-cover.png"
        shutil.copy(src / "reel.mp4", out / vid)
        shutil.copy(src / "cover.png", out / cov)
        (out / "caption.txt").write_text(post.full(n) + "\n")
        posts.append({
            "day": n, "date": r["date"], "weekday": r["weekday"], "time": r["time"], "kind": "reel",
            "title": r["title"], "pillar": r["pillar"], "hook": r["hook"]["onscreen"], "cta": r["cta"],
            "seconds": probe(src / "reel.mp4"), "caption": post.full(n), "sources": r["sources"],
            "files": {"video": vid, "cover": cov},
            "urls": {"video": hosted.get(vid), "cover": hosted.get(cov)},
        })
    (PKG / "posts.json").write_text(json.dumps(posts, ensure_ascii=False, indent=1))
    # The kit page with the calendar inlined, so it renders without a second request.
    page = (HERE / "delivery" / "index.html").read_text()
    data = json.dumps(posts, ensure_ascii=False).replace("<", "\\u003c")
    tag = '<script type="application/json" id="posts-data">[]</script>'
    assert tag in page
    (PKG / "index.html").write_text(page.replace(tag, tag.replace("[]", data)))
    print(len(posts), "reels packaged in", PKG)


if __name__ == "__main__":
    main()
