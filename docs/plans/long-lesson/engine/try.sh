#!/bin/bash
# try.sh <lesson> <film.py arguments>: runs the renderer for one lesson
cd "$(dirname "$0")"; export FILM_LESSON="$PWD/../lessons/$1"; shift; exec "${PY:-/tmp/ml/bin/python}" film.py "$@"
