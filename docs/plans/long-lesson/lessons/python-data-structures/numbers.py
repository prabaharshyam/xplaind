"""Every program of the film, run. Timings are from this computer."""
import copy, json, timeit
from collections import Counter, defaultdict
things = [{"what": "umbrella", "colour": "blue", "station": "North", "days": 41}]
c = things.copy(); c[0]["colour"] = "green"; print("original after copy:", things[0]["colour"])
things[0]["colour"] = "blue"; d = copy.deepcopy(things); d[0]["colour"] = "green"; print("original after deepcopy:", things[0]["colour"])
found = ["umbrella", "phone", "hat"]; found.append("keys"); print(found, found[1], found[-1])
card = things[0]; print(card["colour"], card.get("owner", "unknown"))
try: card["owner"]
except KeyError as e: print("KeyError:", e)
N = 10_000; rows = [{"tag": f"T{i}", "what": "thing"} for i in range(1, N + 1)]
def find(tag):
    for n, r in enumerate(rows, 1):
        if r["tag"] == tag: return n
print("cards looked at:", find("T9812")); by_tag = {r["tag"]: r for r in rows}
a = min(timeit.repeat(lambda: find("T9812"), number=100, repeat=5)) / 100; b = min(timeit.repeat(lambda: by_tag["T9812"], number=100_000, repeat=5)) / 100_000
print(f"list {a*1e6:.0f} microseconds, dictionary {b*1e9:.0f} nanoseconds, about {a/b:.0f} times")
stations = ["North", "Harbour", "North", "Airport", "Harbour", "North"]; n = Counter(stations); print(n, n["Castle"], set(stations))
rows = [{"what": "umbrella", "station": "North", "days": 41}, {"what": "phone", "station": "Harbour", "days": 8}, {"what": "hat", "station": "North", "days": 120}, {"what": "keys", "station": "Airport", "days": 94}]
piles = defaultdict(list)
for r in rows: piles[r["station"]].append(r["what"])
print(dict(piles)); print([(r["what"], r["days"]) for r in sorted(rows, key=lambda r: r["days"], reverse=True)])
x = [3, 1, 2]; x = x.sort(); print("x =", x)
reply = json.loads('{"choices": [{"message": {"role": "assistant", "content": "York is in England."}}]}'); print(reply["choices"][0]["message"]["content"])
p = (53.96, -1.08)
try: p[0] = 1
except TypeError as e: print("TypeError:", e)
