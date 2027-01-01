#!/bin/bash
# Two good changes that merge without a word, and break together.
set -e; D=$(mktemp -d); cd $D; export GIT_CONFIG_GLOBAL=/dev/null PYTHONDONTWRITEBYTECODE=1; git init -q -b main; git config user.name Ole; git config user.email ole@example.com
cat > prices.py <<'P'
def price(ticket):
    return ticket["base"]
P
cat > checkout.py <<'P'
from prices import price

def total(tickets):
    return sum(price(t) for t in tickets)
P
cat > test_checkout.py <<'P'
from checkout import total

def test_total():
    assert total([{"base": 12}, {"base": 8}]) == 20
P
git add .; git commit -qm "Ticket shop"; git switch -qc ole/gift-cards
cat > gifts.py <<'P'
from prices import price

def gift_card(ticket):
    return f"A present worth ${price(ticket)}"
P
cat > test_gifts.py <<'P'
from gifts import gift_card

def test_gift_card():
    assert gift_card({"base": 12}) == "A present worth $12"
P
git add .; git commit -qm "Gift cards"; echo "Ole alone:"; /tmp/ml/bin/python -m pytest -q -p no:cacheprovider 2>&1 | tail -1
git switch -q main; git switch -qc nour/clear-names; sed -i 's/\bprice(/base_price(/; s/import price/import base_price/' prices.py checkout.py; git commit -qam "Call it base_price, since tax comes later"; echo "Nour alone:"; /tmp/ml/bin/python -m pytest -q -p no:cacheprovider 2>&1 | tail -1
git switch -q main; git merge -q --no-ff -m "Merge nour/clear-names" nour/clear-names; echo "\$ git merge ole/gift-cards"; git merge --no-ff --no-edit ole/gift-cards; git status --short; echo "Together:"; /tmp/ml/bin/python -m pytest -q -p no:cacheprovider 2>&1 | tail -6
