"""Recomputes the figures in the batch 22 explainer scripts from the lessons' own assumptions."""
from math import log, ceil

# ai-attack-trees: yearly chances are the lesson's simulation output (24%, 20%, 19%, 4%)
print("attack trees: injected messages followed", round(9 / 60 * 100), "%")

# injection-detection-in-depth: 20,000 texts, 1 in 1,000 attacks, 95% recall, 1% false alarms
att, clean = 20, 19_980
found, false = round(att * .95), round(clean * .01)
print("detection: found", found, "false", false, "real share", round(found / (found + false) * 100, 1), "%")
for rate in (1 / 100, 1 / 1000, 1 / 10000):
    a = 20000 * rate * .95; f = 20000 * (1 - rate) * .01
    print("  base rate", rate, "real share", round(a / (a + f) * 100), "%")
print("  40 reviews of 20,000 =", 40 / 20000 * 100, "%; 1% miss over 100/500 tries:", round((1 - .99 ** 100) * 100), round((1 - .99 ** 500) * 100), "%")

# information-flow-control: lesson figures (19%, 2.7%, CaMeL 77% vs 84%)

# exfiltration-and-egress
print("egress: 64 pages =", log(64, 2), "bits")

# attack-success-statistics
print("asr: 2% over 10/100 tries", round((1 - .98 ** 10) * 100), round((1 - .98 ** 100) * 100), "%; weak tenth alone gives", .1 * .3, "a try (the lesson's 3.6% adds the rest)",
      "; weak tenth at 10 tries", round((1 - .7 ** 10) * 100), "%; equal model", round((1 - (1 - .036) ** 10) * 100), "%")
print("  judge: false flags", round(1000 * .975 * .04), "real", round(1000 * .025 * .85), "; rule of three 3/200 =", 3 / 200 * 100, "%")

# automated-red-teaming
print("red teaming: 5 / 73 =", round(5 / 73 * 100), "%; cost", 0.03 * 20000)

# red-team-scope-and-findings: clean tries needed
for p in (.5, .26, .15, .01):
    print("  clean tries for", p, ":", ceil(log(.05) / log(1 - p)))

# guardrail-tuning
print("guardrail: limits", round(2 / 52 * 100, 1), round(2 / 5002 * 100, 2), "%; good share", round(186 / 200 * 100), "%; lost margin",
      round(41000 / 12 * 4), "; three independent layers miss", round(.11 ** 3 * 100, 2), "% refuse", round((1 - .98 ** 3) * 100), "%")
