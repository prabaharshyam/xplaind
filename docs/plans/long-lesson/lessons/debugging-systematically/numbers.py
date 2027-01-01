"""Lou's diner in New York, closed on Sundays: real times, filed by local day and by UTC day."""
import math, random, subprocess, sys, tempfile, pathlib
from collections import Counter
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
NY, UTC = ZoneInfo("America/New_York"), ZoneInfo("UTC"); rng = random.Random(7); O = []
for d in range(7, 14):                     # Monday 7 to Sunday 13 December 2026
    day = datetime(2026, 12, d, tzinfo=NY)
    if day.weekday() == 6: continue
    for _ in range(rng.randint(70, 95)): O.append(day + timedelta(hours=17, minutes=rng.randint(0, 359)))
N = "Mon Tue Wed Thu Fri Sat Sun".split(); a = Counter(N[o.weekday()] for o in O); b = Counter(N[o.astimezone(UTC).weekday()] for o in O)
print("plates", len(O)); print("laptop", {n: a[n] for n in N}); print("server", {n: b[n] for n in N})
s = datetime(2026, 12, 12, 19, 30, tzinfo=NY); print(s, "is", s.astimezone(UTC))
late = sum(1 for o in O if o.weekday() == 5 and o.hour >= 19); print("Saturday after 7", late)
print("halving 200 steps", math.ceil(math.log2(200)), "100 commits", math.ceil(math.log2(100)), "1,000", math.ceil(math.log2(1000)))
d = pathlib.Path(tempfile.mkdtemp()); (d / "report.py").write_text('''def total(rows):
    t = 0
    for row in rows:
        t = t + row["price"]
    return t


def main():
    rows = [{"price": 12}, {"price": "14"}]
    print(total(rows))


main()
'''); print(subprocess.run([sys.executable, "report.py"], cwd=d, capture_output=True, text=True).stderr)
