"""The number check behind the flag, run on the three answers of the lesson."""
import re
def numbers(t): return set(re.findall(r"\d[\d,]*", t))
def screen(answer, passage, score, limit=.6): return "no clear answer" if score < limit else "answer with its source" if numbers(answer) <= numbers(passage) else "check this amount"
P = "Room: up to $60 a day."
for a, s in (("The room is covered up to $60 a day.", .82), ("The room is covered up to $85 a day.", .82), ("Dental implants are covered.", .41)): print(a, "->", screen(a, P, s))
