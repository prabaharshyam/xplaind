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
# - Video batch branches (claude/videos-live-*) only add video links to content: their preview would be a full paid
#   build that nobody reviews, so they are skipped; main builds once when the batch merges.
case "$VERCEL_GIT_COMMIT_REF" in
  claude/videos-live-*)
    echo "Skipped: video batch branch $VERCEL_GIT_COMMIT_REF (main builds on merge)."
    exit 0
    ;;
  # CO-9 (28 Dec 2026): Dependabot only changes package versions, and GitHub Actions tests those free.
  dependabot/*)
    echo "Skipped: Dependabot branch $VERCEL_GIT_COMMIT_REF (GitHub Actions tests it; main builds on merge)."
    exit 0
    ;;
esac
# - Owner request 11 Dec 2026: a content batch PR (280 commits of explainer scripts) built a full preview per push,
#   about 100 paid builds a day. A preview is only built when code changed since this branch's last deployment;
#   content, video, docs and scripts are checked free by GitHub Actions and show on the site once main builds.
#   2026-12-14: browser tests (e2e, e2e-app) too: they run in GitHub Actions and change nothing on the site.
#   If the earlier commit is unknown or missing from Vercel's shallow clone, git diff fails and we build (safe side).
if [ -n "$VERCEL_GIT_PREVIOUS_SHA" ] && git diff --quiet "$VERCEL_GIT_PREVIOUS_SHA" HEAD -- . \
  ':(exclude)content' ':(exclude)video' ':(exclude)docs' ':(exclude)scripts' ':(exclude)*.md' \
  ':(exclude)e2e' ':(exclude)e2e-app' ':(exclude)e2e-pro' ':(exclude).github' 2>/dev/null; then
  echo "Skipped: only content, video, docs, scripts or browser tests changed since $VERCEL_GIT_PREVIOUS_SHA (main builds on merge)."
  exit 0
fi
if [ -n "$VERCEL_GIT_PULL_REQUEST_ID" ]; then
  echo "Preview for pull request #$VERCEL_GIT_PULL_REQUEST_ID: building."
  exit 1
fi
echo "Skipped: branch $VERCEL_GIT_COMMIT_REF has no open pull request (push again after opening one to get a preview)."
exit 0
