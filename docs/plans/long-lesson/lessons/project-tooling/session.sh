#!/bin/bash
# Ruben's folder, packed properly, for real: uv init, a locked install, 12 tests, the log line, a 13th test that fails, one line changed, 13 green.
set -e; export PATH=/tmp/ml/bin:$PATH UV_NO_PROGRESS=1; D=$(mktemp -d); cd $D; uv init -q --package ferry --python 3.13; cd ferry; echo "after uv init:"; git ls-files -o --exclude-standard | sort; cat .gitignore | tr '\n' ' '; echo
uv add -q --dev pytest ruff; mkdir tests
cat > src/ferry/plan.py <<'P'
import logging

log = logging.getLogger(__name__)


def weight(text: str) -> int:
    return int(text)


def check(booking: int, text: str) -> int | None:
    try:
        return weight(text)
    except ValueError:
        log.error("booking=%s field=weight value=%r error=not a number", booking, text)
        return None
P
cat > tests/test_plan.py <<'P'
import pytest

from ferry.plan import weight


@pytest.mark.parametrize("kilos", [0, 1, 7, 12, 80, 95, 120, 250, 400, 640, 870, 999])
def test_reads_kilos(kilos):
    assert weight(str(kilos)) == kilos
P
echo "\$ uv sync --locked"; uv sync --locked 2>&1 | tail -1; echo "\$ uv run pytest"; uv run pytest -q 2>&1 | tail -1
uv run python -c 'import logging; logging.basicConfig(level="INFO", format="%(asctime)s %(levelname)s %(name)s %(message)s"); from ferry.plan import check; check(4417, "1,250")'
cat >> tests/test_plan.py <<'P'


def test_reads_a_comma():
    assert weight("1,250") == 1250
P
uv run pytest -q 2>&1 | grep -E "^E|passed|failed" | head -3; sed -i 's/int(text)/int(text.replace(",", ""))/' src/ferry/plan.py; uv run pytest -q 2>&1 | tail -1; uv run ruff check; echo 'import os' >> src/ferry/plan.py; uv run ruff check --output-format concise || true; sed -i '$d' src/ferry/plan.py; sed -i 's/^dependencies = \[\]/dependencies = ["pandas>=2"]/' pyproject.toml; uv sync --locked 2>&1 | tail -2; grep -c '^name' uv.lock
