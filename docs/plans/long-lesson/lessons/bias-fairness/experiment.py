"""The hiring tool of the film, built for real. The applicants are invented, the results are what the small model does.
Ten years of invented decisions in which managers held women to a higher bar; the model sees everything except whether somebody is a woman."""
import numpy as np
from sklearn.linear_model import LogisticRegression
def people(rng, n):
    w = rng.random(n) < .5; skill = rng.normal(0, 1, n)
    club = np.where(w, rng.random(n) < .45, rng.random(n) < .03)            # "women's" somewhere on the page (a club, a college, a prize)
    gap = np.where(w, rng.random(n) < .40, rng.random(n) < .10)             # a year at home
    part = np.where(w, rng.random(n) < .45, rng.random(n) < .10)            # has worked part time
    test = skill + rng.normal(0, .5, n); years = np.clip(rng.normal(6, 3, n) + .8 * skill, 0, 20)
    return w, skill, np.c_[test, years, club, gap, part].astype(float)
rng = np.random.default_rng(7)
w, skill, X = people(rng, 20000)
hired = skill + rng.normal(0, .4, len(w)) - 1.1 * w > .6                        # the old decisions: the same skill, a higher bar for women
m = LogisticRegression(max_iter=1000).fit(X, hired)
print("what it learned:", dict(zip(["test", "years", "club", "gap", "part time"], m.coef_[0].round(2))))
tw, ts, TX = people(np.random.default_rng(8), 2000)
def rates(score, tw=tw, k=400):
    top = np.zeros(len(tw), bool); top[np.argsort(-score)[:k]] = True; return top
s = m.decision_function(TX); top = rates(s); M, W = ~tw, tw
def show(name, top):
    a, b = top[M].mean(), top[W].mean(); print(f"{name}: men {top[M].sum()} of {M.sum()} = {a:.1%}, women {top[W].sum()} of {W.sum()} = {b:.1%}, ratio {b/a:.2f}"); return a, b
show("before", top)
good = ts > np.quantile(ts, .8); print(f"really good people turned away: men {(good & M & ~top).sum()} of {(good & M).sum()} = {(~top)[good & M].mean():.0%}, women {(good & W & ~top).sum()} of {(good & W).sum()} = {(~top)[good & W].mean():.0%}")
# the same person twice: one line different
a = np.array([[1.0, 6, 0, 0, 0]]); b = a.copy(); b[0, 2] = 1
p = lambda z: m.predict_proba(z)[0, 1]; print(f"same page: {p(a):.0%} against {p(b):.0%} with the one word")
pairs = TX.copy(); pairs[:, 2] = 0; q = pairs.copy(); q[:, 2] = 1; pick = np.random.default_rng(1).choice(len(pairs), 200, False); print("pairs of 200 where the version with the word scores lower:", int((m.decision_function(q)[pick] < m.decision_function(pairs)[pick]).sum()))
g = LogisticRegression(max_iter=1000).fit(X[:, 2:], w); print(f"guess woman or man from the other lines: {g.score(TX[:, 2:], tw):.0%} right")
# take only the word away
m2 = LogisticRegression(max_iter=1000).fit(X[:, [0, 1, 3, 4]], hired); show("without the word", rates(m2.decision_function(TX[:, [0, 1, 3, 4]])))
# a better question: who did the job well, learned from people chosen without the old bar
ok = skill + rng.normal(0, .4, len(w)) > .6; m3 = LogisticRegression(max_iter=1000).fit(X[:, :2], ok); t3 = rates(m3.decision_function(TX[:, :2])); show("new label, work only", t3)
print(f"really good people turned away: men {(~t3)[good & M].mean():.0%}, women {(~t3)[good & W].mean():.0%}")
