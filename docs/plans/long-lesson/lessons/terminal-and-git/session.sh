#!/bin/bash
# The real terminal session behind the Git video. The key is made up. Usage: session.sh  (works in /home/lucas)
rm -rf /home/lucas; mkdir -p /home/lucas/python-practice /home/lucas/photos-2026 && cd /home/lucas/python-practice; export HOME=/home/lucas GIT_AUTHOR_DATE="2026-12-01T10:00:00Z" GIT_COMMITTER_DATE="2026-12-01T10:00:00Z"
git config --global user.name "Lucas Ferreira"; git config --global user.email "lucas@example.com"; git config --global init.defaultBranch main
r(){ echo "\$ $*"; eval "$*" 2>&1; echo; }
mkdir -p .venv __pycache__; touch .venv/x __pycache__/x.pyc; echo 'WEATHER_API_KEY=made-up-key-7f3a' > .env
echo 'print("expenses")' > expenses.py; echo 'print("marks")' > marks.py; echo 'print("weather")' > weather.py
cd ..; r pwd; r ls; r cd photos; cd python-practice; r pwd; r ls
r git init; r git status; printf '.venv/\n__pycache__/\n.env\n' > .gitignore; r git status --short
r git add .gitignore expenses.py; r git status; r "git commit -m 'Add expense totals by category'"
echo 'print("expenses", 0)' > expenses.py; git add expenses.py; r "git commit -m 'Handle empty amounts'"; git add marks.py; r "git commit -m 'Add marks calculator'"; git add weather.py; r "git commit -m 'Add weather fetcher'"; echo '# Python practice' > README.md; git add README.md; r "git commit -m 'Add README with examples'"; r git log --oneline
echo 'print(totals["food"])' >> expenses.py; r git diff; r git restore expenses.py; r git status --short; r git status
echo "=== the version where it went wrong"; rm -rf .git .gitignore README.md .venv __pycache__; git init -q; r git add .; r git status --short; r "git commit -m 'First version'"; rm .env; git add .; r "git commit -m 'Remove key'"; r ls -a; r git log --oneline; F=$(git log --format=%h | tail -1); r git show $F:.env
echo 'WEATHER_API_KEY=made-up-key-new' > .env; git add .env; git commit -qm x; echo .env > .gitignore; r git status --short; r git rm --cached .env; cd /home/lucas/photos-2026; r git status
