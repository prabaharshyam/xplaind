"""The film's three programs over a made-up file of 300 payments: falls over at line 57, lies, and tells."""
import csv, math, os, random, tempfile
os.chdir(tempfile.mkdtemp()); random.seed(4); names = "Tom Mia Ravi Zoë Sam Lena Omar Ana Joe Kim".split()
rows = [[random.choice(names), str(random.choice([35, 40, 45, 60]))] for _ in range(300)]          # row i sits on line i + 2
lines = ["name,amount"] + [",".join(r) for r in rows]; lines[56] = "Ravi,NA"; lines[119] = "Mia"; lines[207] = "Tom,1,450"
open("payments.csv", "w", encoding="utf-8").write("\n".join(lines) + "\n")
def one():
    total = 0
    with open("payments.csv", newline="", encoding="utf-8-sig") as f:
        r = csv.DictReader(f)
        for row in r:
            try: total += float(row["amount"])
            except ValueError as e: print("line", r.line_num, "ValueError:", e); return
def two():
    total = 0
    with open("payments.csv", newline="", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            try: total += float(row["amount"])
            except: pass
    return total
def three():
    total, good, problems = 0, 0, []
    with open("payments.csv", newline="", encoding="utf-8-sig") as f:
        reader = csv.DictReader(f)
        for row in reader:
            raw = row.get("amount") or ""
            if None in row: problems.append((reader.line_num, row["name"], "too many pieces")); continue
            if not raw: problems.append((reader.line_num, row["name"], "no amount")); continue
            try: total += round(float(raw) * 100); good += 1
            except ValueError: problems.append((reader.line_num, row["name"], f"not a number: {raw}"))
    return total / 100, good, problems
one(); print("lies:", two()); t, g, p = three(); print("tells:", t, g, *p, sep="\n  "); print("with the 1,450 put right:", t + 1450, "so missing in the second one at least", t + 1450 - two())
print("40" + "35", 0.1 + 0.2, "Zoë".encode().decode("cp1252")); print(next(csv.reader(['Tom,"12, High Street",40'])), "Tom,12, High Street,40".split(","))
open("x.csv", "w", encoding="utf-8-sig").write("name,amount\nTom,40\n"); print(next(csv.DictReader(open("x.csv", encoding="utf-8"))))
