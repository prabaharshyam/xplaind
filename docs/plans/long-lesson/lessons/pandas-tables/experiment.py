"""The July of five invented ice cream shops, and every step the film shows, run with real pandas."""
import io, numpy as np, pandas as pd
rng = np.random.default_rng(31); SHOPS = {"Harbour": (31, 262), "Station": (31, 248), "Old Town": (31, 236), "University": (31, 224), "Park": (16, 281)}      # open days, bills a day
L = []
for s, (days, per) in SHOPS.items():
    b = 0
    for d in range(1, days + 1) if s != "Park" else list(range(1, 9)) + list(range(24, 32)):
        for _ in range(int(rng.normal(per, 14))):
            b += 1; kids = rng.random() < .3
            a = round(float(rng.choice([2.5, 3.0, 3.5, 4.0, 5.5])) * (1 + rng.integers(0, 4)) , 2)
            if rng.random() < .0012: a = float(rng.choice([1150, 1250, 1400]))          # a whole birthday party
            amt = f"{a:,.2f}"
            if s == "Station" and rng.random() < .03: amt = "ERR"
            n = s + " " if s == "Harbour" and rng.random() < .38 else s
            L.append((b, f"2026-07-{d:02d}", n, amt))
df0 = pd.DataFrame(L, columns=["bill", "date", "shop", "amount"]); dup = df0[(df0.shop == "Old Town") & (df0.date == "2026-07-12")]; df0 = pd.concat([df0, dup])
csv = df0.to_csv(index=False); open("/tmp/july.csv", "w").write(csv)
df = pd.read_csv(io.StringIO(csv)); print(len(df), "rows"); print(df.head(3)); print(df["shop"].value_counts()); df.info()
naive = pd.to_numeric(df["amount"].str.replace(",", ""), errors="coerce").groupby(df["shop"]).sum().sort_values(ascending=False); print("before tidying\n", naive)
df["shop"] = df["shop"].str.strip(); print(df["shop"].nunique(), "shops")
n = len(df); df = df.drop_duplicates(subset=["shop", "bill"]); print(n, "->", len(df), "gone:", n - len(df))
df["amount"] = pd.to_numeric(df["amount"].str.replace(",", ""), errors="coerce"); print("unreadable:", int(df["amount"].isna().sum())); print(df[df["amount"].isna()]["shop"].value_counts())
print("sum skips them:", pd.Series([10, np.nan, 20]).sum(), pd.Series([10, np.nan, 20]).mean())
total = df.groupby("shop")["amount"].sum().reset_index(); print(total.sort_values("amount", ascending=False))
days = pd.DataFrame({"shop": list(SHOPS), "open": [v[0] for v in SHOPS.values()]}); r = pd.merge(total, days, on="shop", how="left", validate="one_to_one"); r["per_day"] = (r["amount"] / r["open"]).round(); print(r.sort_values("per_day", ascending=False))
twice = pd.concat([days, days[days.shop == "Park"]]); m = pd.merge(total, twice, on="shop", how="left"); print("Park twice in the second table:", len(total), "->", len(m), "rows; total", round(total.amount.sum()), "->", round(m.amount.sum()))
try: pd.merge(total, twice, on="shop", validate="one_to_one")
except Exception as e: print(type(e).__name__, e)
x = pd.DataFrame({"shop": ["Park", "Harbour"], "amount": [5.0, 7.0]}); x[x["shop"] == "Park"]["amount"] = 0; print("two steps:", x["amount"].tolist()); x.loc[x["shop"] == "Park", "amount"] = 0; print("loc:", x["amount"].tolist())
