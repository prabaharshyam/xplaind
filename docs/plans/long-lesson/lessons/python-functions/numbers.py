"""Runs every program the functions video shows and prints what Python really says."""
import subprocess, sys, os, textwrap
UTIL = '''def digits_only(text):
    return "".join(ch for ch in text if ch.isdigit())

def clean_mobile(raw):
    d = digits_only(raw)
    if len(d) == 13 and d.startswith("910"):
        d = d[3:]
    elif len(d) == 12 and d.startswith("91"):
        d = d[2:]
    elif len(d) == 11 and d.startswith("0"):
        d = d[1:]
    if len(d) == 10 and d[0] in "6789":
        return "+91" + d
    return None
'''
NOLEN = UTIL.replace('len(d) == 13 and ', '').replace('len(d) == 12 and ', '').replace('len(d) == 11 and ', '')
D = "/tmp/fn"; os.makedirs(D, exist_ok=True)
def run(src, name="try.py"):
    open(f"{D}/{name}", "w").write(textwrap.dedent(src)); p = subprocess.run([sys.executable, name], cwd=D, capture_output=True, text=True); return (p.stdout + p.stderr).strip()
IN = ["98450 12345", "+91-9845012345", "09845012345", "+91 (0) 98450 12345", "91987 65432", "1234567890", "12345"]
if __name__ == "__main__":
    print(sys.version); open(f"{D}/phone_utils.py", "w").write(UTIL)
    C = "def commission(sale, rate=0.05):\n    return sale * rate\n\n"
    for t, s in {"four strings": f"print(len(set({IN[:4]!r})))", "default": C + "print(commission(20000))\nprint(commission(20000, 0.08))\nprint(commission(rate=0.08, sale=20000))", "swapped": C + "print(commission(0.08, 20000))\nprint(commission(0.08))",
                 "no brackets": C + "pay = commission\nprint(pay)", "scope": "def tax(amount):\n    total = amount * 1.18\n    return total\n\nresult = tax(100)\nprint(result)\nprint(total)",
                 "digits": UTIL + f"\nfor s in {IN!r}:\n    print(repr(s), digits_only(s), len(digits_only(s)), clean_mobile(s))", "no length check": NOLEN + f"\nfor s in {IN!r}:\n    print(repr(s), clean_mobile(s))",
                 "set of cleaned": UTIL + f"\nprint(set(clean_mobile(s) for s in {IN[:4]!r}))",
                 "asserts": "from phone_utils import clean_mobile\nassert clean_mobile('09845012345') == '+919845012345'\nassert clean_mobile('91987 65432') == '+919198765432'\nassert clean_mobile('12345') is None\nprint('all good')",
                 "trap": "def add_order(order, orders=[]):\n    orders.append(order)\n    return orders\n\nprint(add_order('A1'))\nprint(add_order('B2'))\nprint(add_order('C3'))",
                 "trap fixed": "def add_order(order, orders=None):\n    if orders is None:\n        orders = []\n    orders.append(order)\n    return orders\n\nprint(add_order('A1'))\nprint(add_order('B2'))", "two values": "def price_range(prices):\n    return min(prices), max(prices)\n\nlow, high = price_range([499, 1299, 799])\nprint(low, high)",
                 "quiz print": "def discount(price):\n    print(price * 0.9)\n\nfinal = discount(500) + 40"}.items(): print("---", t); print(run(s))
    open(f"{D}/test_phone_utils.py", "w").write(open(f"{D}/try.py").read() if 0 else "from phone_utils import clean_mobile\n\ndef test_zero():\n    assert clean_mobile('09845012345') == '+919845012345'\n\ndef test_starts_91():\n    assert clean_mobile('91987 65432') == '+919198765432'\n\ndef test_short():\n    assert clean_mobile('12345') is None\n")
    n = [l for l in UTIL.splitlines() if l.strip()]; print("--- lines in the file", len(n))
    # the same test against the version without the length check
    open(f"{D}/phone_utils.py", "w").write(NOLEN); print("--- test without the length check"); print(run("from phone_utils import clean_mobile\nassert clean_mobile('91987 65432') == '+919198765432'"))
