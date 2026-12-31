"""Runs every program the Python video shows and prints what Python really says."""
import subprocess, sys
PROG = '''PRICE_VEG = 100
PRICE_MEAT = 140

orders = [
    {"customer": "Tom",  "meals": 2, "veg": True},
    {"customer": "Sana", "meals": 1, "veg": False},
    {"customer": "Leo",  "meals": 3, "veg": True},
]

def bill(order):
    if order["veg"]:
        price = PRICE_VEG
    else:
        price = PRICE_MEAT
    return order["meals"] * price

total = 0
for order in orders:
    total = total + bill(order)

print(f"Total: ${total / 100:.2f}")
'''
BROKEN = PROG.replace("total = 0\nfor order in orders:\n", "for order in orders:\n    total = 0\n")
def run(src, name="bill.py"):
    open("/tmp/" + name, "w").write(src); p = subprocess.run([sys.executable, name], cwd="/tmp", capture_output=True, text=True); return (p.stdout + p.stderr).strip()
if __name__ == "__main__":
    print(sys.version)
    for t, s in {"program": PROG, "zero inside the loop": BROKEN, "decimals": "print(0.1 + 0.2)", "text plus number": 'print("5" + 3)', "int": 'print(int("5") + 3)', "fstring": 'name = "Tom"\namount = 2\nprint(f"{name} owes ${amount}")',
                 "price": "price = 100\nprice = price + 10\nprint(price)", "grades": 'marks = 80\nif marks >= 60:\n    print("First class")\nelif marks >= 75:\n    print("Distinction")\nelse:\n    print("Pass")',
                 "stove": "saved = 0\nmonths = 0\nwhile saved < 600:\n    saved = saved + 70\n    months = months + 1\nprint(months, saved)", "range": "for i in range(3):\n    print(i)", "none": "def bill(o):\n    print(200)\ntotal = 0\ntotal = total + bill(1)",
                 "traceback": 'amount = "140"\ntotal = 200\ntotal = total + amount'}.items(): print("---", t); print(run(s, "bill.py"))
