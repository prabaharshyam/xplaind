"""Reads a lesson's script.txt (id, seconds of silence after it, words). python script.py <lesson folder> writes script.json for the voice."""
import json, os, re, sys
def load(d):
    out = []
    for l in open(os.path.join(d, "script.txt"), encoding="utf8"):
        if " | " in l: h, say = l.split(" | ", 1); i, gap = h.split(); out.append({"id": i, "gap": float(gap), "say": say.strip()})
    assert len({s["id"] for s in out}) == len(out); return out
if __name__ == "__main__":
    for d in sys.argv[1:]:
        S = load(d); json.dump({"segments": S}, open(os.path.join(d, "script.json"), "w", encoding="utf8"), indent=1, ensure_ascii=False)
        n = sum(len(s["say"].split()) for s in S); sent = [x for s in S for x in re.split(r"(?<=[.?!])\s+", s["say"])]
        print(d, len(S), "clips", n, "words, about", round((n / 160 * 60 + sum(s["gap"] for s in S)) / 60, 1), "min; longest sentence", max(len(x.split()) for x in sent))
