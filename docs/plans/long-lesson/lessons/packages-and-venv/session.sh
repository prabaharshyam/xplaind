#!/bin/bash
# The film's terminal, run for real in an empty folder: which Python answers, the five boxes, and how long the four steps take.
export PYTHONNOUSERSITE=1 PIP_DISABLE_PIP_VERSION_CHECK=1; cd "$(mktemp -d)"; printf 'import requests\nprint("requests", requests.__version__, "works")\n' > chart.py
echo '$ which python3'; which python3; python3 -S chart.py 2>&1 | tail -1   # -S: this machine's own Python happens to have requests, so leave its shelf out
python3 -m venv .venv; ls .venv; source .venv/bin/activate; echo '$ which python'; which python; python -m pip install -q requests; python chart.py; python -m pip freeze | tee requirements.txt; wc -l < requirements.txt; deactivate; python3 -S chart.py 2>&1 | tail -1
rm -rf .venv; s=$(date +%s.%N); python3 -m venv .venv; source .venv/bin/activate; python -m pip install -q -r requirements.txt; python chart.py; echo "four steps: $(echo "$(date +%s.%N) - $s" | bc) s"; du -sh .venv
for v in "2.*" "3.*"; do python3 -m venv p; p/bin/python -m pip install -q "pandas==$v"; p/bin/python -m pip freeze | grep pandas; rm -rf p; done
