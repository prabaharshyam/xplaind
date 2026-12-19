#!/bin/bash
# Vercel "Ignored Build Step" (vercel.json "ignoreCommand"). Exit 1 = build, exit 0 = skip.
# Template from the vercel-cost-guard skill. Adapt the excluded paths to the project.
#
# - Production always builds, so the live site deploys exactly as before.
# - A preview builds only for a branch with an open pull request (a review needs its link),
#   and only when something a visitor would see changed since the branch's last deployment.
# - Everything else (work in progress, snapshot branches, docs-only pushes) is skipped:
#   no build minutes and no stored deployment.

if [ "$VERCEL_ENV" = "production" ]; then
  echo "Production build: always built."
  exit 1
fi

# Skip pushes that change only files no visitor sees. Edit this list for the project.
# If the earlier commit is unknown or missing from Vercel's shallow clone, git diff fails and we build (safe side).
if [ -n "$VERCEL_GIT_PREVIOUS_SHA" ] && git diff --quiet "$VERCEL_GIT_PREVIOUS_SHA" HEAD -- . \
  ':(exclude)docs' ':(exclude)*.md' ':(exclude)e2e' ':(exclude)tests' ':(exclude)scripts' ':(exclude).github' 2>/dev/null; then
  echo "Skipped: only docs, tests or scripts changed since $VERCEL_GIT_PREVIOUS_SHA (production builds on merge)."
  exit 0
fi

if [ -n "$VERCEL_GIT_PULL_REQUEST_ID" ]; then
  echo "Preview for pull request #$VERCEL_GIT_PULL_REQUEST_ID: building."
  exit 1
fi

echo "Skipped: branch $VERCEL_GIT_COMMIT_REF has no open pull request (push again after opening one to get a preview)."
exit 0
