"""The bill. List prices read on 1 January 2027: $2 in, $10 out, $0.10 read from the cache; small model $0.10 in, $0.50 out (per million tokens). Token counts are an example."""
rules, pages, talk, question, answer, day = 2000, 2000, 400, 100, 250, 20_000
n = rules + pages + talk + question; i, o = n * 2 / 1e6, answer * 10 / 1e6; built = i + o
cached = (rules * .1 + (n - rules) * 2) / 1e6 + o; small = (n * .1 + answer * .5) / 1e6; mixed = .4 * cached + .6 * small
print(n, f"in {i*100:.2f} cents, out {o*100:.2f} cents, together {built*100:.2f}")
for k, v in dict(built=built, cached=cached, mixed=mixed).items(): print(k, f"${v:.5f} each, ${v*day:,.0f} a day, ${v*day*30:,.0f} a month, {v/built:.0%}")
