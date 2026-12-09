"""VID-1: download the explainers' LottieFiles animations (video/lottie-sources.json) and recolour every fill, stroke
and gradient onto the brand's teal duotone by lightness, so animations from different artists share one look.
    python3 scripts/video-lottie.py
Output (not in git): video/public/lottie/<name>.json. Animations with embedded raster images are refused."""
import io, json, os, ssl, sys, urllib.request, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "video/public/lottie")
# Lightness -> brand colour: deep ink, logo teal, mint, near-white.
RAMP = [(0.0, (0.06, 0.16, 0.17)), (0.42, (0.055, 0.486, 0.455)), (0.72, (0.5, 0.81, 0.78)), (0.93, (0.9, 0.96, 0.95)), (1.0, (1.0, 1.0, 1.0))]


def recolour(r, g, b):
    l = 0.2126 * r + 0.7152 * g + 0.0722 * b
    for (a, ca), (z, cz) in zip(RAMP, RAMP[1:]):
        if l <= z:
            t = (l - a) / (z - a) if z > a else 0
            return [ca[i] + (cz[i] - ca[i]) * t for i in range(3)]
    return list(RAMP[-1][1])


def fix_colour(prop):
    k = prop.get("k")
    if isinstance(k, list) and k and isinstance(k[0], (int, float)) and len(k) >= 3:
        prop["k"] = recolour(*k[:3]) + k[3:]
    elif isinstance(k, list):
        for kf in k:
            for key in ("s", "e"):
                if isinstance(kf, dict) and isinstance(kf.get(key), list) and len(kf[key]) >= 3:
                    kf[key] = recolour(*kf[key][:3]) + kf[key][3:]


def fix_gradient(g):
    n = g.get("p", 0)
    k = g.get("k", {}).get("k")
    def stops(arr):
        for i in range(n):
            j = i * 4
            if j + 3 < len(arr):
                arr[j + 1:j + 4] = recolour(*arr[j + 1:j + 4])
    if isinstance(k, list) and k and isinstance(k[0], (int, float)):
        stops(k)
    elif isinstance(k, list):
        for kf in k:
            for key in ("s", "e"):
                if isinstance(kf, dict) and isinstance(kf.get(key), list):
                    stops(kf[key])


def walk(node):
    if isinstance(node, dict):
        if node.get("ty") in ("fl", "st") and isinstance(node.get("c"), dict):
            fix_colour(node["c"])
        if node.get("ty") in ("gf", "gs") and isinstance(node.get("g"), dict):
            fix_gradient(node["g"])
        for v in node.values():
            walk(v)
    elif isinstance(node, list):
        for v in node:
            walk(v)


def main():
    os.makedirs(OUT, exist_ok=True)
    ctx = ssl.create_default_context(cafile=os.environ.get("SSL_CERT_FILE", "/root/.ccr/ca-bundle.crt"))
    sources = json.load(open(os.path.join(ROOT, "video/lottie-sources.json")))
    for name, src in sources.items():
        if name.startswith("_"):
            continue
        data = urllib.request.urlopen(urllib.request.Request(src["url"], headers={"User-Agent": "Mozilla/5.0"}), context=ctx, timeout=30).read()
        z = zipfile.ZipFile(io.BytesIO(data))
        anim = [f for f in z.namelist() if f.startswith("animations/") and f.endswith(".json")][0]
        doc = json.loads(z.read(anim))
        if any(a.get("p", "").startswith("data:image") or a.get("e") == 1 for a in doc.get("assets", [])):
            sys.exit(f"{name}: has raster images; pick another animation")
        walk(doc)
        json.dump(doc, open(os.path.join(OUT, f"{name}.json"), "w"))
        print(f"{name}: {doc.get('w')}x{doc.get('h')}, {doc.get('op', 0) - doc.get('ip', 0)} frames at {doc.get('fr')} fps")


main()
