#!/bin/bash
# Vercel "ignored build step" (vercel.json ignoreCommand), owner request 9 Dec 2026: the bill was driven by a full
# build, and a stored deployment, for every push to every branch. Exit 1 = build, exit 0 = skip.
# - Production (main) always builds, so the live site deploys exactly as before.
# - A branch with an open pull request builds, so reviews keep their preview link.
# - Any other push (work in progress, snapshot branches) is skipped: no build minutes, no stored deployment.
if [ "$VERCEL_ENV" = "production" ]; then
  echo "Production build: always built."
  exit 1
fi
if [ -n "$VERCEL_GIT_PULL_REQUEST_ID" ]; then
  echo "Preview for pull request #$VERCEL_GIT_PULL_REQUEST_ID: building."
  exit 1
fi
echo "Skipped: branch $VERCEL_GIT_COMMIT_REF has no open pull request (push again after opening one to get a preview)."
exit 0
