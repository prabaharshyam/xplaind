#!/bin/bash
# The lost afternoon, for real: three commits, a hard reset, the reflog, and the way back.
set -e; D=$(mktemp -d); cd $D; export GIT_AUTHOR_DATE="2026-12-04T15:00:00" GIT_COMMITTER_DATE="2026-12-04T15:00:00" GIT_CONFIG_GLOBAL=/dev/null; git init -q -b main; git config user.name Lina; git config user.email lina@example.com; git config core.abbrev 7; git config advice.detachedHead false
c() { echo "$2" >> "$1"; git add "$1"; git commit -qm "$3"; }
c map.py "a" "Draw the map"; c map.py "b" "Show bus stops"; c times.py "c" "Read the timetable"; c times.py "d" "Handle night buses"; c test_times.py "e" "Tests for night buses"
echo "\$ git log --oneline"; git log --oneline; echo "\$ git reset --hard HEAD~3"; git reset --hard HEAD~3; echo "\$ git log --oneline"; git log --oneline; echo "\$ git reflog"; git reflog | head -4; T=$(git rev-parse --short HEAD@{1}); echo "\$ git branch rescue $T"; git branch rescue $T; git log --oneline rescue
echo "--- revert"; git reset -q --hard $T; git revert --no-edit HEAD~1 | head -3; git log --oneline | head -3
echo "--- merge revert"; git switch -qc feat; c night.py "n" "Add a night map"; git switch -q main; git merge -q --no-ff -m "Merge night map" feat; M=$(git rev-parse --short HEAD); git revert --no-edit $M 2>&1 || true; git revert -m 1 --no-edit $M | head -2; ls
echo "--- clean"; echo x > scratch.py; git restore .; ls scratch.py; git clean -n
echo "--- soft"; c .env "KEY=abc" "Add search"; git reset --soft HEAD~1; git status --short
