#!/bin/sh
# Every run of pytest in the film, for real. Usage: session.sh <python>
PY=${1:-python3}; D=$(mktemp -d); cd $D
"$PY" - <<'P'
total = 8.3 + 7.9 + 6.8; print("8.3 + 7.9 + 6.8 =", total, "| over 23?", total > 23); print("0.1 + 0.2 =", 0.1 + 0.2)
bad = n = 0
for a in range(30, 150):
    for b in range(30, 150):
        c = 230 - a - b
        if 30 <= c < 150: n += 1; bad += (a / 10 + b / 10 + c / 10) > 23
print(n, "ways to pack exactly 23 kilos in three bags;", bad, "of them are called too heavy")
P
cat > bags.py <<'P'
def fee(bags):
    total = 0
    for weight in bags:
        total = total + weight
    if total > 23:
        return 40
    return 0
P
cat > test_bags.py <<'P'
from bags import fee

def test_light_suitcase_is_free():
    assert fee([8.0, 7.0]) == 0

def test_heavy_suitcase_costs_40():
    assert fee([12.0, 14.0]) == 40
P
echo "--- two tests"; "$PY" -m pytest -q --no-header 2>&1
cat >> test_bags.py <<'P'

def test_exactly_23_is_free():
    assert fee([8.3, 7.9, 6.8]) == 0
P
echo "--- the third"; "$PY" -m pytest -q --no-header 2>&1
cat > bags.py <<'P'
def fee(bags):
    total = 0
    for grams in bags:
        total = total + grams
    if total > 23000:
        return 40
    return 0
P
cat > test_bags.py <<'P'
import pytest
from bags import fee

@pytest.mark.parametrize("bags, price", [
    ([8300, 7900, 6800], 0),
    ([8300, 7900, 6801], 40),
    ([8300, 7900, 6799], 0),
    ([23000], 0),
    ([], 0),
])
def test_fee(bags, price):
    assert fee(bags) == price
P
echo "--- grams"; "$PY" -m pytest -v --no-header 2>&1
cat > triage.py <<'P'
import json
def sort_mail(text, ai):
    reply = ai.ask("Which department? " + text)
    try:
        return json.loads(reply)["department"]
    except (ValueError, KeyError, TypeError):
        return "a person"
P
cat > test_triage.py <<'P'
import pytest
from triage import sort_mail

class FakeAI:
    def __init__(self, reply): self.reply = reply
    def ask(self, prompt): return self.reply

def test_reads_the_answer():
    assert sort_mail("My bag is lost", FakeAI('{"department": "lost bags"}')) == "lost bags"

@pytest.mark.parametrize("reply", ["Sure! That sounds like lost bags.", "", "null"])
def test_strange_answers_go_to_a_person(reply):
    assert sort_mail("My bag is lost", FakeAI(reply)) == "a person"
P
echo "--- the fake"; "$PY" -m pytest -v --no-header test_triage.py 2>&1
sed -i 's/> 23000/>= 23000/' bags.py; echo "--- somebody writes >= later"; "$PY" -m pytest -q --no-header 2>&1 | tail -8
