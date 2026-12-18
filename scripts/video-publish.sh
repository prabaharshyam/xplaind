#!/bin/bash
# VID-1: publish finished platform-cut explainer videos to the GitHub release "explainer-videos" (one asset per
# Needs a session allowed to create GitHub releases (cloud sessions are refused with HTTP 403); run it from a local session.
# lesson, replaced when re-rendered), with videos.tsv (file -> lesson title) and sync-videos.sh for the owner's Mac.
#   bash scripts/video-publish.sh what-is-ai [embeddings ...]     (no ids: every video/out/*-platform.mp4)
set -euo pipefail
cd "$(dirname "$0")/.."
REPO=prabaharshyam/xplaind
TAG=explainer-videos
rel=$(gh api "repos/$REPO/releases?per_page=100" --jq ".[] | select(.tag_name == \"$TAG\") | .id")
if [ -z "$rel" ]; then
  rel=$(gh api -X POST "repos/$REPO/releases" -f tag_name=$TAG -f target_commitish=main -f name="Explainer videos (platform cut)" \
    -f body="Lesson explainer videos for xplaind.app, platform cut. Download them all into a folder with scripts/sync-videos.sh." --jq .id)
fi
upload() { # file, asset name, content type
  local old
  old=$(gh api "repos/$REPO/releases/$rel/assets?per_page=100" --jq ".[] | select(.name == \"$2\") | .id")
  [ -n "$old" ] && gh api -X DELETE "repos/$REPO/releases/assets/$old" >/dev/null
  gh api -X POST -H "Content-Type: $3" "https://uploads.github.com/repos/$REPO/releases/$rel/assets?name=$2" --input "$1" --jq .name
}
ids=("$@")
if [ ${#ids[@]} -eq 0 ]; then for f in video/out/*-platform.mp4; do b=$(basename "$f"); ids+=("${b%-platform.mp4}"); done; fi
for id in "${ids[@]}"; do upload "video/out/$id-platform.mp4" "$id.mp4" video/mp4; done
# The list of every published video and its lesson title (from the timing file), for the sync script.
tsv=$(mktemp)
for a in $(gh api "repos/$REPO/releases/$rel/assets?per_page=100" --jq '.[].name' | grep '\.mp4$'); do
  id="${a%.mp4}"
  title=$(node -e "const d=require('./video/public/explainers/$id.json');process.stdout.write((d.lesson||'$id').replace(/[\/:]/g,' -'))" 2>/dev/null || echo "$id")
  printf '%s\t%s\n' "$a" "$title" >> "$tsv"
done
upload "$tsv" videos.tsv text/tab-separated-values
upload scripts/sync-videos.sh sync-videos.sh text/x-shellscript
rm -f "$tsv"
